from django.db.models import Count, Q
from rest_framework.viewsets import ModelViewSet

from common.pagination import StandardPagination
from common.permissions import IsAdminOrReadOnly

from .models import Instructor
from .serializers import (
    InstructorDetailSerializer,
    InstructorListSerializer,
    InstructorWriteSerializer,
)


class InstructorViewSet(ModelViewSet):
    """Public read, admin write. Looked up by slug so URLs read
    /instructors/priya-sharma/ rather than /instructors/7/."""

    permission_classes = [IsAdminOrReadOnly]
    pagination_class = StandardPagination
    lookup_field = "slug"
    search_fields = ["full_name", "headline", "expertise"]
    ordering_fields = ["full_name", "years_of_experience", "created_at"]
    filterset_fields = ["is_active"]

    def get_queryset(self):
        published = Q(courses__status="PUBLISHED")
        qs = Instructor.objects.annotate(
            course_count=Count("courses", filter=published, distinct=True)
        )

        if self.action in ("retrieve",):
            qs = qs.annotate(
                student_count=Count(
                    "courses__enrollments",
                    filter=Q(courses__enrollments__status__in=["ACTIVE", "COMPLETED"]),
                    distinct=True,
                )
            )

        # Anonymous visitors never see deactivated profiles.
        user = self.request.user
        is_staff = user.is_authenticated and (
            user.is_superuser or getattr(user, "role", None) == "ADMIN"
        )
        if not is_staff:
            qs = qs.filter(is_active=True)

        return qs.select_related("user")

    def get_serializer_class(self):
        if self.action == "list":
            return InstructorListSerializer
        if self.action == "retrieve":
            return InstructorDetailSerializer
        return InstructorWriteSerializer