import logging

from django.apps import apps
from django.conf import settings
from django.core.mail import send_mail
from django.db import models
from django.utils import timezone

logger = logging.getLogger(__name__)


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
        self._send_enrollment_email()

    def _send_enrollment_email(self):
        """Best-effort confirmation email -- covers both paths that call
        activate(): a free course enrolling immediately, and a paid one
        after Payment.mark_success(). Never lets an SMTP hiccup fail the
        enrollment/payment transaction that called us."""
        if not self.user.email:
            return

        paid_line = ""
        payment = getattr(self, "payment", None)
        if payment is not None and payment.status == payment.Status.SUCCESS:
            paid_line = f" Your payment of {payment.currency} {payment.amount} has been confirmed."

        greeting = self.user.first_name or self.user.username
        course_url = f"{settings.FRONTEND_URL}/courses/{self.course.slug}"

        try:
            send_mail(
                subject=f"You're enrolled in {self.course.title}",
                message=(
                    f"Hi {greeting},\n\n"
                    f'You\'re officially enrolled in "{self.course.title}".{paid_line}\n\n'
                    f"Start learning any time: {course_url}\n\n"
                    "— SkillBridge"
                ),
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[self.user.email],
                fail_silently=False,
            )
        except Exception:
            # A dead SMTP connection must not roll back a payment/enrollment
            # that already succeeded -- both callers run inside
            # transaction.atomic(). Log it and move on.
            logger.exception("Failed to send enrollment confirmation email for enrollment %s", self.pk)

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