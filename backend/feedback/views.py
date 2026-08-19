from rest_framework import generics, permissions

from .models import Feedback
from .serializers import FeedbackCreateSerializer, FeedbackPublicSerializer


class FeedbackListCreateView(generics.ListCreateAPIView):
    """GET /api/feedback/ -- latest published feedback, public (AllowAny).
    POST /api/feedback/ -- submit feedback as the signed-in user. New
    submissions start unpublished; an admin approves one in Django admin
    before it shows up on the homepage (see Feedback.is_published)."""

    def get_permissions(self):
        if self.request.method == "POST":
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def get_serializer_class(self):
        if self.request.method == "POST":
            return FeedbackCreateSerializer
        return FeedbackPublicSerializer

    def get_queryset(self):
        if self.request.method == "POST":
            return Feedback.objects.all()
        # Latest 12 is plenty for a homepage section -- no pagination UI to feed.
        return Feedback.objects.filter(is_published=True).select_related("user")[:12]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
