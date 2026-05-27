import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeftIcon } from 'lucide-react';
import ResumePreview from '../components/ResumePreview';
import Loader from '../components/Loader';
import * as resumeApi from '../services/resumeService';

const Preview = () => {
  const { resumeId } = useParams();
  const [isLoading, setIsLoading] = useState(true);
  const [resumeData, setResumeData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadResume = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await resumeApi.getPublicResume(resumeId);
        setResumeData(data);
        document.title = `${data.title} | Resume`;
      } catch (err) {
        setError(err.message || 'Resume not found');
        setResumeData(null);
      } finally {
        setIsLoading(false);
      }
    };
    loadResume();
  }, [resumeId]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <Loader />
      </div>
    );
  }

  if (resumeData) {
    return (
      <div className="bg-slate-100 min-h-screen">
        <div className="max-w-3xl mx-auto py-10 px-4">
          <ResumePreview
            data={resumeData}
            template={resumeData.template}
            accentColor={resumeData.accent_color}
            className="py-4 bg-white shadow-sm rounded-lg"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 px-4">
      <p className="text-center text-4xl sm:text-5xl text-slate-300 font-semibold">Resume not found</p>
      <p className="text-slate-500 mt-2 text-sm text-center max-w-md">
        {error || 'This resume may be private or the link is invalid.'}
      </p>
      <Link
        to="/"
        className="mt-8 bg-green-500 hover:bg-green-600 text-white rounded-full px-6 h-10 flex items-center gap-2 transition-colors font-medium"
      >
        <ArrowLeftIcon className="size-4" />
        Go to homepage
      </Link>
    </div>
  );
};

export default Preview;
