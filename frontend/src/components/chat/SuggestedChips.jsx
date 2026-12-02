import React from 'react';
import { HelpCircle } from 'lucide-react';

export const SuggestedChips = ({ suggestions = [], onSelect }) => {
  if (!suggestions || suggestions.length === 0) return null;

  return (
    <div className="flex flex-col gap-1.5 mb-4 animate-in fade-in duration-200">
      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
        <HelpCircle className="w-3 h-3 text-blue-500" />
        Suggested Questions
      </span>
      <div className="flex flex-wrap gap-2">
        {suggestions.map((suggestion, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onSelect(suggestion)}
            className="px-3 py-1.5 text-xs font-medium bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-300 border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 rounded-full shadow-2xs transition-all cursor-pointer select-none text-left"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
};
