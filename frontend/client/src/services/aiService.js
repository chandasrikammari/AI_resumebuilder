import { apiRequest } from '../lib/api';

export function enhanceSummary({ professional_summary, personal_info, skills }) {
  return apiRequest('/ai/enhance-summary/', {
    method: 'POST',
    body: JSON.stringify({ professional_summary, personal_info, skills }),
  });
}

export function enhanceExperience({ description, position, company }) {
  return apiRequest('/ai/enhance-experience/', {
    method: 'POST',
    body: JSON.stringify({ description, position, company }),
  });
}

export function suggestSkills({ personal_info, experience }) {
  return apiRequest('/ai/suggest-skills/', {
    method: 'POST',
    body: JSON.stringify({ personal_info, experience }),
  });
}
