from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import CourseContentView, LessonDetailView, LessonViewSet, SectionViewSet

router = DefaultRouter()
router.register("sections", SectionViewSet, basename="section")
router.register("lessons", LessonViewSet, basename="lesson")

urlpatterns = [
    path("courses/<slug:slug>/content/", CourseContentView.as_view(), name="course-content"),
    path("lessons/<int:pk>/detail/", LessonDetailView.as_view(), name="lesson-detail"),
] + router.urls