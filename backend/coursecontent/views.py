from django.shortcuts import get_object_or_404
from rest_framework.generics import RetrieveAPIView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.viewsets import ModelViewSet

from catalog.models import Course
from common.pagination import LargePagination
from common.permissions import IsInstructorOrAdmin

from .models import Lesson, Section
from .serializers import (
    LessonContentSerializer,
    LessonWriteSerializer,
    SectionContentSerializer,
    SectionWriteSerializer,
)


def _access_context(request, course):
    """Decide whether this user may see lesson media, and which lessons they
    have finished. Computed server-side only -- the client is never asked."""
    user = request.user
    has_access = False
    completed_lesson_ids = set()
    enrollment_id = None

    if user.is_authenticated:
        if user.is_superuser or getattr(user, "role", None) in ("ADMIN", "INSTRUCTOR"):
            has_access = True
        else:
            from enrollments.models import Enrollment, LessonProgress

            enrollment = Enrollment.objects.filter(
                user=user, course=course, status__in=["ACTIVE", "COMPLETED"]
            ).first()
            if enrollment:
                has_access = True
                enrollment_id = enrollment.id
                completed_lesson_ids = set(
                    LessonProgress.objects.filter(
                        enrollment=enrollment, is_completed=True
                    ).values_list("lesson_id", flat=True)
                )

    return {
        "has_access": has_access,
        "completed_lesson_ids": completed_lesson_ids,
        "enrollment_id": enrollment_id,
        "request": request,
    }


class CourseContentView(APIView):
    """GET /api/v1/courses/<slug>/content/

    Returns the full curriculum. Unenrolled callers get the structure with
    media fields nulled and locked=true, so the frontend can render a proper
    paywall instead of a 403 wall.
    """

    permission_classes = [AllowAny]

    def get(self, request, slug):
        course = get_object_or_404(
            Course.objects.filter(status=Course.Status.PUBLISHED), slug=slug
        )
        context = _access_context(request, course)
        sections = course.sections.prefetch_related("lessons")

        return Response(
            {
                "course": {
                    "id": course.id,
                    "title": course.title,
                    "slug": course.slug,
                    "thumbnail": (
                        request.build_absolute_uri(course.thumbnail.url)
                        if course.thumbnail
                        else None
                    ),
                },
                "has_access": context["has_access"],
                "enrollment_id": context["enrollment_id"],
                "sections": SectionContentSerializer(
                    sections, many=True, context=context
                ).data,
            }
        )


class LessonDetailView(RetrieveAPIView):
    """A single lesson, for the course player."""

    permission_classes = [AllowAny]
    serializer_class = LessonContentSerializer

    def get_queryset(self):
        return Lesson.objects.select_related("section__course")

    def get_serializer_context(self):
        lesson = self.get_object()
        return _access_context(self.request, lesson.section.course)


class SectionViewSet(ModelViewSet):
    """Admin/instructor CRUD for sections."""

    permission_classes = [IsInstructorOrAdmin]
    serializer_class = SectionWriteSerializer
    pagination_class = LargePagination
    filterset_fields = ["course"]

    def get_queryset(self):
        return Section.objects.select_related("course").prefetch_related("lessons")


class LessonViewSet(ModelViewSet):
    """Admin/instructor CRUD for lessons."""

    permission_classes = [IsInstructorOrAdmin]
    serializer_class = LessonWriteSerializer
    pagination_class = LargePagination
    filterset_fields = ["section", "content_type", "is_preview"]

    def get_queryset(self):
        return Lesson.objects.select_related("section__course")