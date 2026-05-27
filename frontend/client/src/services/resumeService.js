import { apiRequest } from '../lib/api';

export function listResumes() {
  return apiRequest('/resumes/');
}

export function getResume(resumeId) {
  return apiRequest(`/resumes/${resumeId}/`);
}

export function getPublicResume(resumeId) {
  return apiRequest(`/public/resumes/${resumeId}/`, { auth: false });
}

export function createResume({ title, template = 'classic', accent_color = '#3B82F6' }) {
  return apiRequest('/resumes/', {
    method: 'POST',
    body: JSON.stringify({ title, template, accent_color }),
  });
}

export function updateResume(resumeId, payload) {
  return apiRequest(`/resumes/${resumeId}/`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteResume(resumeId) {
  return apiRequest(`/resumes/${resumeId}/`, { method: 'DELETE' });
}

export function toggleVisibility(resumeId) {
  return apiRequest(`/resumes/${resumeId}/visibility/`, { method: 'PATCH' });
}

export function uploadResumePdf({ title, file }) {
  const form = new FormData();
  form.append('title', title);
  form.append('file', file);
  return apiRequest('/resumes/upload/', { method: 'POST', body: form });
}

export function uploadProfileImage(resumeId, imageFile) {
  const form = new FormData();
  form.append('image', imageFile);
  return apiRequest(`/resumes/${resumeId}/profile-image/`, {
    method: 'POST',
    body: form,
  });
}

/** Strip File objects from personal_info before JSON PATCH. */
export function buildResumePayload(resumeData) {
  const personal = { ...(resumeData.personal_info || {}) };
  if (personal.image instanceof File) {
    delete personal.image;
  }
  return {
    title: resumeData.title,
    public: resumeData.public,
    personal_info: personal,
    professional_summary: resumeData.professional_summary || '',
    experience: resumeData.experience || [],
    education: resumeData.education || [],
    project: resumeData.project || [],
    skills: resumeData.skills || [],
    template: resumeData.template,
    accent_color: resumeData.accent_color,
  };
}
