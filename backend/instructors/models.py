from django.conf import settings
from django.db import models
from django.utils.text import slugify


class Instructor(models.Model):
    """
    An instructor profile.

    The User link is nullable on purpose: the spec has admins creating
    instructors, so a profile can be published on the site before (or without)
    that person ever having login credentials.
    """

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="instructor_profile",
    )

    full_name = models.CharField(max_length=150)
    slug = models.SlugField(max_length=170, unique=True, blank=True)
    email = models.EmailField(blank=True)
    headline = models.CharField(max_length=255, blank=True)
    bio = models.TextField(blank=True)
    avatar = models.ImageField(upload_to="instructors/", null=True, blank=True)

    expertise = models.CharField(
        max_length=255, blank=True, help_text="Comma separated, e.g. 'Python, Django'"
    )
    years_of_experience = models.PositiveSmallIntegerField(default=0)

    website_url = models.URLField(blank=True)
    linkedin_url = models.URLField(blank=True)
    twitter_url = models.URLField(blank=True)

    is_active = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["full_name"]

    def __str__(self):
        return self.full_name

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.full_name) or "instructor"
            slug, counter = base, 1
            while Instructor.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                counter += 1
                slug = f"{base}-{counter}"
            self.slug = slug
        super().save(*args, **kwargs)

    @property
    def expertise_list(self):
        return [item.strip() for item in self.expertise.split(",") if item.strip()]