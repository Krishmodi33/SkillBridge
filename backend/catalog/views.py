from django.db.models import Count, Q
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet

from common.pagination import StandardPagination
from common.permissions import IsAdminOrReadOnly, IsInstructorOrAdminOrReadOnly

from .filters import CourseFilter
from .models import Category, Course
from .serializers import (
    CategorySerializer,
    CourseDetailSerializer,
    CourseListSerializer,
    CourseWriteSerializer,
)

ENROLLED = Q(enrollments__status__in=["ACTIVE", "COMPLETED"])


def _is_staff(user):
    return user.is_authenticated and (
        user.is_superuser or getattr(user, "role", None) == "ADMIN"
    )


class CategoryViewSet(ModelViewSet):
    permission_classes = [IsAdminOrReadOnly]
    serializer_class = CategorySerializer
    pagination_class = StandardPagination
    lookup_field = "slug"
    search_fields = ["name", "description"]
    ordering_fields = ["name", "created_at"]

    def get_queryset(self):
        qs = Category.objects.annotate(
            course_count=Count("courses", filter=Q(courses__status="PUBLISHED"))
        )
        if not _is_staff(self.request.user):
            qs = qs.filter(is_active=True)
        return qs


class CourseViewSet(ModelViewSet):
    permission_classes = [IsInstructorOrAdminOrReadOnly]
    pagination_class = StandardPagination
    lookup_field = "slug"
    filterset_class = CourseFilter
    search_fields = ["title", "short_description", "description"]
    ordering_fields = ["created_at", "price", "title", "duration_minutes"]
    ordering = ["-created_at"]

    def get_queryset(self):
        # select_related here is what stops the N+1: without it, a 12-course
        # page fires 24 extra queries fetching each category and instructor.
        qs = (
            Course.objects.select_related("category", "instructor")
            .annotate(enrolled_count=Count("enrollments", filter=ENROLLED, distinct=True))
        )

        # Drafts and archived courses are invisible to everyone but staff.
        if not _is_staff(self.request.user):
            qs = qs.filter(status=Course.Status.PUBLISHED)

        return qs

    def get_serializer_class(self):
        if self.action == "list":
            return CourseListSerializer
        if self.action in ("retrieve", "featured"):
            return CourseDetailSerializer
        return CourseWriteSerializer

    @action(detail=False, methods=["get"])
    def featured(self, request):
        """Homepage hero row."""
        qs = self.get_queryset().filter(is_featured=True)[:8]
        return Response(CourseListSerializer(qs, many=True, context={"request": request}).data)

    @action(detail=False, methods=["get"])
    def newest(self, request):
        qs = self.get_queryset().order_by("-published_at")[:8]
        return Response(CourseListSerializer(qs, many=True, context={"request": request}).data)