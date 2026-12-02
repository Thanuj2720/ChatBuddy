import React, { useState, useEffect } from 'react';
import {
  Headphones,
  Search,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
  RefreshCw,
  FileText
} from 'lucide-react';
import { adminApi } from '../services/adminApi';
import { chatApi } from '../services/chatApi';
import { useToast } from '../context/ToastContext';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';

export const AdminEscalationsPage = () => {
  const [escalations, setEscalations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketModalOpen, setTicketModalOpen] = useState(false);

  // Conversation history modal
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [conversationDetail, setConversationDetail] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Edit ticket state
  const [newStatus, setNewStatus] = useState('pending');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { showToast } = useToast();

  const fetchEscalations = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getEscalations(statusFilter || null);
      setEscalations(data);
    } catch (err) {
      showToast('Failed to load escalations.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEscalations();
  }, [statusFilter]);

  const handleOpenTicket = (ticket) => {
    setSelectedTicket(ticket);
    setNewStatus(ticket.status);
    setNotes(ticket.notes || '');
    setTicketModalOpen(true);
  };

  const handleUpdateTicket = async (e) => {
    e.preventDefault();
    if (!selectedTicket) return;

    setSubmitting(true);
    try {
      const updated = await adminApi.updateEscalation(selectedTicket.id, newStatus, notes);
      setEscalations((prev) => prev.map((t) => (t.id === selectedTicket.id ? updated : t)));
      showToast('Escalation ticket updated.', 'success');
      setTicketModalOpen(false);
    } catch (err) {
      showToast('Failed to update ticket.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewTranscript = async (conversationId) => {
    setLoadingHistory(true);
    setHistoryModalOpen(true);
    try {
      const detail = await chatApi.getConversation(conversationId);
      setConversationDetail(detail);
    } catch (err) {
      showToast('Failed to load conversation transcript.', 'error');
    } finally {
      setLoadingHistory(false);
    }
  };

  return (
    <div className="flex-1 bg-[#F8FAFC] dark:bg-[#0B0F19] p-4 sm:p-6 lg:p-8 space-y-6 transition-colors">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Human Support Escalations Queue
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Tickets transferred from the AI chatbot requiring human agent intervention
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={fetchEscalations} leftIcon={RefreshCw}>
          Refresh Queue
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {[
          { label: 'All Tickets', val: '' },
          { label: 'Pending', val: 'pending' },
          { label: 'In Progress', val: 'in_progress' },
          { label: 'Resolved', val: 'resolved' },
        ].map((tab) => (
          <button
            key={tab.val}
            onClick={() => setStatusFilter(tab.val)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              statusFilter === tab.val
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Escalation Tickets List */}
      <Card noPadding className="border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400 dark:text-slate-500">Loading escalations queue...</div>
        ) : escalations.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400 dark:text-slate-500">
            No escalation tickets found in this view.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {escalations.map((ticket) => {
              const createdDate = new Date(ticket.created_at).toLocaleString([], {
                dateStyle: 'medium',
                timeStyle: 'short',
              });

              return (
                <div
                  key={ticket.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                        #TICK-{ticket.id}
                      </span>
                      <Badge
                        size="sm"
                        variant={
                          ticket.status === 'resolved'
                            ? 'green'
                            : ticket.status === 'in_progress'
                            ? 'blue'
                            : 'amber'
                        }
                      >
                        {ticket.status.replace('_', ' ')}
                      </Badge>
                      <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">• {createdDate}</span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{ticket.reason}</h3>

                    {ticket.notes && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl">
                        <strong className="text-slate-700 dark:text-slate-300">Internal Note:</strong> {ticket.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewTranscript(ticket.conversation_id)}
                      leftIcon={FileText}
                    >
                      Transcript
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleOpenTicket(ticket)}
                    >
                      Manage Ticket
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Ticket Status & Notes Management Modal */}
      <Modal
        isOpen={ticketModalOpen}
        onClose={() => setTicketModalOpen(false)}
        title={`Manage Ticket #TICK-${selectedTicket?.id}`}
        description="Update support ticket status and resolution notes."
      >
        <form onSubmit={handleUpdateTicket} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Ticket Status
            </label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="w-full text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-950 focus:border-blue-600"
            >
              <option value="pending" className="dark:bg-slate-800">Pending</option>
              <option value="in_progress" className="dark:bg-slate-800">In Progress</option>
              <option value="resolved" className="dark:bg-slate-800">Resolved</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Resolution / Agent Notes
            </label>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Verified customer order, replacement package dispatched via FedEx..."
              className="w-full text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-950 focus:border-blue-600 resize-none leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button variant="ghost" size="sm" onClick={() => setTicketModalOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={submitting}>
              Save Ticket
            </Button>
          </div>
        </form>
      </Modal>

      {/* Full Conversation History Transcript Modal */}
      <Modal
        isOpen={historyModalOpen}
        onClose={() => setHistoryModalOpen(false)}
        title={conversationDetail?.title || 'Conversation Transcript'}
        description="Complete customer conversation log preceding escalation."
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
          {loadingHistory ? (
            <div className="p-8 text-center text-xs text-slate-400 dark:text-slate-500">Loading conversation log...</div>
          ) : !conversationDetail || conversationDetail.messages.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 dark:text-slate-500">No messages in transcript.</div>
          ) : (
            conversationDetail.messages.map((m) => {
              const isUser = m.sender === 'user';
              return (
                <div
                  key={m.id}
                  className={`p-3 rounded-xl border text-xs leading-relaxed ${
                    isUser
                      ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-300 ml-6'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 mr-6'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1 font-semibold text-[11px]">
                    <span>{isUser ? 'Customer' : m.sender === 'agent' ? 'Support Specialist' : 'ChatBuddy AI'}</span>
                    {m.confidence !== null && m.confidence !== undefined && (
                      <Badge size="sm" variant={m.is_fallback ? 'amber' : 'green'}>
                        {m.intent} • {Math.round(m.confidence * 100)}%
                      </Badge>
                    )}
                  </div>
                  <div>{m.message}</div>
                </div>
              );
            })
          )}
        </div>
      </Modal>
    </div>
  );
};
