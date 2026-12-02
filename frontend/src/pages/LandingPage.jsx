import React from 'react';
import { Link } from 'react-router-dom';
import {
  MessageSquare,
  ShieldCheck,
  Zap,
  Cpu,
  Clock,
  ArrowRight,
  CheckCircle2,
  Headphones,
  Sliders,
  Sparkles,
  BarChart3,
  Layers,
  Search
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';

export const LandingPage = () => {
  return (
    <div className="bg-[#F8FAFC] dark:bg-[#0B0F19] text-slate-900 dark:text-white transition-colors">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Full-Stack Customer Service Intelligence</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.15]">
              Intelligent Customer Support with Classical <span className="text-blue-600 dark:text-blue-400">NLP Precision</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
              Deliver instant, reliable answers to orders, shipping, and returns. Powered by TF-IDF vectorization, cosine similarity, confidence scoring, and seamless human agent escalation.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link to="/chat">
                <Button size="lg" variant="primary" rightIcon={ArrowRight} className="shadow-md">
                  Try Live Chatbot
                </Button>
              </Link>
              <Link to="/faqs">
                <Button size="lg" variant="outline">
                  Browse Frequently Asked Questions
                </Button>
              </Link>
            </div>

            <div className="flex items-center justify-center gap-6 pt-4 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> No external LLM costs
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Sub-10ms response time
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> 100% deterministic NLP
              </span>
            </div>
          </div>

          {/* Interactive Chat Mockup Teaser */}
          <div className="mt-12 max-w-4xl mx-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl overflow-hidden transition-colors">
            <div className="bg-slate-900 px-4 py-3 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="ml-2 text-xs font-mono text-slate-400">ChatBuddy Support Console</span>
              </div>
              <Badge size="sm" variant="green" dot>
                Online • 99.4% Accuracy
              </Badge>
            </div>

            <div className="p-6 bg-slate-50/50 dark:bg-slate-950/50 space-y-4">
              {/* Bot Msg */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                  AI
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-2xs text-sm text-slate-800 dark:text-slate-100 max-w-md">
                  Hello! How can I assist you with your account, shipment, or order today?
                </div>
              </div>

              {/* User Msg */}
              <div className="flex justify-end">
                <div className="bg-blue-600 text-white rounded-xl p-3.5 shadow-2xs text-sm max-w-md">
                  How can I track my order?
                </div>
              </div>

              {/* Bot Msg with Confidence */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                  AI
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-2xs text-sm text-slate-800 dark:text-slate-100 max-w-lg space-y-2">
                  <p>
                    You can track your order in real time by visiting your Account Dashboard &gt; <strong>My Orders</strong>, or via the tracking link sent to your confirmation email.
                  </p>
                  <div className="flex items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-800 text-xs">
                    <Badge variant="blue" size="sm">Intent: order_tracking</Badge>
                    <Badge variant="green" size="sm">Confidence: 94.2%</Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* NLP Pipeline Architecture Section */}
      <section className="py-16 bg-white dark:bg-slate-900/60 border-y border-slate-200 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Deterministic Classical NLP Architecture
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              A transparent, explainable machine learning pipeline without unpredictable hallucinations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold text-sm mb-4">
                01
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Preprocessing</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Lowercasing, punctuation stripping, regex contraction expansion, and intent-aware stopword filtering.
              </p>
            </div>

            <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 flex items-center justify-center font-bold text-sm mb-4">
                02
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">TF-IDF Vectorizer</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Converts user query and training intent patterns into high-dimensional unigram/bigram numerical matrices.
              </p>
            </div>

            <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold text-sm mb-4">
                03
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Cosine Similarity</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Calculates angular dot-product similarity against all intent exemplars to determine closest match.
              </p>
            </div>

            <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center font-bold text-sm mb-4">
                04
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Confidence Filter</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Applies threshold check (&gt; 0.65). If confident, returns tailored answers. Otherwise, triggers graceful fallback and human escalation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Built for Modern SaaS Customer Operations
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Everything required to provide 24/7 automated tier-1 support while empowering human specialists.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">24/7 Instant Responses</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Eliminate customer wait times. Over 20 common e-commerce categories answered immediately in under 15ms.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                <Headphones className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Human Support Escalation</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                When complex problems arise or confidence drops, users can hand off to a human agent with full ticket history.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Executive Analytics</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Track query volume, intent distribution, fallback percentages, and resolution metrics in real time.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-blue-600 dark:bg-blue-700 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to experience classical NLP customer support?
          </h2>
          <p className="text-blue-100 max-w-xl mx-auto text-sm sm:text-base">
            Test the live chatbot, explore the frequently asked questions, or log in as an administrator to inspect metrics and model diagnostics.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link to="/chat">
              <Button size="lg" variant="secondary" className="bg-white text-blue-700 hover:bg-blue-50 font-semibold">
                Start Chatting Now
              </Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                Log In with Demo Accounts
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-8 text-center text-xs text-slate-500 dark:text-slate-400 transition-colors">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span className="font-bold text-slate-800 dark:text-slate-200">ChatBuddy Customer Service AI</span>
          </div>
          <p>© 2026 ChatBuddy. Classical NLP & Full-Stack Architecture Demonstration.</p>
        </div>
      </footer>
    </div>
  );
};
