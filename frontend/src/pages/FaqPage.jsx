import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Sparkles,
  ArrowRight,
  BookOpen
} from 'lucide-react';
import { faqApi } from '../services/faqApi';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';

export const FaqPage = () => {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [openIds, setOpenIds] = useState(new Set());

  const categories = [
    'All',
    'Orders',
    'Shipping',
    'Returns & Refunds',
    'Payments',
    'Account',
    'General',
  ];

  useEffect(() => {
    const fetchFaqs = async () => {
      setLoading(true);
      try {
        const data = await faqApi.getFaqs();
        setFaqs(data);
        if (data.length > 0) {
          setOpenIds(new Set([data[0].id, data[1]?.id].filter(Boolean)));
        }
      } catch (err) {
        console.error('Failed to load FAQs:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFaqs();
  }, []);

  const toggleFaq = (id) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const filteredFaqs = faqs.filter((faq) => {
    const matchesCategory =
      selectedCategory === 'All' ||
      faq.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesSearch =
      !search ||
      faq.question.toLowerCase().includes(search.toLowerCase()) ||
      faq.answer.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="flex-1 bg-[#F8FAFC] dark:bg-[#0B0F19] py-10 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-semibold">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Help Center & FAQ</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Frequently Asked Questions
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
            Find answers to commonly asked questions regarding orders, deliveries, returns, policies, and payment methods.
          </p>

          {/* Search Bar */}
          <div className="relative max-w-xl mx-auto mt-6">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by keywords (e.g. 'refund', 'tracking', 'shipping cost')..."
              className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-950 focus:border-blue-600 shadow-xs transition-colors"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {categories.map((cat) => {
            const count =
              cat === 'All'
                ? faqs.length
                : faqs.filter((f) => f.category.toLowerCase() === cat.toLowerCase()).length;
            const isSelected = selectedCategory === cat;

            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                {cat} <span className="opacity-70 ml-1">({count})</span>
              </button>
            );
          })}
        </div>

        {/* FAQs List */}
        <div className="space-y-3">
          {loading ? (
            <div className="p-12 text-center text-xs text-slate-400 dark:text-slate-500">
              Loading frequently asked questions...
            </div>
          ) : filteredFaqs.length === 0 ? (
            <div className="p-12 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-center space-y-3 transition-colors">
              <HelpCircle className="w-10 h-10 text-slate-400 dark:text-slate-500 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">No matching questions found</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                We couldn't find an exact FAQ matching "{search}". Try typing your question in our live chatbot assistant.
              </p>
              <Link to="/chat">
                <Button size="sm" variant="primary" rightIcon={ArrowRight}>
                  Ask ChatBuddy
                </Button>
              </Link>
            </div>
          ) : (
            filteredFaqs.map((faq) => {
              const isOpen = openIds.has(faq.id);

              return (
                <div
                  key={faq.id}
                  className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 transition-all overflow-hidden shadow-2xs"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(faq.id)}
                    className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50/70 dark:hover:bg-slate-850 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 pr-4">
                      <Badge size="sm" variant="gray">
                        {faq.category}
                      </Badge>
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                        {faq.question}
                      </span>
                    </div>
                    <div className="text-slate-400 dark:text-slate-500 shrink-0">
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-850 animate-in fade-in duration-100">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Live Assistant CTA Card */}
        <div className="rounded-2xl bg-linear-to-r from-blue-600 to-indigo-600 p-6 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-base font-bold">Have a specific question not listed here?</h3>
              <p className="text-xs text-blue-100 mt-0.5">
                Our NLP virtual assistant understands inquiries in natural conversational language.
              </p>
            </div>
          </div>
          <Link to="/chat">
            <Button
              variant="secondary"
              size="md"
              className="bg-white text-blue-700 hover:bg-blue-50 font-semibold shrink-0"
              rightIcon={ArrowRight}
            >
              Start Live Chat
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
