import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Headphones, AlertCircle } from 'lucide-react';

export const EscalationModal = ({
  isOpen,
  onClose,
  conversationId,
  onConfirm,
  isLoading = false,
}) => {
  const [reason, setReason] = useState('Order / Delivery Issue');
  const [customReason, setCustomReason] = useState('');
  const [notes, setNotes] = useState('');

  const reasons = [
    'Order / Delivery Issue',
    'Return or Refund Assistance',
    'Damaged or Defective Item',
    'Account & Billing Question',
    'Chatbot could not understand my issue',
    'Other / Custom Reason',
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalReason = reason === 'Other / Custom Reason' ? customReason.trim() : reason;
    if (!finalReason) return;
    onConfirm(conversationId, finalReason, notes.trim());
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Connect with Human Support"
      description="Transfer your current conversation to a live customer service specialist."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-lg flex items-start gap-2.5 text-xs text-blue-900 dark:text-blue-300 leading-relaxed">
          <Headphones className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
          <span>
            Our support team will receive the full history of this chat session. You won't have to repeat yourself.
          </span>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
            What do you need assistance with?
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-950 focus:border-blue-600"
          >
            {reasons.map((r) => (
              <option key={r} value={r} className="dark:bg-slate-800">
                {r}
              </option>
            ))}
          </select>
        </div>

        {reason === 'Other / Custom Reason' && (
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
              Specify Reason <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={customReason}
              onChange={(e) => setCustomReason(e.target.value)}
              placeholder="Brief summary of your inquiry..."
              className="w-full text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-950 focus:border-blue-600"
            />
          </div>
        )}

        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
            Additional Details or Order Numbers (Optional)
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Order #10492, package showed delivered but wasn't found."
            className="w-full text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-950 focus:border-blue-600 resize-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isLoading}
            leftIcon={Headphones}
          >
            Submit Escalation
          </Button>
        </div>
      </form>
    </Modal>
  );
};
