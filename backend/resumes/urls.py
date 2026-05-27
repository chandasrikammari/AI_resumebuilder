from django.urls import path

from .views import (
    AIEnhanceExperienceView,
    AIEnhanceSummaryView,
    AISuggestSkillsView,
    ProfileImageUploadView,
    PublicResumeView,
    ResumeDetailView,
    ResumeListCreateView,
    ResumeUploadView,
    ResumeVisibilityView,
)

urlpatterns = [
    path("resumes/", ResumeListCreateView.as_view(), name="resume-list-create"),
    path("resumes/upload/", ResumeUploadView.as_view(), name="resume-upload"),
    path("resumes/<uuid:resume_id>/", ResumeDetailView.as_view(), name="resume-detail"),
    path(
        "resumes/<uuid:resume_id>/visibility/",
        ResumeVisibilityView.as_view(),
        name="resume-visibility",
    ),
    path(
        "resumes/<uuid:resume_id>/profile-image/",
        ProfileImageUploadView.as_view(),
        name="resume-profile-image",
    ),
    path("public/resumes/<uuid:resume_id>/", PublicResumeView.as_view(), name="public-resume"),
    path("ai/enhance-summary/", AIEnhanceSummaryView.as_view(), name="ai-enhance-summary"),
    path("ai/enhance-experience/", AIEnhanceExperienceView.as_view(), name="ai-enhance-experience"),
    path("ai/suggest-skills/", AISuggestSkillsView.as_view(), name="ai-suggest-skills"),
]
