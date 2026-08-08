from django.contrib import admin
from unfold.admin import ModelAdmin, TabularInline

from .models import Instructor


@admin.register(Instructor)
class InstructorAdmin(ModelAdmin):
    list_display = ["full_name", "headline", "years_of_experience", "is_active"]
    list_filter = ["is_active", "years_of_experience"]
    search_fields = ["full_name", "headline", "expertise", "email"]
    prepopulated_fields = {"slug": ("full_name",)}
    list_editable = ["is_active"]
    autocomplete_fields = ["user"]

    fieldsets = (
        ("Identity", {"fields": ("user", "full_name", "slug", "email", "avatar")}),
        ("Profile", {"fields": ("headline", "bio", "expertise", "years_of_experience")}),
        ("Links", {"fields": ("website_url", "linkedin_url", "twitter_url")}),
        ("Status", {"fields": ("is_active",)}),
    )