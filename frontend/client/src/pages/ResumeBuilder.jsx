import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeftIcon,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  DownloadIcon,
  EyeIcon,
  EyeOffIcon,
  FileText,
  FolderIcon,
  GraduationCap,
  Loader2,
  Share2Icon,
  Sparkle,
  User,
  Check,
} from 'lucide-react';
import PersonalinfoForm from '../components/PersonalinfoForm';
import ResumePreview from '../components/ResumePreview';
import TemplateSelector from '../components/TemplateSelector';
import ColorPicker from '../components/ColorPicker';
import SummaryForm from '../components/SummaryForm';
import ExperienceForm from '../components/ExperienceForm';
import EducationForm from '../components/EducationForm';
import ProjectForm from '../components/ProjectForm';
import Skills from '../components/Skills';
import Loader from '../components/Loader';
import { useToast } from '../context/ToastContext';
import * as resumeApi from '../services/resumeService';
import * as aiApi from '../services/aiService';

const EMPTY_RESUME = {
  _id: '',
  title: '',
  personal_info: {},
  professional_summary: '',
  experience: [],
  education: [],
  project: [],
  skills: [],
  template: 'classic',
  accent_color: '#3B82F6',
  public: false,
};

const SECTIONS = [
  { id: 'personal', name: 'Personal', icon: User },
  { id: 'summary', name: 'Summary', icon: FileText },
  { id: 'experience', name: 'Experience', icon: Briefcase },
  { id: 'education', name: 'Education', icon: GraduationCap },
  { id: 'project', name: 'Projects', icon: FolderIcon },
  { id: 'skills', name: 'Skills', icon: Sparkle },
];

