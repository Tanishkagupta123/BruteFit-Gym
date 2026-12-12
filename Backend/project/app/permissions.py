from rest_framework.permissions import BasePermission


class IsGymStaff(BasePermission):
    """Only authenticated gym staff may use the admin API."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)


class IsPlatformSuperAdmin(BasePermission):
    """Only Django superusers may manage SaaS tenants and platform settings."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_superuser)
