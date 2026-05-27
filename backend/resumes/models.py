import uuid

from django.conf import settings
from django.db import models


def profile_image_path(instance, filename):
    return f"profiles/{instance.id}/{uuid.uuid4().hex}_{filename}"


def resume_pdf_path(instance, filename):
    return f"uploads/{instance.user_id}/{uuid.uuid4().hex}_{filename}"


class Resume(models.Model):
    """A user's resume document — nested sections stored as JSON for frontend parity."""

    TEMPLATE_CHOICES = [
        ("classic", "Classic"),
        ("minimal", "Minimal"),
        ("minimal-image", "Minimal with Image"),
        ("modern", "Modern"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="resumes",
    )
    title = models.CharField(max_length=200)
    public = models.BooleanField(default=False)

    personal_info = models.JSONField(default=dict, blank=True)
    professional_summary = models.TextField(blank=True, default="")
    experience = models.JSONField(default=list, blank=True)
    education = models.JSONField(default=list, blank=True)
    project = models.JSONField(default=list, blank=True)
    skills = models.JSONField(default=list, blank=True)

    template = models.CharField(max_length=50, default="classic", choices=TEMPLATE_CHOICES)
    accent_color = models.CharField(max_length=20, default="#3B82F6")
    profile_image = models.ImageField(upload_to=profile_image_path, blank=True, null=True)

    source_pdf = models.FileField(upload_to=resume_pdf_path, blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]

    def __str__(self):
        return f"{self.title} ({self.user.email})"
