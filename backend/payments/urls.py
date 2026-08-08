from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    CreateOrderView,
    PaymentViewSet,
    RazorpayWebhookView,
    VerifyPaymentView,
)

router = DefaultRouter()
router.register("payments", PaymentViewSet, basename="payment")

urlpatterns = [
    path("payments/create-order/", CreateOrderView.as_view(), name="create-order"),
    path("payments/verify/", VerifyPaymentView.as_view(), name="verify-payment"),
    path("payments/webhook/", RazorpayWebhookView.as_view(), name="razorpay-webhook"),
] + router.urls