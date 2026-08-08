from django.contrib import admin
from unfold.admin import ModelAdmin, TabularInline
from django.utils import timezone

from .models import Enrollment, LessonProgress


@admin.register(Enrollment)
class EnrollmentAdmin(ModelAdmin):
    list_display = [
        "user",
        "course",
        "status",
        "progress_display",
        "created_at",
        "enrolled_at",
    ]
    list_filter = ["status", "course__category", "created_at"]
    search_fields = ["user__username", "user__email", "course__title"]
    autocomplete_fields = ["user", "course"]
    readonly_fields = ["created_at", "enrolled_at", "completed_at", "last_accessed_at"]
    date_hierarchy = "created_at"
    list_per_page = 30

    def get_queryset(self, request):
        return super().get_queryset(request).select_related("user", "course")

    @admin.display(description="progress")
    def progress_display(self, obj):
        return f"{obj.progress_percent}%"

    @admin.action(description="Activate selected enrollments")
    def activate(self, request, queryset):
        count = 0
        for enrollment in queryset.exclude(status=Enrollment.Status.ACTIVE):
            enrollment.activate()
            count += 1
        self.message_user(request, f"{count} enrollment(s) activated.")

    @admin.action(description="Mark as refunded")
    def refund(self, request, queryset):
        queryset.update(status=Enrollment.Status.REFUNDED)

    @admin.action(description="Cancel selected enrollments")
    def cancel(self, request, queryset):
        queryset.update(status=Enrollment.Status.CANCELLED)

    actions = ["activate", "refund", "cancel"]


@admin.register(LessonProgress)
class LessonProgressAdmin(ModelAdmin):
    list_display = ["enrollment", "lesson", "is_completed", "completed_at"]
    list_filter = ["is_completed"]
    search_fields = ["enrollment__user__username", "lesson__title"]
    autocomplete_fields = ["enrollment", "lesson"]
    readonly_fields = ["created_at", "updated_at"]

    def get_queryset(self, request):
        return (
            super()
            .get_queryset(request)
            .select_related("enrollment__user", "lesson")
        )