from rest_framework import permissions, viewsets

from accounts.models import User
from accounts.permissions import IsArtisan, IsCustomer
from .models import Enquiry
from .serializers import EnquirySerializer, EnquiryUpdateSerializer


class EnquiryViewSet(viewsets.ModelViewSet):
    queryset = Enquiry.objects.all()
    http_method_names = ["get", "post", "patch", "head", "options"]

    def get_queryset(self):
        queryset = Enquiry.objects.select_related("customer", "artisan", "artisan__artisan_profile", "product")
        if self.request.user.role == User.Role.ARTISAN:
            return queryset.filter(artisan=self.request.user)
        if self.request.user.role == User.Role.CUSTOMER:
            return queryset.filter(customer=self.request.user)
        return queryset.none()

    def get_permissions(self):
        if self.action == "create":
            classes = [permissions.IsAuthenticated, IsCustomer]
        elif self.action in {"update", "partial_update"}:
            classes = [permissions.IsAuthenticated, IsArtisan]
        else:
            classes = [permissions.IsAuthenticated]
        return [permission() for permission in classes]

    def get_serializer_class(self):
        if self.action in {"update", "partial_update"}:
            return EnquiryUpdateSerializer
        return EnquirySerializer
