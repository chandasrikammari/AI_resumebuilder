import React, { useCallback, useEffect, useState } from 'react';
import {
  FilePenLineIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
  UploadCloud,
  UploadCloudIcon,
  XIcon,
  Loader2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';
import * as resumeApi from '../services/resumeService';

const COLORS = ['#9333ea', '#d97706', '#dc2626', '#0284c7', '#16a34a'];

const Dashboard = () => {
  const { displayName } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [allResumes, setAllResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [showCreateResume, setShowCreateResume] = useState(false);
  const [showUploadResume, setShowUploadResume] = useState(false);
  const [title, setTitle] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [editResumeId, setEditResumeId] = useState('');

  const loadAllResumes = useCallback(async () => {
    setLoading(true);
    try {
      const data = await resumeApi.listResumes();
      setAllResumes(Array.isArray(data) ? data : []);
    } catch (err) {
      toast(err.message || 'Failed to load resumes', 'error');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadAllResumes();
  }, [loadAllResumes]);

  const createResume = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const created = await resumeApi.createResume({ title });
      toast('Resume created', 'success');
      setShowCreateResume(false);
      setTitle('');
      navigate(`/app/builder/${created._id}`);
    } catch (err) {
      toast(err.message || 'Could not create resume', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const uploadResume = async (event) => {
    event.preventDefault();
    if (!resumeFile) {
      toast('Please select a PDF file', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const created = await resumeApi.uploadResumePdf({ title, file: resumeFile });
      toast('Resume uploaded and parsed with AI', 'success');
      setShowUploadResume(false);
      setTitle('');
      setResumeFile(null);
      navigate(`/app/builder/${created._id}`);
    } catch (err) {
      toast(err.message || 'Upload failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const editTitle = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await resumeApi.updateResume(editResumeId, { title });
      toast('Title updated', 'success');
      setEditResumeId('');
      setTitle('');
      loadAllResumes();
    } catch (err) {
      toast(err.message || 'Update failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const deleteResume = async (resumeId) => {
    if (!window.confirm('Are you sure you want to delete this resume?')) return;
    try {
      await resumeApi.deleteResume(resumeId);
      setAllResumes((prev) => prev.filter((r) => r._id !== resumeId));
      toast('Resume deleted', 'info');
    } catch (err) {
      toast(err.message || 'Delete failed', 'error');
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
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-800">
            Welcome back, {displayName}
          </h1>
          <p className="text-slate-500 mt-1 text-sm">
            Create a new resume or continue editing an existing one
          </p>
        </div>

        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => setShowCreateResume(true)}
            className="w-full bg-white sm:max-w-40 h-48 flex flex-col items-center justify-center rounded-xl gap-2 text-slate-600 border border-dashed border-slate-300 group hover:border-indigo-400 hover:shadow-lg transition-all cursor-pointer"
          >
            <PlusIcon className="size-11 p-2.5 bg-gradient-to-br from-indigo-400 to-indigo-600 text-white rounded-full" />
            <p className="text-sm font-medium group-hover:text-indigo-600">Create Resume</p>
          </button>

          <button
            type="button"
            onClick={() => setShowUploadResume(true)}
            className="w-full bg-white sm:max-w-40 h-48 flex flex-col items-center justify-center rounded-xl gap-2 text-slate-600 border border-dashed border-slate-300 group hover:border-purple-400 hover:shadow-lg transition-all cursor-pointer"
          >
            <UploadCloudIcon className="size-11 p-2.5 bg-gradient-to-br from-purple-400 to-purple-600 text-white rounded-full" />
            <p className="text-sm font-medium group-hover:text-purple-600">Upload PDF</p>
          </button>
        </div>

        <hr className="border-slate-200 my-8" />

        {allResumes.length === 0 ? (
          <div className="text-center py-16 text-slate-500">
            <FilePenLineIcon className="size-12 mx-auto mb-3 text-slate-300" />
            <p className="font-medium">No resumes yet</p>
            <p className="text-sm mt-1">Create your first resume to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-4">
            {allResumes.map((resume, index) => {
              const baseColor = COLORS[index % COLORS.length];
              return (
                <button
                  key={resume._id}
                  type="button"
                  onClick={() => navigate(`/app/builder/${resume._id}`)}
                  className="relative w-full sm:max-w-40 h-48 flex flex-col items-center justify-center rounded-xl gap-2 border group hover:shadow-lg transition-all cursor-pointer"
                  style={{
                    background: `linear-gradient(135deg, ${baseColor}10, ${baseColor}35)`,
                    borderColor: `${baseColor}50`,
                  }}
                >
                  <FilePenLineIcon
                    className="size-7 group-hover:scale-105 transition-transform"
                    style={{ color: baseColor }}
                  />
                  <p
                    className="text-sm font-medium px-2 text-center line-clamp-2"
                    style={{ color: baseColor }}
                  >
                    {resume.title}
                  </p>
                  <p className="absolute bottom-2 text-[11px] text-slate-400 px-2 text-center">
                    Updated {new Date(resume.updatedAt).toLocaleDateString()}
                  </p>
                  <div
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                    className="absolute top-1.5 right-1.5 hidden group-hover:flex items-center gap-0.5"
                  >
                    <TrashIcon
                      onClick={() => deleteResume(resume._id)}
                      className="size-8 p-1.5 hover:bg-white/70 rounded-lg text-slate-600 cursor-pointer"
                    />
                    <PencilIcon
                      onClick={() => {
                        setEditResumeId(resume._id);
                        setTitle(resume.title);
                      }}
                      className="size-8 p-1.5 hover:bg-white/70 rounded-lg text-slate-600 cursor-pointer"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {showCreateResume && (
          <Modal onClose={() => { setShowCreateResume(false); setTitle(''); }}>
            <form onSubmit={createResume}>
              <h2 className="text-xl font-bold mb-1 text-slate-800">Create a resume</h2>
              <p className="text-sm text-slate-500 mb-4">Give your resume a memorable title</p>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                type="text"
                placeholder="e.g. Software Engineer 2025"
                className="w-full px-4 py-2.5 mb-4 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500/30 focus:border-green-500 outline-none"
                required
              />
              <SubmitButton loading={submitting} label="Create resume" />
            </form>
          </Modal>
        )}

        {showUploadResume && (
          <Modal onClose={() => { setShowUploadResume(false); setTitle(''); setResumeFile(null); }}>
            <form onSubmit={uploadResume}>
              <h2 className="text-xl font-bold mb-1 text-slate-800">Upload resume</h2>
              <p className="text-sm text-slate-500 mb-4">AI will extract content from your PDF</p>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                type="text"
                placeholder="Resume title"
                className="w-full px-4 py-2.5 mb-4 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500/30 focus:border-green-500 outline-none"
                required
              />
              <label htmlFor="resume-input" className="block cursor-pointer">
                <div className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-slate-300 rounded-xl p-8 my-2 hover:border-green-500 hover:bg-green-50/50 transition-colors text-slate-500">
                  {resumeFile ? (
                    <p className="text-green-700 font-medium text-sm">{resumeFile.name}</p>
                  ) : (
                    <>
                      <UploadCloud className="size-10 stroke-1" />
                      <p className="text-sm">Click to upload PDF (max 10MB)</p>
                    </>
                  )}
                </div>
                <input
                  type="file"
                  id="resume-input"
                  accept=".pdf"
                  hidden
                  onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                />
              </label>
              <SubmitButton loading={submitting} label="Upload & parse" className="mt-4" />
            </form>
          </Modal>
        )}

        {editResumeId && (
          <Modal onClose={() => { setEditResumeId(''); setTitle(''); }}>
            <form onSubmit={editTitle}>
              <h2 className="text-xl font-bold mb-4 text-slate-800">Rename resume</h2>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                type="text"
                placeholder="Enter resume title"
                className="w-full px-4 py-2.5 mb-4 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500/30 focus:border-green-500 outline-none"
                required
              />
              <SubmitButton loading={submitting} label="Save title" />
            </form>
          </Modal>
        )}
      </div>
    </div>
  );
};

function Modal({ children, onClose }) {
  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
          aria-label="Close"
        >
          <XIcon className="size-5" />
        </button>
        {children}
      </div>
    </div>
  );
}

function SubmitButton({ loading, label, className = '' }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className={`w-full py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg font-medium hover:from-green-600 hover:to-emerald-700 disabled:opacity-60 flex items-center justify-center gap-2 ${className}`}
    >
      {loading && <Loader2 className="size-4 animate-spin" />}
      {label}
    </button>
  );
}

export default Dashboard;
