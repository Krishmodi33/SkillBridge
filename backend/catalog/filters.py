import django_filters as filters

from .models import Course


class CourseFilter(filters.FilterSet):
    """Query params for the course listing page.

    Filtering on slugs rather than IDs means the frontend can build
    /courses?category=web-development straight from the URL.
    """

    category = filters.CharFilter(field_name="category__slug", lookup_expr="iexact")
    instructor = filters.CharFilter(field_name="instructor__slug", lookup_expr="iexact")
    level = filters.MultipleChoiceFilter(choices=Course.Level.choices)
    language = filters.CharFilter(field_name="language", lookup_expr="iexact")

    min_price = filters.NumberFilter(field_name="price", lookup_expr="gte")
    max_price = filters.NumberFilter(field_name="price", lookup_expr="lte")
    is_free = filters.BooleanFilter(method="filter_is_free")
    is_featured = filters.BooleanFilter(field_name="is_featured")

    class Meta:
        model = Course
        fields = ["category", "instructor", "level", "language", "is_featured"]

    def filter_is_free(self, queryset, name, value):
        if value:
            return queryset.filter(price=0)
        return queryset.exclude(price=0)