import { Plus, Sparkles, X } from 'lucide-react';
import React, { useState } from 'react';
import AIButton from './AIButton';

const Skills = ({ data, onChange, onSuggestSkills, suggesting = false }) => {
  const [newSkill, setNewSkill] = useState('');

  const addSkill = () => {
    const trimmed = newSkill.trim();
    if (trimmed && !data.includes(trimmed)) {
      onChange([...data, trimmed]);
      setNewSkill('');
    }
  };

  const removeSkill = (indexToRemove) => {
    onChange(data.filter((_, index) => index !== indexToRemove));
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSkill();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Skills</h3>
          <p className="text-sm text-gray-500">Technical and soft skills relevant to your target role</p>
        </div>
        {onSuggestSkills && (
          <AIButton onClick={onSuggestSkills} loading={suggesting} label="AI Suggest" />
        )}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          placeholder="e.g. React, Python, Leadership"
          className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none"
          onChange={(e) => setNewSkill(e.target.value)}
          value={newSkill}
          onKeyDown={handleKeyPress}
        />
        <button
          type="button"
          onClick={addSkill}
          disabled={!newSkill.trim()}
          className="flex items-center gap-2 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium"
        >
          <Plus className="size-4" />
          Add
        </button>
      </div>

      {data.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {data.map((skill, index) => (
            <span
              key={`${skill}-${index}`}
              className="flex items-center gap-1 px-3 py-1 bg-blue-50 text-blue-800 rounded-full text-sm border border-blue-100"
            >
              {skill}
              <button
                type="button"
                onClick={() => removeSkill(index)}
                className="ml-0.5 hover:bg-blue-100 rounded-full p-0.5"
                aria-label={`Remove ${skill}`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500 border border-dashed border-gray-200 rounded-xl">
          <Sparkles className="w-10 h-10 mx-auto mb-2 text-gray-300" />
          <p className="text-sm">No skills yet — add manually or use AI Suggest</p>
        </div>
      )}

      <div className="bg-slate-50 border border-slate-100 p-3 rounded-lg">
        <p className="text-sm text-slate-600">
          <strong>Tip:</strong> Aim for 8–12 skills. Mix technical tools with soft skills like communication and leadership.
        </p>
      </div>
    </div>
  );
};

export default Skills;
