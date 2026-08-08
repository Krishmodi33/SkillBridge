from rest_framework import serializers

from catalog.models import Course

from .models import Enrollment, LessonProgress


class EnrollmentSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(source="course.title", read_only=True)
    course_slug = serializers.CharField(source="course.slug", read_only=True)
    course_thumbnail = serializers.ImageField(source="course.thumbnail", read_only=True)
    instructor_name = serializers.CharField(
        source="course.instructor.full_name", read_only=True
    )
    username = serializers.CharField(source="user.username", read_only=True)
    user_email = serializers.EmailField(source="user.email", read_only=True)

    progress_percent = serializers.IntegerField(read_only=True)
    total_lessons = serializers.IntegerField(read_only=True)
    completed_lessons = serializers.IntegerField(read_only=True)

    class Meta:
        model = Enrollment
        fields = [
            "id",
            "course",
            "course_title",
            "course_slug",
            "course_thumbnail",
            "instructor_name",
            "username",
            "user_email",
            "status",
            "progress_percent",
            "total_lessons",
            "completed_lessons",
            "created_at",
            "enrolled_at",
            "completed_at",
            "last_accessed_at",
        ]
        # status is read-only here on purpose: it is set by the payment layer,
        # never by a request body.
        read_only_fields = fields


class EnrollmentCreateSerializer(serializers.Serializer):
    course_slug = serializers.SlugField()

    def validate_course_slug(self, value):
        try:
            course = Course.objects.get(slug=value, status=Course.Status.PUBLISHED)
        except Course.DoesNotExist:
            raise serializers.ValidationError("Course not found.")

        user = self.context["request"].user
        existing = Enrollment.objects.filter(user=user, course=course).first()
        if existing and existing.status in ("ACTIVE", "COMPLETED"):
            raise serializers.ValidationError("You are already enrolled in this course.")

        self.context["course"] = course
        self.context["existing"] = existing
        return value


class LessonProgressSerializer(serializers.ModelSerializer):
    lesson_title = serializers.CharField(source="lesson.title", read_only=True)

    class Meta:
        model = LessonProgress
        fields = [
            "id",
            "lesson",
            "lesson_title",
            "is_completed",
            "completed_at",
            "last_position_seconds",
            "updated_at",
        ]
        read_only_fields = ["id", "completed_at", "updated_at"]


class ProgressUpdateSerializer(serializers.Serializer):
    lesson_id = serializers.IntegerField()
    is_completed = serializers.BooleanField(required=False, default=False)
    last_position_seconds = serializers.IntegerField(required=False, min_value=0)