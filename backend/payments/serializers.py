from rest_framework import serializers

from .models import Payment


class PaymentSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(
        source="enrollment.course.title", read_only=True
    )
    course_slug = serializers.CharField(source="enrollment.course.slug", read_only=True)
    username = serializers.CharField(source="user.username", read_only=True)
    user_email = serializers.EmailField(source="user.email", read_only=True)

    class Meta:
        model = Payment
        fields = [
            "id",
            "enrollment",
            "course_title",
            "course_slug",
            "username",
            "user_email",
            "amount",
            "currency",
            "gateway",
            "gateway_order_id",
            "gateway_payment_id",
            "method",
            "status",
            "failure_reason",
            "created_at",
            "paid_at",
        ]
        read_only_fields = fields


class CreateOrderSerializer(serializers.Serializer):
    course_slug = serializers.SlugField()


class VerifyPaymentSerializer(serializers.Serializer):
    razorpay_order_id = serializers.CharField()
    razorpay_payment_id = serializers.CharField()
    razorpay_signature = serializers.CharField()
    method = serializers.CharField(required=False, allow_blank=True)