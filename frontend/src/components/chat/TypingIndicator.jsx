import React from 'react';
import { Bot } from 'lucide-react';

export const TypingIndicator = () => {
  return (
    <div className="flex items-start gap-2.5 mb-4 animate-in fade-in duration-200">
      <div className="w-8 h-8 rounded-full bg-slate-900 dark:bg-slate-800 text-white flex items-center justify-center shrink-0 border border-slate-700">
        <Bot className="w-4 h-4" />
      </div>
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-2xl rounded-tl-xs shadow-xs flex items-center gap-1.5 h-10 transition-colors">
        <span className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-typing-dot-1" />
        <span className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-typing-dot-2" />
        <span className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-typing-dot-3" />
      </div>
    </div>
  );
};
