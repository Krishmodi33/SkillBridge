from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.models import Group
from unfold.admin import ModelAdmin
from unfold.forms import (
    AdminPasswordChangeForm,
    UserChangeForm,
    UserCreationForm,
)

from .models import EmailOTP, User

# Django registers Group with a plain ModelAdmin, so without this it renders
# unstyled among your themed pages.
admin.site.unregister(Group)


@admin.register(Group)
class GroupAdmin(ModelAdmin):
    pass


@admin.register(User)
class UserAdmin(BaseUserAdmin, ModelAdmin):
    """BaseUserAdmin first so password handling stays correct; ModelAdmin
    second so Unfold styles it. Reversing the order breaks the password field.

    The three form classes come from unfold.forms -- Django's auth forms are
    hand-built rather than generated, so Unfold cannot style them unless you
    swap in its versions.
    """

    form = UserChangeForm
    add_form = UserCreationForm
    change_password_form = AdminPasswordChangeForm

    list_display = ["username", "email", "is_active", "date_joined"]
    list_filter = ["is_active", "is_staff", "gender"]
    search_fields = ["username", "email", "first_name", "last_name"]
    ordering = ["-date_joined"]

    fieldsets = BaseUserAdmin.fieldsets + (
        (
            "SkillBridge profile",
            {
                "fields": (
                    "age",
                    "gender",
                    "contact",
                )
            },
        ),
    )
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ("SkillBridge profile", {"fields": ("email", "age", "gender", "contact")}),
    )


@admin.register(EmailOTP)
class EmailOTPAdmin(ModelAdmin):
    """Read-only, for support/debugging a "my code never arrived" report --
    never exposes the code itself, just its hash, so this can't be used to
    sign up as someone else."""

    list_display = ["email", "purpose", "attempts", "is_used", "created_at", "expires_at"]
    list_filter = ["purpose", "is_used"]
    search_fields = ["email"]
    ordering = ["-created_at"]
    readonly_fields = [f.name for f in EmailOTP._meta.fields]

    def has_add_permission(self, request):
        return False