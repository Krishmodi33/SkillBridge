from rest_framework import serializers

from .models import Instructor


class InstructorListSerializer(serializers.ModelSerializer):
    """Light payload for the instructor grid. Deliberately excludes the full
    bio -- sending it for 50 instructors would balloon the listing response."""

    course_count = serializers.IntegerField(read_only=True)
    expertise_list = serializers.ListField(child=serializers.CharField(), read_only=True)

    class Meta:
        model = Instructor
        fields = [
            "id",
            "full_name",
            "slug",
            "headline",
            "avatar",
            "expertise_list",
            "years_of_experience",
            "course_count",
        ]


class InstructorDetailSerializer(serializers.ModelSerializer):
    course_count = serializers.IntegerField(read_only=True)
    student_count = serializers.IntegerField(read_only=True)
    expertise_list = serializers.ListField(child=serializers.CharField(), read_only=True)
    courses = serializers.SerializerMethodField()

    class Meta:
        model = Instructor
        fields = [
            "id",
            "full_name",
            "slug",
            "headline",
            "bio",
            "avatar",
            "expertise",
            "expertise_list",
            "years_of_experience",
            "website_url",
            "linkedin_url",
            "twitter_url",
            "course_count",
            "student_count",
            "courses",
            "created_at",
        ]

    def get_courses(self, obj):
        # Imported here, not at module level: catalog imports instructors, so a
        # top-level import in either direction creates a cycle.
        from catalog.serializers import CourseListSerializer

        published = obj.courses.filter(status="PUBLISHED").select_related(
            "category", "instructor"
        )
        return CourseListSerializer(published, many=True, context=self.context).data


class InstructorWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Instructor
        fields = [
            "user",
            "full_name",
            "email",
            "headline",
            "bio",
            "avatar",
            "expertise",
            "years_of_experience",
            "website_url",
            "linkedin_url",
            "twitter_url",
            "is_active",
        ]