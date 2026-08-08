from django.db import models


class Section(models.Model):
    """A chapter grouping lessons inside a course."""

    course = models.ForeignKey(
        "catalog.Course", on_delete=models.CASCADE, related_name="sections"
    )
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)

    # No unique constraint on (course, order): drag-to-reorder writes
    # intermediate states that would violate it partway through the update.
    order = models.PositiveIntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "id"]
        indexes = [models.Index(fields=["course", "order"])]

    def __str__(self):
        return f"{self.course.title} - {self.title}"


class Lesson(models.Model):
    class ContentType(models.TextChoices):
        VIDEO = "VIDEO", "Video"
        ARTICLE = "ARTICLE", "Article"
        PDF = "PDF", "PDF"
        QUIZ = "QUIZ", "Quiz"

    section = models.ForeignKey(
        Section, on_delete=models.CASCADE, related_name="lessons"
    )
    title = models.CharField(max_length=200)
    content_type = models.CharField(
        max_length=20, choices=ContentType.choices, default=ContentType.VIDEO
    )

    video_url = models.URLField(blank=True, help_text="Signed URL or embed link")
    duration_seconds = models.PositiveIntegerField(default=0)
    article_content = models.TextField(blank=True)
    attachment = models.FileField(upload_to="lessons/", null=True, blank=True)

    # The only lessons an unenrolled visitor is allowed to open.
    is_preview = models.BooleanField(default=False)
    order = models.PositiveIntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "id"]
        indexes = [models.Index(fields=["section", "order"])]

    def __str__(self):
        return self.title

    @property
    def course(self):
        return self.section.course