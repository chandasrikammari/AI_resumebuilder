import React from 'react';
import AIButton from './AIButton';

const SummaryForm = ({ data, onChange, onEnhance, enhancing = false }) => (
  <div className="space-y-4">
    <div className="flex items-center justify-between gap-3">
      <div>
        <h3 className="text-lg font-semibold text-gray-900">Professional summary</h3>
        <p className="text-sm text-gray-500">A concise overview of your career highlights</p>
      </div>
      {onEnhance && (
        <AIButton onClick={onEnhance} loading={enhancing} label="AI Enhance" />
      )}
    </div>
    <textarea
      value={data || ''}
      onChange={(e) => onChange(e.target.value)}
      rows={7}
      className="w-full p-4 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500/20 focus:border-violet-400 outline-none resize-none"
      placeholder="Write a compelling professional summary that highlights your key strengths and career objectives…"
    />
    <p className="text-xs text-gray-400 text-center">
      Tip: Keep it to 3–4 sentences. Use AI Enhance to polish your draft.
    </p>
  </div>
);

export default SummaryForm;
