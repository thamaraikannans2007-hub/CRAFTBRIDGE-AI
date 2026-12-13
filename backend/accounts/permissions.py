from rest_framework.permissions import BasePermission


class IsArtisan(BasePermission):
    message = "An artisan account is required for this action."

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == "artisan")


class IsCustomer(BasePermission):
    message = "A customer account is required for this action."

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == "customer")
