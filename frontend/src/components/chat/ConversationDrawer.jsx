import React, { useState } from 'react';
import { Plus, Search, MessageSquare, Trash2, Calendar, ShieldCheck } from 'lucide-react';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';

export const ConversationDrawer = ({
  conversations = [],
  activeId = null,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
  isLoading = false,
}) => {
  const [search, setSearch] = useState('');

  const filtered = conversations.filter((c) =>
    (c.title || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.last_message || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-[#0F172A] border-r border-slate-200 dark:border-slate-800 w-full sm:w-80 shrink-0 select-none transition-colors">
      {/* Top Header */}
      <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">Support Chats</h2>
          </div>
          <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">{conversations.length} total</span>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={onNewConversation}
          leftIcon={Plus}
          className="w-full justify-center"
        >
          New Conversation
        </Button>

        {/* Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations..."
            className="w-full text-xs pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-colors"
          />
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {isLoading ? (
          <div className="p-4 text-center text-xs text-slate-400 dark:text-slate-500">Loading chats...</div>
        ) : filtered.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400 dark:text-slate-500">
            {search ? 'No matching conversations' : 'No previous conversations yet.'}
          </div>
        ) : (
          filtered.map((conv) => {
            const isActive = activeId === conv.id;
            const updatedDate = new Date(conv.updated_at || conv.created_at).toLocaleDateString([], {
              month: 'short',
              day: 'numeric',
            });

            return (
              <div
                key={conv.id}
                onClick={() => onSelectConversation(conv.id)}
                className={`group relative flex flex-col p-2.5 rounded-lg text-left transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-300 shadow-2xs'
                    : 'bg-white dark:bg-slate-900 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 border-slate-200/70 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <h4 className="text-xs font-semibold truncate max-w-[170px]" title={conv.title}>
                    {conv.title || 'Untitled Session'}
                  </h4>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 shrink-0">{updatedDate}</span>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mb-1.5 max-w-[210px]">
                  {conv.last_message || 'Start chatting...'}
                </p>

                <div className="flex items-center justify-between pt-1 border-t border-slate-100/80 dark:border-slate-800/80">
                  <Badge
                    size="sm"
                    variant={
                      conv.status === 'escalated'
                        ? 'purple'
                        : conv.status === 'resolved'
                        ? 'green'
                        : 'gray'
                    }
                  >
                    {conv.status}
                  </Badge>

                  {/* Delete Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm('Delete this conversation?')) {
                        onDeleteConversation(conv.id);
                      }
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400 rounded transition-opacity cursor-pointer"
                    title="Delete conversation"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
