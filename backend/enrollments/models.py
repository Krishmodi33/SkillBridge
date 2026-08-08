from django.apps import apps
from django.conf import settings
from django.db import models
from django.utils import timezone


class Enrollment(models.Model):
    """
    Links a user to a course.

    Created as PENDING when checkout begins and flipped to ACTIVE only by the
    payment layer. Nothing in the API accepts `status` from a request body --
    otherwise anyone could grant themselves a paid course.
    """

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending payment"
        ACTIVE = "ACTIVE", "Active"
        COMPLETED = "COMPLETED", "Completed"
        CANCELLED = "CANCELLED", "Cancelled"
        REFUNDED = "REFUNDED", "Refunded"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="enrollments"
    )
    course = models.ForeignKey(
        "catalog.Course", on_delete=models.PROTECT, related_name="enrollments"
    )

    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.PENDING, db_index=True
    )

    created_at = models.DateTimeField(auto_now_add=True)
    enrolled_at = models.DateTimeField(
        null=True, blank=True, help_text="Set when payment confirms"
    )
    completed_at = models.DateTimeField(null=True, blank=True)
    last_accessed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["user", "course"], name="unique_user_course_enrollment"
            )
        ]
        indexes = [models.Index(fields=["user", "status"])]

    def __str__(self):
        return f"{self.user.username} -> {self.course.title}"

    def activate(self):
        """Called from the payment layer, or directly for free courses."""
        self.status = self.Status.ACTIVE
        self.enrolled_at = timezone.now()
        self.save(update_fields=["status", "enrolled_at"])

    @property
    def total_lessons(self):
        # apps.get_model avoids a circular import with coursecontent.
        Lesson = apps.get_model("coursecontent", "Lesson")
        return Lesson.objects.filter(section__course_id=self.course_id).count()

    @property
    def completed_lessons(self):
        return self.lesson_progress.filter(is_completed=True).count()

    @property
    def progress_percent(self):
        total = self.total_lessons
        if not total:
            return 0
        return round((self.completed_lessons / total) * 100)

    def refresh_completion(self):
        """Mark the enrollment COMPLETED once every lesson is done."""
        if self.status == self.Status.ACTIVE and self.progress_percent == 100:
            self.status = self.Status.COMPLETED
            self.completed_at = timezone.now()
            self.save(update_fields=["status", "completed_at"])


class LessonProgress(models.Model):
    enrollment = models.ForeignKey(
        Enrollment, on_delete=models.CASCADE, related_name="lesson_progress"
    )
    lesson = models.ForeignKey(
        "coursecontent.Lesson", on_delete=models.CASCADE, related_name="progress_records"
    )

    is_completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)
    last_position_seconds = models.PositiveIntegerField(
        default=0, help_text="Video resume point"
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = "lesson progress"
        constraints = [
            models.UniqueConstraint(
                fields=["enrollment", "lesson"], name="unique_enrollment_lesson"
            )
        ]

    def __str__(self):
        return f"{self.enrollment.user.username} - {self.lesson.title}"

    def mark_complete(self):
        self.is_completed = True
        self.completed_at = timezone.now()
        self.save(update_fields=["is_completed", "completed_at"])
        self.enrollment.refresh_completion()