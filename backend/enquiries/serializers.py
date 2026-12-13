from django.utils import timezone
from rest_framework import serializers

from accounts.models import User
from .models import Enquiry


class EnquirySerializer(serializers.ModelSerializer):
    customer_id = serializers.IntegerField(read_only=True)
    artisan_name = serializers.CharField(source="artisan.artisan_profile.display_name", read_only=True, default="")
    product_title = serializers.CharField(source="product.title", read_only=True, default="")

    class Meta:
        model = Enquiry
        fields = ["id", "customer_id", "artisan", "artisan_name", "product", "product_title", "subject",
                  "message", "response", "status", "created_at", "updated_at", "responded_at"]
        read_only_fields = ["id", "customer_id", "artisan_name", "product_title", "response", "status",
                            "created_at", "updated_at", "responded_at"]

    def validate_artisan(self, artisan):
        if artisan.role != User.Role.ARTISAN:
            raise serializers.ValidationError("Choose an artisan account.")
        return artisan

    def validate(self, attrs):
        product = attrs.get("product")
        artisan = attrs.get("artisan")
        if product and artisan and (product.owner_id != artisan.id or not product.is_published):
            raise serializers.ValidationError({"product": "Choose a published product belonging to this artisan."})
        return attrs

    def create(self, validated_data):
        return Enquiry.objects.create(customer=self.context["request"].user, **validated_data)


class EnquiryUpdateSerializer(serializers.ModelSerializer):
    status = serializers.ChoiceField(choices=[Enquiry.Status.READ, Enquiry.Status.REPLIED, Enquiry.Status.CLOSED], required=False)

    class Meta:
        model = Enquiry
        fields = ["response", "status"]

    def validate(self, attrs):
        response = attrs.get("response")
        if response:
            attrs["status"] = Enquiry.Status.REPLIED
            attrs["responded_at"] = timezone.now()
        return attrs

    def update(self, instance, validated_data):
        if validated_data.get("status") == Enquiry.Status.READ and instance.status == Enquiry.Status.NEW:
            instance.status = Enquiry.Status.READ
        return super().update(instance, validated_data)
