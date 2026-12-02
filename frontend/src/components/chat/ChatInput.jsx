import React, { useState, useRef, useEffect } from 'react';
import { Send, CornerDownLeft, Sparkles } from 'lucide-react';
import { Button } from '../common/Button';

export const ChatInput = ({
  onSendMessage,
  disabled = false,
  isLoading = false,
  placeholder = 'Type your question (e.g., "Where is my order?" or "Return policy")...',
}) => {
  const [text, setText] = useState('');
  const textareaRef = useRef(null);

  // Auto-resize textarea according to contents
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [text]);

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (!text.trim() || disabled || isLoading) return;

    onSendMessage(text.trim());
    setText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="relative flex flex-col border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 shadow-xs focus-within:border-blue-600 dark:focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 dark:focus-within:ring-blue-950 transition-all"
    >
      <div className="flex items-center px-3.5 pt-2.5 pb-1.5">
        <textarea
          ref={textareaRef}
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled || isLoading}
          className="w-full resize-none border-0 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none max-h-32 leading-relaxed"
        />
        <div className="flex items-center gap-1.5 ml-2 self-end shrink-0">
          <Button
            type="submit"
            size="sm"
            variant="primary"
            disabled={!text.trim() || disabled}
            isLoading={isLoading}
            className="rounded-lg h-9 w-9 p-0 flex items-center justify-center"
            title="Send message"
          >
            {!isLoading && <Send className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between px-3.5 pb-2 pt-0.5 text-[11px] text-slate-400 dark:text-slate-500 border-t border-slate-100 dark:border-slate-800">
        <span className="flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-blue-500" />
          <span>NLP Powered • Press <kbd className="px-1 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded font-mono text-[10px]">Enter</kbd> to send</span>
        </span>
        <span><kbd className="px-1 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded font-mono text-[10px]">Shift+Enter</kbd> for new line</span>
      </div>
    </form>
  );
};
