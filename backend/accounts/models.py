import secrets

from django.contrib.auth.hashers import check_password, make_password
from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone


class User(AbstractUser):
    class Gender(models.TextChoices):
        MALE = "Male", "Male"
        FEMALE = "Female", "Female"
        OTHER = "Other", "Other"

    age = models.IntegerField(blank=True, null=True)
    gender = models.CharField(
        max_length=10,
        choices=Gender.choices,
        blank=True,
    )
    contact = models.CharField(max_length=15, blank=True, null=True)
    avatar = models.ImageField(upload_to="avatars/", null=True, blank=True)

    def __str__(self):
        return self.username


class EmailOTP(models.Model):
    """A one-time verification code emailed to a not-yet-registered address
    during sign-up. Deliberately not tied to a User row (there isn't one yet
    when the code is sent) -- RegisterSerializer looks up the newest valid
    row for the submitted email instead.
    """

    class Purpose(models.TextChoices):
        SIGNUP = "SIGNUP", "Signup"

    CODE_LENGTH = 6
    TTL_MINUTES = 10
    RESEND_COOLDOWN_SECONDS = 60
    MAX_ATTEMPTS = 5

    email = models.EmailField(db_index=True)
    purpose = models.CharField(max_length=20, choices=Purpose.choices, default=Purpose.SIGNUP)
    code_hash = models.CharField(max_length=128)
    attempts = models.PositiveSmallIntegerField(default=0)
    is_used = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()

    class Meta:
        indexes = [models.Index(fields=["email", "purpose", "is_used"])]
        ordering = ["-created_at"]

    def __str__(self):
        return f"OTP for {self.email} ({self.purpose})"

    @classmethod
    def issue(cls, email, purpose=Purpose.SIGNUP):
        """Generates a fresh code, stores its hash, and returns the raw code
        (the only time it exists in plaintext -- callers must email it
        immediately and never log/store it)."""
        code = "".join(secrets.choice("0123456789") for _ in range(cls.CODE_LENGTH))
        otp = cls.objects.create(
            email=email.lower(),
            purpose=purpose,
            code_hash=make_password(code),
            expires_at=timezone.now() + timezone.timedelta(minutes=cls.TTL_MINUTES),
        )
        return otp, code

    @classmethod
    def cooldown_remaining_seconds(cls, email, purpose=Purpose.SIGNUP):
        """Seconds until another code may be requested for this email, or 0
        if a request is allowed right now."""
        latest = cls.objects.filter(email=email.lower(), purpose=purpose).order_by("-created_at").first()
        if not latest:
            return 0
        elapsed = (timezone.now() - latest.created_at).total_seconds()
        remaining = cls.RESEND_COOLDOWN_SECONDS - elapsed
        return max(0, int(remaining))

    def is_expired(self):
        return timezone.now() > self.expires_at

    def is_locked(self):
        return self.attempts >= self.MAX_ATTEMPTS

    def check_code(self, raw_code):
        """Verifies raw_code and records the attempt either way, so repeated
        wrong guesses eventually lock the code out even if the caller
        doesn't (or can't) persist the failure itself."""
        if self.is_used or self.is_expired() or self.is_locked():
            return False
        ok = check_password(raw_code, self.code_hash)
        if not ok:
            self.attempts += 1
            self.save(update_fields=["attempts"])
        return ok

    def consume(self):
        self.is_used = True
        self.save(update_fields=["is_used"])
