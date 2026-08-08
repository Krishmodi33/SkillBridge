from django.conf import settings
from django.db import models
from django.utils import timezone


class Payment(models.Model):
    class Status(models.TextChoices):
        CREATED = "CREATED", "Order created"
        PENDING = "PENDING", "Pending"
        SUCCESS = "SUCCESS", "Success"
        FAILED = "FAILED", "Failed"
        REFUNDED = "REFUNDED", "Refunded"

    class Method(models.TextChoices):
        CARD = "CARD", "Card"
        UPI = "UPI", "UPI"
        NETBANKING = "NETBANKING", "Net banking"
        WALLET = "WALLET", "Wallet"

    enrollment = models.OneToOneField(
        "enrollments.Enrollment", on_delete=models.CASCADE, related_name="payment"
    )
    # Denormalised from enrollment so admin revenue reports skip a join.
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="payments"
    )

    # DecimalField, never FloatField -- binary floats cannot represent 0.10
    # exactly, and the error compounds across a ledger.
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default="INR")

    gateway = models.CharField(max_length=30, default="razorpay")
    gateway_order_id = models.CharField(max_length=100, unique=True, db_index=True)
    gateway_payment_id = models.CharField(max_length=100, blank=True)
    gateway_signature = models.CharField(max_length=255, blank=True)

    method = models.CharField(max_length=20, choices=Method.choices, blank=True)
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.CREATED, db_index=True
    )
    failure_reason = models.CharField(max_length=255, blank=True)

    # Verbatim gateway payload, kept for dispute resolution.
    raw_response = models.JSONField(default=dict, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    paid_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["status", "created_at"])]

    def __str__(self):
        return f"{self.gateway_order_id} - {self.status}"

    def mark_success(self, payment_id="", signature="", payload=None, method=""):
        self.gateway_payment_id = payment_id or self.gateway_payment_id
        self.gateway_signature = signature or self.gateway_signature
        self.method = method or self.method
        self.status = self.Status.SUCCESS
        self.paid_at = timezone.now()
        if payload:
            self.raw_response = payload
        self.save()
        self.enrollment.activate()

    def mark_failed(self, reason="", payload=None):
        self.status = self.Status.FAILED
        self.failure_reason = reason[:255]
        if payload:
            self.raw_response = payload
        self.save()