from rest_framework import serializers

from .models import Lesson, Section


class LessonOutlineSerializer(serializers.ModelSerializer):
    """Titles and durations only -- safe to show on a public course page."""

    class Meta:
        model = Lesson
        fields = [
            "id",
            "title",
            "content_type",
            "duration_seconds",
            "is_preview",
            "order",
        ]


class SectionOutlineSerializer(serializers.ModelSerializer):
    lessons = LessonOutlineSerializer(many=True, read_only=True)
    lesson_count = serializers.SerializerMethodField()

    class Meta:
        model = Section
        fields = ["id", "title", "description", "order", "lesson_count", "lessons"]

    def get_lesson_count(self, obj):
        return obj.lessons.count()


class LessonContentSerializer(serializers.ModelSerializer):
    """Full lesson payload including the media URL.

    to_representation strips the payload for anyone without access, so this
    serializer can never leak a video URL even if a view forgets to check.
    """

    is_completed = serializers.SerializerMethodField()

    class Meta:
        model = Lesson
        fields = [
            "id",
            "title",
            "content_type",
            "video_url",
            "article_content",
            "attachment",
            "duration_seconds",
            "is_preview",
            "order",
            "is_completed",
        ]

    def get_is_completed(self, obj):
        completed_ids = self.context.get("completed_lesson_ids") or set()
        return obj.id in completed_ids

    def to_representation(self, instance):
        data = super().to_representation(instance)
        has_access = self.context.get("has_access", False)

        if not has_access and not instance.is_preview:
            data["video_url"] = None
            data["article_content"] = None
            data["attachment"] = None
            data["locked"] = True
        else:
            data["locked"] = False

        return data


class SectionContentSerializer(serializers.ModelSerializer):
    lessons = serializers.SerializerMethodField()

    class Meta:
        model = Section
        fields = ["id", "title", "description", "order", "lessons"]

    def get_lessons(self, obj):
        return LessonContentSerializer(
            obj.lessons.all(), many=True, context=self.context
        ).data


class SectionWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Section
        fields = ["id", "course", "title", "description", "order"]


class LessonWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lesson
        fields = [
            "id",
            "section",
            "title",
            "content_type",
            "video_url",
            "article_content",
            "attachment",
            "duration_seconds",
            "is_preview",
            "order",
        ]

    def validate(self, attrs):
        content_type = attrs.get("content_type") or getattr(
            self.instance, "content_type", None
        )
        video_url = attrs.get("video_url", getattr(self.instance, "video_url", ""))
        article = attrs.get(
            "article_content", getattr(self.instance, "article_content", "")
        )

        if content_type == Lesson.ContentType.VIDEO and not video_url:
            raise serializers.ValidationError(
                {"video_url": "A video lesson needs a video URL."}
            )
        if content_type == Lesson.ContentType.ARTICLE and not article:
            raise serializers.ValidationError(
                {"article_content": "An article lesson needs content."}
            )
        return attrs