from django.db.models import Count, Q
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from accounts.models import User
from accounts.permissions import IsArtisan, IsCustomer
from .models import Application, Opportunity
from .serializers import ApplicationSerializer, ApplicationStatusSerializer, OpportunitySerializer


class OpportunityViewSet(viewsets.ModelViewSet):
    queryset = Opportunity.objects.all()
    serializer_class = OpportunitySerializer
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def get_queryset(self):
        queryset = Opportunity.objects.select_related("creator").annotate(application_total=Count("applications"))
        if self.action == "list":
            queryset = queryset.filter(is_open=True)
        work_type = self.request.query_params.get("work_type")
        if work_type:
            queryset = queryset.filter(work_type=work_type)
        search = self.request.query_params.get("search", "").strip()
        if search:
            queryset = queryset.filter(Q(title__icontains=search) | Q(description__icontains=search) | Q(craft__icontains=search))
        return queryset

    def get_permissions(self):
        if self.action in {"list", "retrieve"}:
            classes = [permissions.AllowAny]
        elif self.action == "create":
            classes = [permissions.IsAuthenticated, IsCustomer]
        elif self.action == "apply":
            classes = [permissions.IsAuthenticated, IsArtisan]
        else:
            classes = [permissions.IsAuthenticated, IsCustomer]
        return [permission() for permission in classes]

    def perform_create(self, serializer):
        serializer.save(creator=self.request.user)

    def perform_update(self, serializer):
        if serializer.instance.creator_id != self.request.user.id:
            raise PermissionDenied("Only the customer who posted this opportunity can update it.")
        serializer.save()

    def perform_destroy(self, instance):
        if instance.creator_id != self.request.user.id:
            raise PermissionDenied("Only the customer who posted this opportunity can delete it.")
        instance.delete()

    @action(detail=True, methods=["post"])
    def apply(self, request, pk=None):
        opportunity = self.get_object()
        if not opportunity.is_open:
            raise ValidationError({"detail": "This opportunity is closed to applications."})
        if Application.objects.filter(opportunity=opportunity, applicant=request.user).exists():
            return Response({"detail": "You have already applied to this opportunity."}, status=status.HTTP_409_CONFLICT)
        message = request.data.get("message", "")
        if not isinstance(message, str):
            raise ValidationError({"message": "Provide a text message."})
        application = Application.objects.create(opportunity=opportunity, applicant=request.user, message=message)
        return Response(ApplicationSerializer(application).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["post"])
    def close(self, request, pk=None):
        opportunity = self.get_object()
        if opportunity.creator_id != request.user.id:
            raise PermissionDenied("Only the customer who posted this opportunity can close it.")
        opportunity.is_open = False
        opportunity.save(update_fields=["is_open", "updated_at"])
        return Response(self.get_serializer(opportunity).data)


class ApplicationViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Application.objects.all()
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ["get", "patch", "post", "head", "options"]

    def get_queryset(self):
        user = self.request.user
        queryset = Application.objects.select_related("applicant", "opportunity", "opportunity__creator")
        if user.role == User.Role.ARTISAN:
            return queryset.filter(applicant=user)
        if user.role == User.Role.CUSTOMER:
            return queryset.filter(opportunity__creator=user)
        return queryset.none()

    def get_serializer_class(self):
        if self.action == "partial_update":
            return ApplicationStatusSerializer
        return self.serializer_class

    def partial_update(self, request, *args, **kwargs):
        application = self.get_object()
        if application.opportunity.creator_id != request.user.id:
            raise PermissionDenied("Only the opportunity owner can update application status.")
        serializer = self.get_serializer(application, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(ApplicationSerializer(application).data)

    @action(detail=True, methods=["post"])
    def withdraw(self, request, pk=None):
        application = self.get_object()
        if application.applicant_id != request.user.id or request.user.role != User.Role.ARTISAN:
            raise PermissionDenied("Only the artisan who applied can withdraw this application.")
        if application.status not in {Application.Status.SUBMITTED, Application.Status.IN_REVIEW}:
            raise ValidationError({"detail": "This application can no longer be withdrawn."})
        application.status = Application.Status.WITHDRAWN
        application.save(update_fields=["status", "updated_at"])
        return Response(ApplicationSerializer(application).data)
