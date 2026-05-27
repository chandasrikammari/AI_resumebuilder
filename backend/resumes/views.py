from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .ai_service import (
    enhance_experience_description,
    enhance_summary,
    parse_pdf_text,
    suggest_skills,
)
from .models import Resume
from .pdf_parser import extract_text_from_pdf
from .serializers import (
    ResumeCreateSerializer,
    ResumeDetailSerializer,
    ResumeListSerializer,
    ResumeUploadSerializer,
)
from .utils import ensure_nested_ids


class ResumeListCreateView(generics.ListCreateAPIView):
    parser_classes = (JSONParser, MultiPartParser, FormParser)
    pagination_class = None

    def get_serializer_class(self):
        if self.request.method == "POST":
            return ResumeCreateSerializer
        return ResumeListSerializer

    def get_queryset(self):
        return Resume.objects.filter(user=self.request.user)

    def create(self, request, *args, **kwargs):
        serializer = ResumeCreateSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        resume = serializer.save()
        return Response(
            ResumeDetailSerializer(resume, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class ResumeDetailView(generics.RetrieveUpdateDestroyAPIView):
    parser_classes = (JSONParser, MultiPartParser, FormParser)
    serializer_class = ResumeDetailSerializer
    lookup_field = "id"
    lookup_url_kwarg = "resume_id"

    def get_queryset(self):
        return Resume.objects.filter(user=self.request.user)

    def partial_update(self, request, *args, **kwargs):
        resume = self.get_object()
        serializer = self.get_serializer(resume, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class ResumeVisibilityView(APIView):
    def patch(self, request, resume_id):
        resume = get_object_or_404(Resume, id=resume_id, user=request.user)
        resume.public = not resume.public
        resume.save(update_fields=["public", "updated_at"])
        return Response({"public": resume.public})


class ResumeUploadView(APIView):
    parser_classes = (MultiPartParser, FormParser)

    def post(self, request):
        serializer = ResumeUploadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        uploaded = serializer.validated_data["file"]
        text = extract_text_from_pdf(uploaded)
        parsed = parse_pdf_text(text)

        resume = Resume.objects.create(
            user=request.user,
            title=serializer.validated_data["title"],
            source_pdf=uploaded,
            personal_info=parsed.get("personal_info") or {},
            professional_summary=parsed.get("professional_summary") or "",
            skills=parsed.get("skills") or [],
            experience=ensure_nested_ids(parsed.get("experience")),
            education=ensure_nested_ids(parsed.get("education")),
            project=ensure_nested_ids(parsed.get("project")),
        )

        return Response(
            ResumeDetailSerializer(resume, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class PublicResumeView(APIView):
    permission_classes = (permissions.AllowAny,)

    def get(self, request, resume_id):
        resume = get_object_or_404(Resume, id=resume_id, public=True)
        return Response(ResumeDetailSerializer(resume, context={"request": request}).data)


class ProfileImageUploadView(APIView):
    parser_classes = (MultiPartParser, FormParser)

    def post(self, request, resume_id):
        resume = get_object_or_404(Resume, id=resume_id, user=request.user)
        image = request.FILES.get("image")
        if not image:
            return Response({"detail": "No image provided."}, status=status.HTTP_400_BAD_REQUEST)

        resume.profile_image = image
        resume.save(update_fields=["profile_image", "updated_at"])

        personal = dict(resume.personal_info or {})
        personal["image"] = request.build_absolute_uri(resume.profile_image.url)
        resume.personal_info = personal
        resume.save(update_fields=["personal_info", "updated_at"])

        return Response(ResumeDetailSerializer(resume, context={"request": request}).data)


class AIEnhanceSummaryView(APIView):
    def post(self, request):
        summary = request.data.get("professional_summary", "")
        personal = request.data.get("personal_info") or {}
        skills = request.data.get("skills") or []
        enhanced = enhance_summary(
            summary,
            profession=personal.get("profession", ""),
            skills=skills,
        )
        return Response({"professional_summary": enhanced})


class AIEnhanceExperienceView(APIView):
    def post(self, request):
        enhanced = enhance_experience_description(
            request.data.get("description", ""),
            position=request.data.get("position", ""),
            company=request.data.get("company", ""),
        )
        return Response({"description": enhanced})


class AISuggestSkillsView(APIView):
    def post(self, request):
        personal = request.data.get("personal_info") or {}
        skills = suggest_skills(
            profession=personal.get("profession", ""),
            experience=request.data.get("experience") or [],
        )
        return Response({"skills": skills})
