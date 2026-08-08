"""Thin Razorpay wrapper.

Isolated here so views never touch the SDK directly -- swapping to Stripe
later means rewriting this file and nothing else.
"""

import hmac
import uuid
from hashlib import sha256

from django.conf import settings


def _client():
    import razorpay  # imported lazily so the project runs without the SDK

    return razorpay.Client(
        auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET)
    )


def create_order(amount, currency="INR", receipt=None):
    """Create a gateway order. Returns a dict with at least an 'id'.

    Razorpay works in the smallest currency unit, so rupees must be converted
    to paise -- sending 499.00 instead of 49900 charges the customer 4.99.
    """
    receipt = receipt or f"rcpt_{uuid.uuid4().hex[:20]}"

    if not getattr(settings, "RAZORPAY_KEY_ID", ""):
        # Local development without credentials: fake an order id so the whole
        # flow stays testable.
        return {"id": f"order_test_{uuid.uuid4().hex[:14]}", "receipt": receipt}

    paise = int(round(float(amount) * 100))
    return _client().order.create(
        {
            "amount": paise,
            "currency": currency,
            "receipt": receipt,
            "payment_capture": 1,
        }
    )


def verify_signature(order_id, payment_id, signature):
    """Confirm the callback really came from Razorpay.

    Without this check anyone could POST a fake success to the verify endpoint
    and unlock a paid course for free.
    """
    secret = getattr(settings, "RAZORPAY_KEY_SECRET", "")
    if not secret:
        return True  # dev mode, no credentials configured

    expected = hmac.new(
        secret.encode(), f"{order_id}|{payment_id}".encode(), sha256
    ).hexdigest()
    return hmac.compare_digest(expected, signature or "")


def verify_webhook_signature(raw_body, signature):
    secret = getattr(settings, "RAZORPAY_WEBHOOK_SECRET", "")
    if not secret:
        return True

    expected = hmac.new(secret.encode(), raw_body, sha256).hexdigest()
    return hmac.compare_digest(expected, signature or "")