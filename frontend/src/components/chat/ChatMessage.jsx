import React, { useState } from 'react';
import { Bot, User as UserIcon, ShieldAlert, ChevronDown, ChevronUp, Sparkles, Headphones } from 'lucide-react';
import { Badge } from '../common/Badge';

export const ChatMessage = ({
  message,
  onSelectSuggestion,
  onOpenEscalation,
}) => {
  const [showDetails, setShowDetails] = useState(false);
  const isUser = message.sender === 'user';
  const isAgent = message.sender === 'agent';
  const isBot = !isUser && !isAgent;

  // Format timestamp cleanly
  const formattedTime = new Date(message.created_at || Date.now()).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (isUser) {
    return (
      <div className="flex justify-end mb-4 animate-in fade-in slide-in-from-bottom-1 duration-150">
        <div className="flex items-end gap-2 max-w-[85%] md:max-w-[70%]">
          <div className="flex flex-col items-end">
            <div className="bg-blue-600 text-white px-4 py-2.5 rounded-2xl rounded-br-xs shadow-xs text-sm leading-relaxed whitespace-pre-wrap break-words">
              {message.message}
            </div>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 font-medium pr-1">
              {formattedTime}
            </span>
          </div>
          <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0 mb-4 border border-blue-200 dark:border-blue-800">
            <UserIcon className="w-4 h-4" />
          </div>
        </div>
      </div>
    );
  }

  // Bot or Agent message
  const confidence = message.confidence;
  const isFallback = message.is_fallback;
  const intent = message.intent;

  let badgeVariant = 'green';
  if (isFallback || (confidence && confidence < 0.65)) {
    badgeVariant = 'amber';
  } else if (confidence && confidence < 0.8) {
    badgeVariant = 'blue';
  }

  return (
    <div className="flex justify-start mb-4 animate-in fade-in slide-in-from-bottom-1 duration-150">
      <div className="flex items-start gap-2.5 max-w-[90%] md:max-w-[78%]">
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 border ${
            isAgent
              ? 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800'
              : 'bg-slate-900 dark:bg-slate-800 text-white border-slate-700'
          }`}
        >
          {isAgent ? <Headphones className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
        </div>

        <div className="flex flex-col items-start w-full">
          {/* Header info */}
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              {isAgent ? 'Support Specialist' : 'ChatBuddy AI'}
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
              {formattedTime}
            </span>
            {isBot && intent && (
              <Badge variant={badgeVariant} size="sm">
                {isFallback ? 'Fallback Match' : `${intent.replace(/_/g, ' ')}`}
                {confidence ? ` • ${Math.round(confidence * 100)}%` : ''}
              </Badge>
            )}
          </div>

          {/* Message bubble */}
          <div
            className={`px-4 py-3 rounded-2xl rounded-tl-xs text-sm leading-relaxed border shadow-xs w-full whitespace-pre-wrap break-words transition-colors ${
              isFallback
                ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-slate-800 dark:text-slate-100'
                : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 text-slate-800 dark:text-slate-100'
            }`}
          >
            {message.message}

            {/* RAG Cited Sources */}
            {isBot && message.sources && message.sources.length > 0 && (
              <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Sources:
                </span>
                {message.sources.map((src, idx) => (
                  <Badge key={idx} size="sm" variant="blue">
                    {src}
                  </Badge>
                ))}
              </div>
            )}

            {/* Fallback support prompt */}
            {isFallback && onOpenEscalation && (
              <div className="mt-3 pt-2.5 border-t border-amber-200/60 dark:border-amber-800/60 flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 text-xs text-amber-800 dark:text-amber-400 font-medium">
                  <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>Need an immediate resolution?</span>
                </div>
                <button
                  type="button"
                  onClick={onOpenEscalation}
                  className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 underline underline-offset-2 flex items-center gap-1 cursor-pointer"
                >
                  <Headphones className="w-3.5 h-3.5" />
                  Escalate to Human
                </button>
              </div>
            )}
          </div>

          {/* NLP Confidence details toggle */}
          {isBot && confidence !== undefined && confidence !== null && (
            <div className="mt-1 pl-1">
              <button
                type="button"
                onClick={() => setShowDetails(!showDetails)}
                className="text-[11px] text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 flex items-center gap-1 transition-colors"
              >
                <Sparkles className="w-3 h-3 text-blue-500" />
                <span>NLP classification diagnostics</span>
                {showDetails ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>

              {showDetails && (
                <div className="mt-1.5 p-2.5 bg-slate-100 dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 max-w-md animate-in fade-in duration-100">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="font-semibold text-slate-700 dark:text-slate-200">Algorithm:</span> TF-IDF + Cosine
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700 dark:text-slate-200">Intent:</span> {intent}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700 dark:text-slate-200">Similarity Score:</span> {confidence.toFixed(4)}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700 dark:text-slate-200">Status:</span> {isFallback ? 'Below 0.65 (Fallback)' : 'Confident Match'}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
