import json

from django.conf import settings
from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.viewsets import ReadOnlyModelViewSet

from catalog.models import Course
from common.pagination import StandardPagination
from enrollments.models import Enrollment

from .gateway import create_order, verify_signature, verify_webhook_signature
from .models import Payment
from .serializers import (
    CreateOrderSerializer,
    PaymentSerializer,
    VerifyPaymentSerializer,
)


class CreateOrderView(APIView):
    """POST /api/v1/payments/create-order/

    Creates (or reuses) a PENDING enrollment and opens a gateway order.
    The amount comes from the database, never from the request body -- taking
    a client-supplied price is how people buy courses for one rupee.
    """

    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        serializer = CreateOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        course = get_object_or_404(
            Course, slug=serializer.validated_data["course_slug"],
            status=Course.Status.PUBLISHED,
        )

        if course.is_free:
            return Response(
                {"error": "This course is free. Use the enrollment endpoint instead."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        enrollment, _ = Enrollment.objects.get_or_create(
            user=request.user, course=course
        )
        if enrollment.status in ("ACTIVE", "COMPLETED"):
            return Response(
                {"error": "You already have access to this course."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        amount = course.effective_price
        order = create_order(amount, receipt=f"enroll_{enrollment.id}")

        payment, created = Payment.objects.get_or_create(
            enrollment=enrollment,
            defaults={
                "user": request.user,
                "amount": amount,
                "gateway_order_id": order["id"],
            },
        )
        if not created and payment.status != Payment.Status.SUCCESS:
            # Reuse the row, but refresh the order -- gateway orders expire.
            payment.gateway_order_id = order["id"]
            payment.amount = amount
            payment.status = Payment.Status.CREATED
            payment.save()

        return Response(
            {
                "order_id": order["id"],
                "amount": str(amount),
                "currency": payment.currency,
                "key_id": getattr(settings, "RAZORPAY_KEY_ID", ""),
                "course_title": course.title,
                "enrollment_id": enrollment.id,
            },
            status=status.HTTP_201_CREATED,
        )


class VerifyPaymentView(APIView):
    """POST /api/v1/payments/verify/

    Called by the browser after the gateway checkout closes. The signature
    check is the security boundary: without it, a crafted POST would activate
    any enrollment for free.
    """

    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        serializer = VerifyPaymentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        payment = get_object_or_404(
            Payment.objects.select_for_update(),
            gateway_order_id=data["razorpay_order_id"],
            user=request.user,
        )

        if payment.status == Payment.Status.SUCCESS:
            return Response({"message": "Payment already confirmed.", "status": "SUCCESS"})

        if not verify_signature(
            data["razorpay_order_id"],
            data["razorpay_payment_id"],
            data["razorpay_signature"],
        ):
            payment.mark_failed("Signature verification failed.")
            return Response(
                {"error": "Payment verification failed."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        payment.mark_success(
            payment_id=data["razorpay_payment_id"],
            signature=data["razorpay_signature"],
            method=(data.get("method") or "").upper(),
        )

        return Response(
            {
                "message": "Payment successful. You are now enrolled.",
                "status": "SUCCESS",
                "payment": PaymentSerializer(payment).data,
            }
        )


class RazorpayWebhookView(APIView):
    """Gateway-to-server callback.

    The browser can close mid-redirect and never reach the verify endpoint;
    this webhook is what makes the flow reliable rather than best-effort.
    """

    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        signature = request.headers.get("X-Razorpay-Signature", "")
        if not verify_webhook_signature(request.body, signature):
            return Response(status=status.HTTP_400_BAD_REQUEST)

        try:
            payload = json.loads(request.body.decode())
        except (ValueError, UnicodeDecodeError):
            return Response(status=status.HTTP_400_BAD_REQUEST)

        event = payload.get("event", "")
        entity = (
            payload.get("payload", {}).get("payment", {}).get("entity", {})
        )
        order_id = entity.get("order_id")
        if not order_id:
            return Response({"status": "ignored"})

        payment = Payment.objects.filter(gateway_order_id=order_id).first()
        if not payment:
            return Response({"status": "unknown order"})

        if event == "payment.captured" and payment.status != Payment.Status.SUCCESS:
            payment.mark_success(
                payment_id=entity.get("id", ""),
                payload=payload,
                method=(entity.get("method") or "").upper(),
            )
        elif event == "payment.failed":
            payment.mark_failed(
                entity.get("error_description", "Payment failed"), payload=payload
            )

        return Response({"status": "ok"})


class PaymentViewSet(ReadOnlyModelViewSet):
    """Read-only by design: payment rows are a financial record and should
    only ever be written by the gateway flow above."""

    permission_classes = [IsAuthenticated]
    serializer_class = PaymentSerializer
    pagination_class = StandardPagination
    filterset_fields = ["status", "gateway", "method"]
    ordering_fields = ["created_at", "amount", "paid_at"]

    def get_queryset(self):
        qs = Payment.objects.select_related(
            "user", "enrollment", "enrollment__course"
        )
        user = self.request.user
        if not (user.is_superuser or getattr(user, "role", None) == "ADMIN"):
            qs = qs.filter(user=user)
        return qs