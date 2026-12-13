from rest_framework import serializers
from drf_spectacular.utils import extend_schema_field

from .models import Application, Opportunity


class OpportunitySerializer(serializers.ModelSerializer):
    creator_id = serializers.IntegerField(read_only=True)
    application_count = serializers.SerializerMethodField()

    @extend_schema_field(serializers.IntegerField)
    def get_application_count(self, opportunity) -> int:
        annotated_count = getattr(opportunity, "application_total", None)
        return annotated_count if annotated_count is not None else opportunity.applications.count()

    class Meta:
        model = Opportunity
        fields = ["id", "creator_id", "title", "description", "craft", "location", "work_type",
                  "budget_inr", "positions", "application_deadline", "is_open", "application_count",
                  "created_at", "updated_at"]
        read_only_fields = ["id", "creator_id", "is_open", "application_count", "created_at", "updated_at"]


class ApplicationSerializer(serializers.ModelSerializer):
    opportunity_id = serializers.IntegerField(read_only=True)
    applicant_id = serializers.IntegerField(read_only=True)
    opportunity_title = serializers.CharField(source="opportunity.title", read_only=True)
    applicant_name = serializers.CharField(source="applicant.get_full_name", read_only=True)

    class Meta:
        model = Application
        fields = ["id", "opportunity_id", "opportunity_title", "applicant_id", "applicant_name",
                  "message", "status", "created_at", "updated_at"]
        read_only_fields = ["id", "opportunity_id", "opportunity_title", "applicant_id", "applicant_name",
                            "status", "created_at", "updated_at"]


class ApplicationStatusSerializer(serializers.ModelSerializer):
    status = serializers.ChoiceField(choices=[Application.Status.IN_REVIEW, Application.Status.ACCEPTED, Application.Status.REJECTED])

    class Meta:
        model = Application
        fields = ["status"]
