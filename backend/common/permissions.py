from rest_framework.permissions import SAFE_METHODS, BasePermission


def _has_role(user, *roles):
    return bool(
        user
        and user.is_authenticated
        and (user.is_superuser or getattr(user, "role", None) in roles)
    )


class IsAdminRole(BasePermission):
    """Admin role or Django superuser."""

    def has_permission(self, request, view):
        return _has_role(request.user, "ADMIN")


class IsInstructorOrAdmin(BasePermission):
    def has_permission(self, request, view):
        return _has_role(request.user, "ADMIN", "INSTRUCTOR")


class IsAdminOrReadOnly(BasePermission):
    """Anyone may read; only admins may write."""

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return _has_role(request.user, "ADMIN")


class IsInstructorOrAdminOrReadOnly(BasePermission):
    """Anyone may read; instructors and admins may write."""

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return _has_role(request.user, "ADMIN", "INSTRUCTOR")


class IsOwnerOrAdmin(BasePermission):
    """Object-level check: the row's owner, or an admin."""

    def has_object_permission(self, request, view, obj):
        if _has_role(request.user, "ADMIN"):
            return True
        owner = getattr(obj, "user", None)
        return owner is not None and owner == request.user   