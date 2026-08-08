from django.contrib import admin
from unfold.admin import ModelAdmin, TabularInline
from django.utils.html import format_html

from coursecontent.models import Section

from .models import Category, Course


class SectionInline(TabularInline):
    """Sections edited on the course page -- otherwise building a curriculum
    means bouncing between separate admin screens."""

    model = Section
    extra = 1
    fields = ["order", "title", "description"]
    ordering = ["order"]


@admin.register(Category)
class CategoryAdmin(ModelAdmin):
    list_display = ["name", "course_count", "is_active"]
    list_filter = ["is_active"]
    search_fields = ["name", "description"]
    prepopulated_fields = {"slug": ("name",)}
    list_editable = ["is_active"]

    @admin.display(description="courses")
    def course_count(self, obj):
        return obj.courses.count()


@admin.register(Course)
class CourseAdmin(ModelAdmin):
    list_display = [
        "title",
        "category",
        "instructor",
        "price_display",
        "level",
        "status",
        "is_featured",
    ]
    list_filter = ["status", "level", "is_featured", "category", "language"]
    search_fields = ["title", "short_description", "description"]
    prepopulated_fields = {"slug": ("title",)}
    list_editable = ["status", "is_featured"]
    autocomplete_fields = ["instructor", "category"]
    readonly_fields = ["published_at", "created_at", "updated_at"]
    inlines = [SectionInline]
    list_per_page = 25

    fieldsets = (
        ("Basics", {"fields": ("title", "slug", "category", "instructor", "status")}),
        (
            "Content",
            {
                "fields": (
                    "short_description",
                    "description",
                    "syllabus",
                    "requirements",
                    "what_you_will_learn",
                )
            },
        ),
        ("Media", {"fields": ("thumbnail", "preview_video_url")}),
        ("Pricing", {"fields": ("price", "discount_price")}),
        ("Details", {"fields": ("level", "language", "duration_minutes", "is_featured")}),
        ("Timestamps", {"fields": ("published_at", "created_at", "updated_at")}),
    )

    def get_queryset(self, request):
        # Without select_related the changelist fires two extra queries per row.
        return super().get_queryset(request).select_related("category", "instructor")

    @admin.display(description="price", ordering="price")
    def price_display(self, obj):
        if obj.discount_price and obj.discount_price < obj.price:
            return format_html(
                "<s>{}</s> <b>{}</b>", f"Rs {obj.price}", f"Rs {obj.discount_price}"
            )
        return f"Rs {obj.price}"

    @admin.action(description="Publish selected courses")
    def publish(self, request, queryset):
        # save() rather than queryset.update() so published_at gets set.
        for course in queryset:
            course.status = Course.Status.PUBLISHED
            course.save()
        self.message_user(request, f"{queryset.count()} course(s) published.")

    @admin.action(description="Move selected courses to draft")
    def unpublish(self, request, queryset):
        queryset.update(status=Course.Status.DRAFT)

    actions = ["publish", "unpublish"]