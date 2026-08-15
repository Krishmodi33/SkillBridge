from django.contrib.auth import authenticate
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.utils.encoding import DjangoUnicodeDecodeError, smart_str
from django.utils.http import urlsafe_base64_decode
from rest_framework import serializers
from .models import EmailOTP, User


class SendSignupOtpSerializer(serializers.Serializer):
    email = serializers.EmailField()

    def validate_email(self, value):
        value = value.lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    password2 = serializers.CharField(write_only=True)
    # Not a model field -- verified against the EmailOTP row issued by
    # SendSignupOtpView, then consumed (not saved) once the account is
    # actually created. See views.SendSignupOtpView.
    otp = serializers.CharField(write_only=True, min_length=EmailOTP.CODE_LENGTH, max_length=EmailOTP.CODE_LENGTH)

    class Meta:
        model = User
        fields = [
            "first_name",
            "last_name",
            "age",
            "email",
            "contact",
            "username",
            "password",
            "password2",
            "gender",
            "otp",
        ]
        extra_kwargs = {
            "password": {"write_only": True},
            "password2": {"write_only": True},
        }

    def validate(self, attrs):
        password = attrs.get("password")
        password2 = attrs.pop("password2", None)

        if password != password2:
            raise serializers.ValidationError({"password": "Passwords do not match."})

        email = attrs.get("email", "").lower()
        if User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError({"email": "An account with this email already exists."})

        raw_otp = attrs.pop("otp", "")
        otp = (
            EmailOTP.objects.filter(email=email, purpose=EmailOTP.Purpose.SIGNUP, is_used=False)
            .order_by("-created_at")
            .first()
        )
        if not otp or otp.is_expired() or otp.is_locked():
            raise serializers.ValidationError(
                {"otp": "That code has expired or wasn't found. Request a new one."}
            )
        if not otp.check_code(raw_otp):
            raise serializers.ValidationError({"otp": "That code is incorrect."})

        # Kept off attrs (not a User field) but stashed on the serializer
        # instance so create() can mark it used only after the account
        # actually saves -- a failed save should leave the code usable.
        self._otp = otp
        return attrs

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        self._otp.consume()
        return user


class AdminUserSerializer(serializers.ModelSerializer):
    """Read-only listing for the admin area -- who has signed up. Never
    exposes password/password2; those stay write_only on RegisterSerializer."""

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "age",
            "gender",
            "contact",
            "avatar",
            "is_active",
            "is_staff",
            "is_superuser",
            "date_joined",
        ]


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        user = authenticate(username=attrs["username"], password=attrs["password"])
        if not user:
            raise serializers.ValidationError("Invalid username or password.")

        attrs["user"] = user
        return attrs


class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()


class ContactMessageSerializer(serializers.Serializer):
    subject = serializers.CharField(max_length=200)
    message = serializers.CharField(max_length=5000)


class ResetPasswordSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()
    password = serializers.CharField(write_only=True)
    password2 = serializers.CharField(write_only=True)

    def validate(self, attrs):
        if attrs["password"] != attrs["password2"]:
            raise serializers.ValidationError({"password": "Passwords do not match."})

        try:
            user_id = smart_str(urlsafe_base64_decode(attrs["uid"]))
            user = User.objects.get(id=user_id)
        except (User.DoesNotExist, DjangoUnicodeDecodeError, ValueError, TypeError, OverflowError):
            raise serializers.ValidationError({"uid": "Invalid or expired reset link."})

        if not PasswordResetTokenGenerator().check_token(user, attrs["token"]):
            raise serializers.ValidationError({"token": "Invalid or expired reset link."})

        attrs["user"] = user
        return attrs

    def save(self, **kwargs):
        user = self.validated_data["user"]
        user.set_password(self.validated_data["password"])
        user.save()
        return user
