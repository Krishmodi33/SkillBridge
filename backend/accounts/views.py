from django.conf import settings
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.core.mail import EmailMessage, send_mail
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode
from rest_framework import status
from rest_framework.generics import CreateAPIView, ListAPIView
from rest_framework.permissions import AllowAny,IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.tokens import RefreshToken

from common.pagination import StandardPagination
from common.permissions import IsAdminRole

from .models import EmailOTP, User
from .serializer import (
    AdminUserSerializer,
    ContactMessageSerializer,
    ForgotPasswordSerializer,
    LoginSerializer,
    RegisterSerializer,
    ResetPasswordSerializer,
    SendSignupOtpSerializer,
)


def _avatar_url(request, user):
    if not user.avatar:
        return None
    return request.build_absolute_uri(user.avatar.url)


class SendSignupOtpView(APIView):
    """POST /api/accounts/send-otp/ {email}

    Emails a 6-digit code for RegisterSerializer to check. Rejects emails
    that already have an account (see SendSignupOtpSerializer) and
    rate-limits resends per address rather than per caller, since the
    caller is anonymous.
    """

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = SendSignupOtpSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"]

        cooldown = EmailOTP.cooldown_remaining_seconds(email)
        if cooldown:
            return Response(
                {"error": f"Please wait {cooldown}s before requesting another code."},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        _otp, code = EmailOTP.issue(email)

        send_mail(
            subject="Your SkillBridge verification code",
            message=(
                f"Your verification code is: {code}\n\n"
                f"It expires in {EmailOTP.TTL_MINUTES} minutes. If you didn't request this, "
                "you can safely ignore this email."
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[email],
            fail_silently=False,
        )

        return Response(
            {"message": "Verification code sent.", "expires_in_minutes": EmailOTP.TTL_MINUTES},
            status=status.HTTP_200_OK,
        )


class RegisterView(CreateAPIView):
    # CreateAPIView, not ListCreateAPIView: this endpoint is AllowAny so
    # anyone can sign up, but that means GET must not double as a public,
    # unauthenticated dump of every user's name/email/contact. Admins list
    # users via UserListView below instead, which requires IsAdminRole.
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        return Response(
            {
                "message": "User registered successfully",
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email,
                },
            },
            status=status.HTTP_201_CREATED,
        )


class UserListView(ListAPIView):
    """Admin-only: every registered user, newest first. Backs the "Users"
    page in the frontend admin area (src/app/admin/users)."""

    queryset = User.objects.all().order_by("-date_joined")
    serializer_class = AdminUserSerializer
    permission_classes = [IsAdminRole]
    pagination_class = StandardPagination


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = serializer.validated_data["user"]
        refresh = RefreshToken.for_user(user)

        return Response(
            {
                "refresh": str(refresh),
                "access": str(refresh.access_token),
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email,
                    # is_superuser is what every IsAdminRole-style permission
                    # in this project actually checks today (there is no
                    # `role` field on the User model yet). The frontend's
                    # admin-area gate mirrors that.
                    "is_staff": user.is_staff,
                    "is_superuser": user.is_superuser,
                    "avatar": _avatar_url(request, user),
                },
            },
            status=status.HTTP_200_OK,
        )


class MeView(APIView):
    """Returns the authenticated user, used by the frontend to hydrate a
    session (e.g. after an access-token refresh) without a full re-login.
    Also the profile-settings endpoint: PATCH updates name/avatar."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        return Response(
            {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "is_staff": user.is_staff,
                "is_superuser": user.is_superuser,
                "avatar": _avatar_url(request, user),
            },
            status=status.HTTP_200_OK,
        )

    def patch(self, request):
        user = request.user
        fields = []

        for field in ("first_name", "last_name"):
            if field in request.data:
                setattr(user, field, request.data[field])
                fields.append(field)

        if "avatar" in request.FILES:
            user.avatar = request.FILES["avatar"]
            fields.append("avatar")

        if fields:
            user.save(update_fields=fields)

        return self.get(request)


class TokenRefreshView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = TokenRefreshSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        return Response(
            {
                "access": serializer.validated_data["access"],
            },
            status=status.HTTP_200_OK,
        )


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data["refresh"]
            token = RefreshToken(refresh_token)
            token.blacklist()

            return Response(
                {"message": "Logout successful"},
                status=status.HTTP_205_RESET_CONTENT,
            )

        except Exception:
            return Response(
                {"error": "Invalid refresh token"},
                status=status.HTTP_400_BAD_REQUEST,
            )


class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"]

        user = User.objects.filter(email__iexact=email).first()
        if user:
            uid = urlsafe_base64_encode(force_bytes(user.id))
            token = PasswordResetTokenGenerator().make_token(user)
            reset_link = f"{settings.FRONTEND_URL}/reset-password/{uid}/{token}/"

            send_mail(
                subject="Reset your SkillBridge password",
                message=(
                    "You requested a password reset. Click the link below to "
                    f"set a new password:\n\n{reset_link}\n\n"
                    "If you did not request this, you can safely ignore this email."
                ),
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                fail_silently=False,
            )

        # Always return the same response so we don't reveal whether an
        # account exists for the given email address.
        return Response(
            {"message": "If an account with that email exists, a password reset link has been sent."},
            status=status.HTTP_200_OK,
        )


class ContactMessageView(APIView):
    """Backs the public Contact page. Requires auth deliberately: the sender
    identity (name/email) always comes from request.user, never from
    client-supplied fields, so the recipient can trust who a message is
    actually from and reply straight to that address."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ContactMessageSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        subject = serializer.validated_data["subject"]
        message = serializer.validated_data["message"]

        user = request.user
        sender_name = f"{user.first_name} {user.last_name}".strip() or user.username

        # EmailMessage, not send_mail(): send_mail() has no reply_to param,
        # and we want replies from CONTACT_EMAIL to go straight to the
        # signed-in sender rather than the site's own From address.
        EmailMessage(
            subject=f"[SkillBridge Contact] {subject}",
            body=f"From: {sender_name} <{user.email}>\n\n{message}",
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[settings.CONTACT_EMAIL],
            reply_to=[user.email],
        ).send(fail_silently=False)

        return Response(
            {"message": "Your message has been sent."},
            status=status.HTTP_200_OK,
        )


class ResetPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ResetPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            {"message": "Password reset successful"},
            status=status.HTTP_200_OK,
        )