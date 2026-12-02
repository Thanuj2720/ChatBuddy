import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  MessageSquare,
  HelpCircle,
  LayoutDashboard,
  Database,
  Sliders,
  Headphones,
  Users,
  Settings,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../common/Badge';

export const Sidebar = ({ isOpen, onClose }) => {
  const { user, isAgent, isAdmin } = useAuth();

  const navItemClass = ({ isActive }) =>
    `flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-semibold shadow-2xs'
        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
    }`;

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar navigation */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between transition-all duration-200 ease-in-out md:translate-x-0 ${
          isOpen ? 'translate-x-0 shadow-xl md:shadow-none' : '-translate-x-full'
        }`}
      >
        <div className="p-4 space-y-6 overflow-y-auto">
          {/* Main User Navigation */}
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-3.5 block mb-2">
              Customer Support
            </span>
            <div className="space-y-1">
              <NavLink to="/chat" onClick={onClose} className={navItemClass}>
                <div className="flex items-center gap-3">
                  <MessageSquare className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                  <span>Live Assistant</span>
                </div>
                <Badge size="sm" variant="blue">AI</Badge>
              </NavLink>

              <NavLink to="/faqs" onClick={onClose} className={navItemClass}>
                <div className="flex items-center gap-3">
                  <HelpCircle className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                  <span>Frequently Asked Questions</span>
                </div>
              </NavLink>
            </div>
          </div>

          {/* Admin & Agent Section */}
          {isAgent && (
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-3.5 block mb-2">
                Operations & NLP
              </span>
              <div className="space-y-1">
                <NavLink to="/admin" end onClick={onClose} className={navItemClass}>
                  <div className="flex items-center gap-3">
                    <LayoutDashboard className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                    <span>Analytics</span>
                  </div>
                </NavLink>

                <NavLink to="/admin/escalations" onClick={onClose} className={navItemClass}>
                  <div className="flex items-center gap-3">
                    <Headphones className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                    <span>Escalations Queue</span>
                  </div>
                </NavLink>

                <NavLink to="/admin/faqs" onClick={onClose} className={navItemClass}>
                  <div className="flex items-center gap-3">
                    <Database className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                    <span>Manage FAQs</span>
                  </div>
                </NavLink>

                <NavLink to="/admin/knowledge" onClick={onClose} className={navItemClass}>
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span>RAG Knowledge Docs</span>
                  </div>
                </NavLink>

                {isAdmin && (
                  <NavLink to="/admin/intents" onClick={onClose} className={navItemClass}>
                    <div className="flex items-center gap-3">
                      <Sliders className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                      <span>NLP Intents & Model</span>
                    </div>
                    <Sparkles className="w-3 h-3 text-amber-500" />
                  </NavLink>
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Card at bottom */}
        {user && (
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-sm shadow-xs shrink-0">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">{user.name}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};
