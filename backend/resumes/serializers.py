from rest_framework import serializers

from .models import Resume
from .utils import ensure_nested_ids


class ResumeListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for dashboard list."""

    _id = serializers.UUIDField(source="id", read_only=True)
    userId = serializers.IntegerField(source="user_id", read_only=True)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)

    class Meta:
        model = Resume
        fields = ("_id", "userId", "title", "public", "template", "accent_color", "updatedAt", "createdAt")


class ResumeDetailSerializer(serializers.ModelSerializer):
    """Full resume payload matching the React frontend shape."""

    _id = serializers.UUIDField(source="id", read_only=True)
    userId = serializers.IntegerField(source="user_id", read_only=True)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    personal_info = serializers.JSONField()
    accent_color = serializers.CharField()
    profile_image = serializers.ImageField(required=False, allow_null=True)

    class Meta:
        model = Resume
        fields = (
            "_id",
            "userId",
            "title",
            "public",
            "personal_info",
            "professional_summary",
            "experience",
            "education",
            "project",
            "skills",
            "template",
            "accent_color",
            "profile_image",
            "updatedAt",
            "createdAt",
        )
        read_only_fields = ("_id", "userId", "updatedAt", "createdAt")

    def to_representation(self, instance):
        data = super().to_representation(instance)
        personal = dict(data.get("personal_info") or {})
        if instance.profile_image:
            request = self.context.get("request")
            url = instance.profile_image.url
            personal["image"] = request.build_absolute_uri(url) if request else url
        data["personal_info"] = personal
        return data

    def validate_experience(self, value):
        return ensure_nested_ids(value)

    def validate_education(self, value):
        return ensure_nested_ids(value)

    def validate_project(self, value):
        return ensure_nested_ids(value)

    def update(self, instance, validated_data):
        personal_info = validated_data.pop("personal_info", None)
        profile_image = validated_data.pop("profile_image", serializers.empty)

        for attr, val in validated_data.items():
            setattr(instance, attr, val)

        if personal_info is not None:
            existing = dict(instance.personal_info or {})
            existing.update(personal_info)
            instance.personal_info = existing

        if profile_image is not serializers.empty:
            instance.profile_image = profile_image

        instance.save()
        return instance


class ResumeCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Resume
        fields = ("title", "template", "accent_color")

    def create(self, validated_data):
        user = self.context["request"].user
        return Resume.objects.create(
            user=user,
            personal_info={},
            experience=[],
            education=[],
            project=[],
            skills=[],
            **validated_data,
        )


class ResumeUploadSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=200)
    file = serializers.FileField()

    def validate_file(self, value):
        if not value.name.lower().endswith(".pdf"):
            raise serializers.ValidationError("Only PDF files are supported.")
        if value.size > 10 * 1024 * 1024:
            raise serializers.ValidationError("File must be under 10 MB.")
        return value
