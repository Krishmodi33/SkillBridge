from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet

from common.pagination import StandardPagination
from common.permissions import IsAdminRole
from coursecontent.models import Lesson

from .models import Enrollment, LessonProgress
from .serializers import (
    EnrollmentCreateSerializer,
    EnrollmentSerializer,
    LessonProgressSerializer,
    ProgressUpdateSerializer,
)


class EnrollmentViewSet(ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = EnrollmentSerializer
    pagination_class = StandardPagination
    filterset_fields = ["status", "course"]
    ordering_fields = ["created_at", "enrolled_at"]
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def get_queryset(self):
        qs = Enrollment.objects.select_related(
            "user", "course", "course__instructor"
        )
        user = self.request.user

        # A student sees only their own rows. Without this filter the endpoint
        # would expose every user's purchase history.
        if not (user.is_superuser or getattr(user, "role", None) == "ADMIN"):
            qs = qs.filter(user=user)

        return qs

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        """Start an enrollment.

        Free courses activate immediately. Paid courses get a PENDING row and
        the client is sent to the payment endpoint -- enrollment is never
        activated here.
        """
        serializer = EnrollmentCreateSerializer(
            data=request.data, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)

        course = serializer.context["course"]
        enrollment = serializer.context["existing"]

        if enrollment is None:
            enrollment = Enrollment.objects.create(user=request.user, course=course)

        if course.is_free:
            enrollment.activate()
            return Response(
                {
                    "message": "Enrolled successfully.",
                    "requires_payment": False,
                    "enrollment": EnrollmentSerializer(enrollment, context={"request": request}).data,
                },
                status=status.HTTP_201_CREATED,
            )

        return Response(
            {
                "message": "Enrollment created. Complete payment to activate.",
                "requires_payment": True,
                "amount": str(course.effective_price),
                "enrollment": EnrollmentSerializer(enrollment, context={"request": request}).data,
            },
            status=status.HTTP_201_CREATED,
        )

    @action(detail=False, methods=["get"], url_path="my")
    def my_enrollments(self, request):
        qs = self.get_queryset().filter(user=request.user)
        page = self.paginate_queryset(qs)
        # get_serializer (not EnrollmentSerializer(...) directly) so the
        # request lands in context -- course_thumbnail is an ImageField and
        # renders as a relative path without it, which the frontend can't load.
        serializer = self.get_serializer(page or qs, many=True)
        return (
            self.get_paginated_response(serializer.data)
            if page is not None
            else Response(serializer.data)
        )

    @action(detail=True, methods=["get"], url_path="progress")
    def progress(self, request, pk=None):
        enrollment = self.get_object()
        records = enrollment.lesson_progress.select_related("lesson")
        return Response(
            {
                "progress_percent": enrollment.progress_percent,
                "completed_lessons": enrollment.completed_lessons,
                "total_lessons": enrollment.total_lessons,
                "lessons": LessonProgressSerializer(records, many=True).data,
            }
        )

    @action(detail=True, methods=["post"], url_path="progress/update")
    def update_progress(self, request, pk=None):
        enrollment = self.get_object()

        if enrollment.status not in ("ACTIVE", "COMPLETED"):
            return Response(
                {"error": "This enrollment is not active."},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = ProgressUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        lesson = get_object_or_404(
            Lesson.objects.filter(section__course_id=enrollment.course_id),
            pk=data["lesson_id"],
        )

        record, _ = LessonProgress.objects.get_or_create(
            enrollment=enrollment, lesson=lesson
        )

        if "last_position_seconds" in data:
            record.last_position_seconds = data["last_position_seconds"]
            record.save(update_fields=["last_position_seconds"])

        if data.get("is_completed") and not record.is_completed:
            record.mark_complete()

        enrollment.last_accessed_at = timezone.now()
        enrollment.save(update_fields=["last_accessed_at"])
        enrollment.refresh_from_db()

        return Response(
            {
                "progress": LessonProgressSerializer(record).data,
                "progress_percent": enrollment.progress_percent,
                "course_completed": enrollment.status == "COMPLETED",
            }
        )

    @action(detail=True, methods=["patch"], permission_classes=[IsAdminRole])
    def set_status(self, request, pk=None):
        """Admin-only status override, for refunds and manual cancellations."""
        enrollment = self.get_object()
        new_status = request.data.get("status")

        valid = dict(Enrollment.Status.choices)
        if new_status not in valid:
            return Response(
                {"error": f"Status must be one of: {', '.join(valid)}"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        enrollment.status = new_status
        if new_status == Enrollment.Status.ACTIVE and not enrollment.enrolled_at:
            enrollment.enrolled_at = timezone.now()
        enrollment.save()

        return Response(EnrollmentSerializer(enrollment, context={"request": request}).data)