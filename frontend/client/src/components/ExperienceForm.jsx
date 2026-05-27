import { Briefcase, Plus, Trash2 } from 'lucide-react';
import React from 'react';
import AIButton from './AIButton';

const ExperienceForm = ({ data, onChange, onEnhance, enhancingMap = {} }) => {
  const addExperience = () => {
    onChange([
      ...data,
      {
        company: '',
        position: '',
        start_date: '',
        end_date: '',
        description: '',
        is_current: false,
      },
    ]);
  };

  const removeExperience = (index) => {
    onChange(data.filter((_, i) => i !== index));
  };

  const updateExperience = (index, field, value) => {
    const updated = [...data];
    updated[index] = { ...updated[index], [field]: value };
    if (field === 'is_current' && value) {
      updated[index].end_date = 'Present';
    }
    onChange(updated);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Work experience</h3>
          <p className="text-sm text-gray-500">Add roles that showcase your impact</p>
        </div>
        <button
          type="button"
          onClick={addExperience}
          className="flex items-center gap-2 px-3 py-1.5 text-sm bg-green-50 text-green-700 rounded-lg hover:bg-green-100 border border-green-100 font-medium"
        >
          <Plus className="size-4" />
          Add
        </button>
      </div>

      {data.length === 0 ? (
        <div className="text-center py-10 text-gray-500 border border-dashed border-gray-200 rounded-xl">
          <Briefcase className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="font-medium">No experience added yet</p>
          <p className="text-sm mt-1">Click Add to include your first role</p>
        </div>
      ) : (
        <div className="space-y-4">
          {data.map((experience, index) => (
            <div key={experience._id || index} className="p-4 border border-gray-200 rounded-xl space-y-3 bg-gray-50/50">
              <div className="flex justify-between items-start">
                <h4 className="text-sm font-semibold text-gray-700">Role #{index + 1}</h4>
                <button
                  type="button"
                  onClick={() => removeExperience(index)}
                  className="text-red-500 hover:text-red-700 p-1"
                  aria-label="Remove"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                <input
                  value={experience.company || ''}
                  onChange={(e) => updateExperience(index, 'company', e.target.value)}
                  type="text"
                  placeholder="Company"
                  className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white"
                />
                <input
                  value={experience.position || ''}
                  onChange={(e) => updateExperience(index, 'position', e.target.value)}
                  type="text"
                  placeholder="Job title"
                  className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white"
                />
                <input
                  value={experience.start_date || experience.start_data || ''}
                  onChange={(e) => updateExperience(index, 'start_date', e.target.value)}
                  type="month"
                  className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white"
                />
                <input
                  value={experience.is_current ? 'Present' : experience.end_date || experience.end_data || ''}
                  onChange={(e) => updateExperience(index, 'end_date', e.target.value)}
                  type={experience.is_current ? 'text' : 'month'}
                  disabled={experience.is_current}
                  className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white disabled:bg-gray-100"
                />
              </div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={experience.is_current || false}
                  onChange={(e) => updateExperience(index, 'is_current', e.target.checked)}
                  className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                />
                <span className="text-sm text-gray-700">I currently work here</span>
              </label>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">Description</label>
                  {onEnhance && (
                    <AIButton
                      size="xs"
                      onClick={() => onEnhance(index)}
                      loading={enhancingMap[`exp-${index}`]}
                      label="AI Enhance"
                    />
                  )}
                </div>
                <textarea
                  value={experience.description || ''}
                  onChange={(e) => updateExperience(index, 'description', e.target.value)}
                  rows={4}
                  className="w-full text-sm px-3 py-2 border border-gray-200 rounded-lg resize-none bg-white"
                  placeholder="Describe responsibilities and measurable achievements…"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ExperienceForm;
