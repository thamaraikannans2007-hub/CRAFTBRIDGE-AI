from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import User


class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "email", "first_name", "last_name", "full_name", "role", "is_demo_account", "date_joined"]
        read_only_fields = ["id", "email", "role", "is_demo_account", "date_joined"]

    def get_full_name(self, user: User) -> str:
        return user.get_full_name()


class RegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    role = serializers.ChoiceField(choices=User.Role.choices)

    class Meta:
        model = User
        fields = ["id", "email", "password", "first_name", "last_name", "role"]
        read_only_fields = ["id"]

    def validate_email(self, value: str) -> str:
        return value.strip().lower()

    def create(self, validated_data):
        password = validated_data.pop("password")
        return User.objects.create_user(password=password, **validated_data)


class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField()


class ReviewerDemoLoginSerializer(serializers.Serializer):
    demo_role = serializers.ChoiceField(choices=["buyer", "auction_buyer"])


class ReviewerDemoAccountSerializer(serializers.Serializer):
    demo_role = serializers.ChoiceField(choices=["buyer", "auction_buyer"])
    email = serializers.EmailField()
    name = serializers.CharField()
    description = serializers.CharField()


class ReviewerDemoAvailabilitySerializer(serializers.Serializer):
    enabled = serializers.BooleanField()
    starts_at = serializers.DateTimeField(allow_null=True)
    expires_at = serializers.DateTimeField(allow_null=True)
    accounts = ReviewerDemoAccountSerializer(many=True)


class ReviewerDemoSessionSerializer(serializers.Serializer):
    access = serializers.CharField()
    refresh = serializers.CharField()
    user = UserSerializer()


class EmailTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["role"] = user.role
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        data["user"] = UserSerializer(self.user).data
        return data
