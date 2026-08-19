from django.contrib import admin
from unfold.admin import ModelAdmin

from .models import Feedback


@admin.register(Feedback)
class FeedbackAdmin(ModelAdmin):
    list_display = ["user", "rating", "short_message", "is_published", "created_at"]
    list_filter = ["is_published", "rating"]
    search_fields = ["user__username", "user__email", "message"]
    list_editable = ["is_published"]
    autocomplete_fields = ["user"]
    readonly_fields = ["created_at"]

    @admin.display(description="message")
    def short_message(self, obj):
        return obj.message[:60] + ("…" if len(obj.message) > 60 else "")

    @admin.action(description="Publish selected feedback")
    def publish(self, request, queryset):
        queryset.update(is_published=True)

    @admin.action(description="Unpublish selected feedback")
    def unpublish(self, request, queryset):
        queryset.update(is_published=False)

    actions = ["publish", "unpublish"]