const ResumeBuilder = () => {
  const { resumeId } = useParams();
  const { toast } = useToast();

  const [resumeData, setResumeData] = useState(EMPTY_RESUME);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeSectionIndex, setActiveSectionIndex] = useState(0);
  const [removeBackground, setRemoveBackground] = useState(false);
  const [aiLoading, setAiLoading] = useState({});

  const activeSection = SECTIONS[activeSectionIndex];

  const loadExistingResume = useCallback(async () => {
    setLoading(true);
    try {
      const resume = await resumeApi.getResume(resumeId);
      setResumeData(resume);
      document.title = `${resume.title} | Resume Builder`;
    } catch (err) {
      toast(err.message || 'Failed to load resume', 'error');
    } finally {
      setLoading(false);
    }
  }, [resumeId, toast]);

  useEffect(() => {
    loadExistingResume();
  }, [loadExistingResume]);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      let current = resumeData;
      const imageFile = resumeData.personal_info?.image;
      if (imageFile instanceof File) {
        current = await resumeApi.uploadProfileImage(resumeId, imageFile);
      }
      const payload = resumeApi.buildResumePayload(current);
      const updated = await resumeApi.updateResume(resumeId, payload);
      setResumeData(updated);
      setSaved(true);
      toast('Resume saved successfully', 'success');
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      toast(err.message || 'Failed to save', 'error');
    } finally {
      setSaving(false);
    }
  };

  const changeResumeVisibility = async () => {
    try {
      const { public: isPublic } = await resumeApi.toggleVisibility(resumeId);
      setResumeData((prev) => ({ ...prev, public: isPublic }));
      toast(isPublic ? 'Resume is now public' : 'Resume is now private', 'info');
    } catch (err) {
      toast(err.message || 'Could not update visibility', 'error');
    }
  };

  const handleShare = () => {
    const base = window.location.origin;
    const resumeUrl = `${base}/view/${resumeId}`;
    if (navigator.share) {
      navigator.share({ url: resumeUrl, title: resumeData.title, text: 'My Resume' });
    } else {
      navigator.clipboard.writeText(resumeUrl);
      toast('Link copied to clipboard', 'success');
    }
  };

  const handleEnhanceSummary = async () => {
    setAiLoading((p) => ({ ...p, summary: true }));
    try {
      const result = await aiApi.enhanceSummary({
        professional_summary: resumeData.professional_summary,
        personal_info: resumeData.personal_info,
        skills: resumeData.skills,
      });
      setResumeData((prev) => ({
        ...prev,
        professional_summary: result.professional_summary,
      }));
      toast('Summary enhanced with AI', 'success');
    } catch (err) {
      toast(err.message || 'AI enhancement failed', 'error');
    } finally {
      setAiLoading((p) => ({ ...p, summary: false }));
    }
  };

  const handleEnhanceExperience = async (index) => {
    const exp = resumeData.experience[index];
    if (!exp) return;
    setAiLoading((p) => ({ ...p, [`exp-${index}`]: true }));
    try {
      const result = await aiApi.enhanceExperience({
        description: exp.description,
        position: exp.position,
        company: exp.company,
      });
      const experience = [...resumeData.experience];
      experience[index] = { ...experience[index], description: result.description };
      setResumeData((prev) => ({ ...prev, experience }));
      toast('Description enhanced', 'success');
    } catch (err) {
      toast(err.message || 'AI enhancement failed', 'error');
    } finally {
      setAiLoading((p) => ({ ...p, [`exp-${index}`]: false }));
    }
  };

  const handleSuggestSkills = async () => {
    setAiLoading((p) => ({ ...p, skills: true }));
    try {
      const result = await aiApi.suggestSkills({
        personal_info: resumeData.personal_info,
        experience: resumeData.experience,
      });
      const merged = [...new Set([...(resumeData.skills || []), ...(result.skills || [])])];
      setResumeData((prev) => ({ ...prev, skills: merged }));
      toast(`Added ${result.skills?.length || 0} suggested skills`, 'success');
    } catch (err) {
      toast(err.message || 'Could not suggest skills', 'error');
    } finally {
      setAiLoading((p) => ({ ...p, skills: false }));
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader />
      </div>
    );
  }

  return (
    <div>
      <div className="max-w-7xl mx-auto px-4 py-6 print:hidden">
        <Link
          to="/app"
          className="inline-flex gap-2 items-center text-slate-500 hover:text-slate-800 transition-colors text-sm font-medium"
        >
          <ArrowLeftIcon className="size-4" />
          Back to Dashboard
        </Link>
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-8">
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="relative lg:col-span-5 rounded-lg overflow-hidden print:hidden">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 pt-1">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gray-100 rounded-t-xl overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-green-500 to-emerald-600 transition-all duration-500"
                  style={{
                    width: `${(activeSectionIndex / (SECTIONS.length - 1)) * 100}%`,
                  }}
                />
              </div>

              <div className="flex justify-between items-center mb-6 border-b border-gray-100 py-3 mt-2">
                <div className="flex items-center gap-2">
                  <TemplateSelector
                    selectedTemplate={resumeData.template}
                    onChange={(template) => setResumeData((prev) => ({ ...prev, template }))}
                  />
                  <ColorPicker
                    selectedColor={resumeData.accent_color}
                    onChange={(color) => setResumeData((prev) => ({ ...prev, accent_color: color }))}
                  />
                </div>
                <div className="flex items-center">
                  {activeSectionIndex !== 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveSectionIndex((i) => Math.max(i - 1, 0))}
                      className="flex items-center gap-1 p-2 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                    >
                      <ChevronLeft className="size-4" />
                      Prev
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setActiveSectionIndex((i) => Math.min(i + 1, SECTIONS.length - 1))
                    }
                    disabled={activeSectionIndex === SECTIONS.length - 1}
                    className="flex items-center gap-1 p-2 rounded-lg text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                  >
                    Next
                    <ChevronRight className="size-4" />
                  </button>
                </div>
              </div>

              <p className="text-xs font-medium text-green-600 uppercase tracking-wide mb-4">
                Step {activeSectionIndex + 1} of {SECTIONS.length} — {activeSection.name}
              </p>

              <div className="space-y-6">
                {activeSection.id === 'personal' && (
                  <PersonalinfoForm
                    data={resumeData.personal_info}
                    onChange={(data) => setResumeData((prev) => ({ ...prev, personal_info: data }))}
                    removeBackground={removeBackground}
                    setRemoveBackground={setRemoveBackground}
                  />
                )}
                {activeSection.id === 'summary' && (
                  <SummaryForm
                    data={resumeData.professional_summary}
                    onChange={(data) =>
                      setResumeData((prev) => ({ ...prev, professional_summary: data }))
                    }
                    onEnhance={handleEnhanceSummary}
                    enhancing={aiLoading.summary}
                  />
                )}
                {activeSection.id === 'experience' && (
                  <ExperienceForm
                    data={resumeData.experience}
                    onChange={(data) => setResumeData((prev) => ({ ...prev, experience: data }))}
                    onEnhance={handleEnhanceExperience}
                    enhancingMap={aiLoading}
                  />
                )}
                {activeSection.id === 'education' && (
                  <EducationForm
                    data={resumeData.education}
                    onChange={(data) => setResumeData((prev) => ({ ...prev, education: data }))}
                  />
                )}
                {activeSection.id === 'project' && (
                  <ProjectForm
                    data={resumeData.project}
                    onChange={(data) => setResumeData((prev) => ({ ...prev, project: data }))}
                  />
                )}
                {activeSection.id === 'skills' && (
                  <Skills
                    data={resumeData.skills}
                    onChange={(data) => setResumeData((prev) => ({ ...prev, skills: data }))}
                    onSuggestSkills={handleSuggestSkills}
                    suggesting={aiLoading.skills}
                  />
                )}
              </div>

              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="mt-6 w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700 disabled:opacity-60 shadow-md shadow-green-500/20 transition-all"
              >
                {saving ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : saved ? (
                  <Check className="size-4" />
                ) : null}
                {saving ? 'Saving…' : saved ? 'Saved!' : 'Save changes'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 max-lg:mt-6 print:col-span-12 print:w-full">
            <div className="relative w-full print:hidden mb-4">
              <div className="flex items-center justify-end gap-2 flex-wrap">
                {resumeData.public && (
                  <button
                    type="button"
                    onClick={handleShare}
                    className="flex items-center px-4 py-2 gap-2 text-xs font-medium bg-blue-50 text-blue-700 rounded-lg border border-blue-100 hover:bg-blue-100 transition-colors"
                  >
                    <Share2Icon className="size-4" />
                    Share
                  </button>
                )}
                <button
                  type="button"
                  onClick={changeResumeVisibility}
                  className="flex items-center px-4 py-2 gap-2 text-xs font-medium bg-purple-50 text-purple-700 rounded-lg border border-purple-100 hover:bg-purple-100 transition-colors"
                >
                  {resumeData.public ? <EyeIcon className="size-4" /> : <EyeOffIcon className="size-4" />}
                  {resumeData.public ? 'Public' : 'Private'}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex items-center gap-2 px-4 py-2 text-xs font-medium bg-green-50 text-green-700 rounded-lg border border-green-100 hover:bg-green-100 transition-colors"
                >
                  <DownloadIcon className="size-4" />
                  Download PDF
                </button>
              </div>
            </div>

            <div className="print:m-0 print:p-0 rounded-xl overflow-hidden shadow-sm border border-slate-200 print:border-0 print:shadow-none">
              <ResumePreview
                data={resumeData}
                template={resumeData.template}
                accentColor={resumeData.accent_color}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;
