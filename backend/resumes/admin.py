from django.contrib import admin

from .models import Resume


@admin.register(Resume)
class ResumeAdmin(admin.ModelAdmin):
    list_display = ("title", "user", "public", "template", "updated_at")
    list_filter = ("public", "template")
    search_fields = ("title", "user__email")
