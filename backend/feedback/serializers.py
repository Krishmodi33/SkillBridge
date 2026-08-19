from rest_framework import serializers

from .models import Feedback


class FeedbackCreateSerializer(serializers.ModelSerializer):
    """POST payload -- the user comes from request.user in the view, never
    from the client, so a submission can't be attributed to someone else."""

    class Meta:
        model = Feedback
        fields = ["id", "rating", "message"]
        read_only_fields = ["id"]


class FeedbackPublicSerializer(serializers.ModelSerializer):
    """Read-only shape for the homepage's feedback section -- the reviewer's
    display name and avatar, not the raw user relation."""

    reviewer_name = serializers.SerializerMethodField()
    reviewer_avatar = serializers.SerializerMethodField()

    class Meta:
        model = Feedback
        fields = ["id", "rating", "message", "reviewer_name", "reviewer_avatar", "created_at"]

    def get_reviewer_name(self, obj):
        full_name = f"{obj.user.first_name} {obj.user.last_name}".strip()
        return full_name or obj.user.username

    def get_reviewer_avatar(self, obj):
        request = self.context.get("request")
        if not obj.user.avatar or not request:
            return None
        return request.build_absolute_uri(obj.user.avatar.url)
