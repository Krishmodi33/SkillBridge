from django.contrib import admin
from unfold.admin import ModelAdmin, TabularInline
from django.db.models import Sum

from .models import Payment


@admin.register(Payment)
class PaymentAdmin(ModelAdmin):
    list_display = [
        "gateway_order_id",
        "user",
        "course_title",
        "amount",
        "method",
        "status",
        "paid_at",
    ]
    list_filter = ["status", "gateway", "method", "created_at"]
    search_fields = [
        "gateway_order_id",
        "gateway_payment_id",
        "user__username",
        "user__email",
    ]
    date_hierarchy = "created_at"
    list_per_page = 30

    # Payments are a financial record. Nothing here is hand-editable -- a row
    # is written by the gateway flow or not at all.
    readonly_fields = [f.name for f in Payment._meta.fields]

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    def get_queryset(self, request):
        return (
            super()
            .get_queryset(request)
            .select_related("user", "enrollment__course")
        )

    @admin.display(description="course")
    def course_title(self, obj):
        return obj.enrollment.course.title

    def changelist_view(self, request, extra_context=None):
        """Totals strip above the list, so the dashboard number is visible
        without exporting anything."""
        response = super().changelist_view(request, extra_context)

        try:
            qs = response.context_data["cl"].queryset
        except (AttributeError, KeyError):
            return response

        succeeded = qs.filter(status=Payment.Status.SUCCESS)
        response.context_data["title"] = (
            f"Payments — {succeeded.count()} successful, "
            f"Rs {succeeded.aggregate(total=Sum('amount'))['total'] or 0} collected"
        )
        return response