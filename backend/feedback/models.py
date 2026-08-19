from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class Feedback(models.Model):
    """A learner's star rating + comment about the platform, submitted from
    the public Feedback page. Held for admin approval (is_published defaults
    to False) before it appears in the homepage's public feedback section --
    a submission going live is a deliberate admin action in Django admin,
    not automatic, so the section can't be spammed straight from the form.
    """

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="feedback_entries"
    )
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    message = models.CharField(max_length=500)
    is_published = models.BooleanField(default=False, db_index=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name_plural = "feedback"

    def __str__(self):
        return f"{self.user} — {self.rating}★"
