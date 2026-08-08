from rest_framework import serializers

from instructors.serializers import InstructorListSerializer

from .models import Category, Course


class CategorySerializer(serializers.ModelSerializer):
    course_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "image",
            "icon",
            "is_active",
            "course_count",
        ]
        read_only_fields = ["slug"]


class CourseListSerializer(serializers.ModelSerializer):
    """Grid card payload. No description, syllabus or requirements -- those are
    several KB each and would make a 12-course page needlessly heavy."""

    instructor_name = serializers.CharField(source="instructor.full_name", read_only=True)
    instructor_slug = serializers.CharField(source="instructor.slug", read_only=True)
    instructor_avatar = serializers.ImageField(source="instructor.avatar", read_only=True)
    category_name = serializers.CharField(source="category.name", read_only=True)
    category_slug = serializers.CharField(source="category.slug", read_only=True)
    effective_price = serializers.DecimalField(
        max_digits=10, decimal_places=2, read_only=True
    )
    enrolled_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Course
        fields = [
            "id",
            "title",
            "slug",
            "short_description",
            "thumbnail",
            "price",
            "discount_price",
            "effective_price",
            "level",
            "language",
            "duration_minutes",
            "is_featured",
            "instructor_name",
            "instructor_slug",
            "instructor_avatar",
            "category_name",
            "category_slug",
            "enrolled_count",
            "created_at",
        ]


class CourseDetailSerializer(serializers.ModelSerializer):
    instructor = InstructorListSerializer(read_only=True)
    category = CategorySerializer(read_only=True)
    effective_price = serializers.DecimalField(
        max_digits=10, decimal_places=2, read_only=True
    )
    enrolled_count = serializers.IntegerField(read_only=True)
    total_lessons = serializers.IntegerField(read_only=True)
    is_enrolled = serializers.SerializerMethodField()
    curriculum = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            "id",
            "title",
            "slug",
            "short_description",
            "description",
            "syllabus",
            "requirements",
            "what_you_will_learn",
            "thumbnail",
            "preview_video_url",
            "price",
            "discount_price",
            "effective_price",
            "level",
            "language",
            "duration_minutes",
            "status",
            "is_featured",
            "instructor",
            "category",
            "enrolled_count",
            "total_lessons",
            "is_enrolled",
            "curriculum",
            "created_at",
            "published_at",
        ]

    def get_is_enrolled(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return False

        from enrollments.models import Enrollment

        return Enrollment.objects.filter(
            user=request.user, course=obj, status__in=["ACTIVE", "COMPLETED"]
        ).exists()

    def get_curriculum(self, obj):
        """Section and lesson titles only. The actual video URLs live behind
        the enrollment-gated content endpoint, never here."""
        from coursecontent.serializers import SectionOutlineSerializer

        sections = obj.sections.prefetch_related("lessons")
        return SectionOutlineSerializer(sections, many=True, context=self.context).data


class CourseWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = [
            "title",
            "category",
            "instructor",
            "short_description",
            "description",
            "syllabus",
            "requirements",
            "what_you_will_learn",
            "thumbnail",
            "preview_video_url",
            "price",
            "discount_price",
            "level",
            "language",
            "duration_minutes",
            "status",
            "is_featured",
        ]

    def validate(self, attrs):
        price = attrs.get("price", getattr(self.instance, "price", None))
        discount = attrs.get(
            "discount_price", getattr(self.instance, "discount_price", None)
        )
        if price is not None and discount is not None and discount > price:
            raise serializers.ValidationError(
                {"discount_price": "Discount price cannot exceed the regular price."}
            )
        return attrs