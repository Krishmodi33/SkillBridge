from django.contrib import admin
from unfold.admin import ModelAdmin, TabularInline

from .models import Lesson, Section


class LessonInline(TabularInline):
    model = Lesson
    extra = 1
    fields = [
        "order",
        "title",
        "content_type",
        "video_url",
        "duration_seconds",
        "is_preview",
    ]
    ordering = ["order"]


@admin.register(Section)
class SectionAdmin(ModelAdmin):
    list_display = ["title", "course", "order", "lesson_count"]
    list_filter = ["course__category", "course"]
    search_fields = ["title", "course__title"]
    autocomplete_fields = ["course"]
    ordering = ["course", "order"]
    inlines = [LessonInline]

    def get_queryset(self, request):
        return super().get_queryset(request).select_related("course")

    @admin.display(description="lessons")
    def lesson_count(self, obj):
        return obj.lessons.count()


@admin.register(Lesson)
class LessonAdmin(ModelAdmin):
    list_display = [
        "title",
        "section",
        "course_title",
        "content_type",
        "duration_display",
        "is_preview",
        "order",
    ]
    list_filter = ["content_type", "is_preview", "section__course"]
    search_fields = ["title", "section__title", "section__course__title"]
    autocomplete_fields = ["section"]
    list_editable = ["is_preview", "order"]
    ordering = ["section", "order"]

    fieldsets = (
        ("Basics", {"fields": ("section", "title", "content_type", "order")}),
        (
            "Content",
            {
                "fields": (
                    "video_url",
                    "duration_seconds",
                    "article_content",
                    "attachment",
                )
            },
        ),
        (
            "Access",
            {
                "fields": ("is_preview",),
                "description": "Preview lessons are visible to visitors who have not paid.",
            },
        ),
    )

    def get_queryset(self, request):
        return super().get_queryset(request).select_related("section__course")

    @admin.display(description="course")
    def course_title(self, obj):
        return obj.section.course.title

    @admin.display(description="length")
    def duration_display(self, obj):
        if not obj.duration_seconds:
            return "—"
        minutes, seconds = divmod(obj.duration_seconds, 60)
        return f"{minutes}m {seconds}s"