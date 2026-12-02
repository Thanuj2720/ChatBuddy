import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Database,
  RefreshCw,
  FolderPlus
} from 'lucide-react';
import { faqApi } from '../services/faqApi';
import { useToast } from '../context/ToastContext';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';

export const AdminFaqsPage = () => {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState(null);

  // Form states
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [category, setCategory] = useState('General');
  const [submitting, setSubmitting] = useState(false);

  const { showToast } = useToast();

  const fetchFaqs = async () => {
    setLoading(true);
    try {
      const data = await faqApi.getFaqs();
      setFaqs(data);
    } catch (err) {
      showToast('Failed to load FAQs.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaqs();
  }, []);

  const handleOpenCreate = () => {
    setEditingFaq(null);
    setQuestion('');
    setAnswer('');
    setCategory('General');
    setModalOpen(true);
  };

  const handleOpenEdit = (faq) => {
    setEditingFaq(faq);
    setQuestion(faq.question);
    setAnswer(faq.answer);
    setCategory(faq.category);
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this FAQ?')) return;
    try {
      await faqApi.deleteFaq(id);
      showToast('FAQ deleted successfully.', 'success');
      setFaqs((prev) => prev.filter((f) => f.id !== id));
    } catch (err) {
      showToast('Failed to delete FAQ.', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!question || !answer) return;

    setSubmitting(true);
    try {
      if (editingFaq) {
        const updated = await faqApi.updateFaq(editingFaq.id, { question, answer, category });
        setFaqs((prev) => prev.map((f) => (f.id === editingFaq.id ? updated : f)));
        showToast('FAQ updated.', 'success');
      } else {
        const created = await faqApi.createFaq({ question, answer, category });
        setFaqs((prev) => [created, ...prev]);
        showToast('FAQ created.', 'success');
      }
      setModalOpen(false);
    } catch (err) {
      showToast('Operation failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = faqs.filter(
    (f) =>
      f.question.toLowerCase().includes(search.toLowerCase()) ||
      f.answer.toLowerCase().includes(search.toLowerCase()) ||
      f.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 bg-[#F8FAFC] dark:bg-[#0B0F19] p-4 sm:p-6 lg:p-8 space-y-6 transition-colors">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Frequently Asked Questions Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Author and maintain verified answers for customer support
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchFaqs} leftIcon={RefreshCw}>
            Refresh
          </Button>
          <Button variant="primary" size="sm" onClick={handleOpenCreate} leftIcon={Plus}>
            New FAQ
          </Button>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter FAQs by question, category, or answer..."
            className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-950 focus:border-blue-600 transition-colors"
          />
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          Showing {filtered.length} of {faqs.length} articles
        </span>
      </div>

      {/* FAQs Table / List */}
      <Card noPadding className="border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400 dark:text-slate-500">Loading FAQs...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400 dark:text-slate-500">No FAQs match your search.</div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((faq) => (
              <div
                key={faq.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge size="sm" variant="gray">
                      {faq.category}
                    </Badge>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{faq.question}</h3>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl line-clamp-2">
                    {faq.answer}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleOpenEdit(faq)}
                    leftIcon={Edit2}
                    className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(faq.id)}
                    leftIcon={Trash2}
                    className="text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400"
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingFaq ? 'Edit FAQ Article' : 'Create New FAQ'}
        description="Verified answers will appear instantly in the frequently asked questions."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-950 focus:border-blue-600"
            >
              <option value="General" className="dark:bg-slate-800">General</option>
              <option value="Orders" className="dark:bg-slate-800">Orders</option>
              <option value="Shipping" className="dark:bg-slate-800">Shipping</option>
              <option value="Returns & Refunds" className="dark:bg-slate-800">Returns & Refunds</option>
              <option value="Payments" className="dark:bg-slate-800">Payments</option>
              <option value="Account" className="dark:bg-slate-800">Account</option>
            </select>
          </div>

          <Input
            label="Question"
            required
            placeholder="e.g. Can I change my delivery address?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Answer <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={4}
              required
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Provide a concise, helpful answer..."
              className="w-full text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-950 focus:border-blue-600 resize-none leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button variant="ghost" size="sm" onClick={() => setModalOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={submitting}>
              {editingFaq ? 'Save Changes' : 'Publish FAQ'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
