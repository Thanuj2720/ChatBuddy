import React, { useState, useEffect } from 'react';
import {
  Sliders,
  Search,
  Sparkles,
  Play,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  BookOpen,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { adminApi } from '../services/adminApi';
import { useToast } from '../context/ToastContext';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';

export const AdminIntentsPage = () => {
  const [intents, setIntents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [expandedTag, setExpandedTag] = useState(null);

  // NLP Interactive Playground Test State
  const [testQuery, setTestQuery] = useState('Where is my package?');
  const [testResult, setTestResult] = useState(null);
  const [testing, setTesting] = useState(false);

  const { showToast } = useToast();

  const fetchIntents = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getIntents();
      setIntents(data);
    } catch (err) {
      showToast('Failed to load intents dataset.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIntents();
    handleRunTest('Where is my package?');
  }, []);

  const handleRunTest = async (queryToTest) => {
    const q = queryToTest || testQuery;
    if (!q.trim()) return;

    setTesting(true);
    try {
      const result = await adminApi.testIntentQuery(q.trim());
      setTestResult(result);
    } catch (err) {
      showToast('NLP classification test failed.', 'error');
    } finally {
      setTesting(false);
    }
  };

  const filtered = intents.filter(
    (item) =>
      item.tag.toLowerCase().includes(search.toLowerCase()) ||
      (item.description || '').toLowerCase().includes(search.toLowerCase()) ||
      item.patterns.some((p) => p.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="flex-1 bg-[#F8FAFC] dark:bg-[#0B0F19] p-4 sm:p-6 lg:p-8 space-y-8 transition-colors">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            NLP Model & Intent Corpus Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            TF-IDF vectorizer corpus, cosine similarity scoring, and live inference playground
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={fetchIntents} leftIcon={RefreshCw}>
          Sync Model
        </Button>
      </div>

      {/* NLP Testing Playground Card */}
      <Card
        title="Live NLP Inference Playground"
        subtitle="Test any custom phrasing against the TF-IDF vectorizer and cosine similarity threshold"
        className="border-slate-200 dark:border-slate-800 bg-linear-to-b from-white to-blue-50/20 dark:from-slate-900 dark:to-blue-950/20"
      >
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={testQuery}
              onChange={(e) => setTestQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleRunTest()}
              placeholder="Enter customer message (e.g. 'Can I get my money back?')..."
              className="flex-1 px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-950 focus:border-blue-600 shadow-2xs transition-colors"
            />
            <Button
              variant="primary"
              size="md"
              onClick={() => handleRunTest()}
              isLoading={testing}
              leftIcon={Play}
            >
              Run Inference
            </Button>
          </div>

          {testResult && (
            <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-3 animate-in fade-in transition-colors">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Predicted Intent:</span>
                  <Badge
                    size="md"
                    variant={testResult.is_fallback ? 'amber' : 'green'}
                  >
                    {testResult.intent}
                  </Badge>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-slate-600 dark:text-slate-400">Cosine Confidence:</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100 text-sm">
                    {(testResult.confidence * 100).toFixed(1)}%
                  </span>
                  <span className="text-slate-400 dark:text-slate-500">({testResult.confidence.toFixed(4)})</span>
                </div>

                <div className="text-xs">
                  {testResult.is_fallback ? (
                    <span className="text-amber-700 dark:text-amber-400 font-medium flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> Below threshold (0.65) → Fallback Triggered
                    </span>
                  ) : (
                    <span className="text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> High Confidence Response
                    </span>
                  )}
                </div>
              </div>

              {/* Matched Pattern and Candidates */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="font-semibold text-slate-600 dark:text-slate-400 block mb-1">
                    Closest Training Exemplar:
                  </span>
                  <div className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono text-[11px]">
                    "{testResult.matched_pattern || 'No match above threshold'}"
                  </div>
                </div>

                <div>
                  <span className="font-semibold text-slate-600 dark:text-slate-400 block mb-1">
                    Top Ranked Candidates:
                  </span>
                  <div className="space-y-1.5">
                    {testResult.top_candidates?.map((c, i) => (
                      <div key={i} className="flex items-center justify-between p-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-[11px]">
                        <span className="font-medium text-slate-700 dark:text-slate-300">{c.intent}</span>
                        <span className="font-mono text-slate-500 dark:text-slate-400">{(c.confidence * 100).toFixed(1)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Intents Directory */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search intents by tag or training phrase..."
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-950 focus:border-blue-600 transition-colors"
            />
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            {filtered.length} active intents in corpus
          </span>
        </div>

        <div className="space-y-2.5">
          {filtered.map((item) => {
            const isExpanded = expandedTag === item.tag;

            return (
              <div
                key={item.id}
                className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl overflow-hidden shadow-2xs transition-all"
              >
                <div
                  onClick={() => setExpandedTag(isExpanded ? null : item.tag)}
                  className="p-4 flex items-center justify-between hover:bg-slate-50/60 dark:hover:bg-slate-800/40 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <Badge size="md" variant="blue">
                      {item.tag}
                    </Badge>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{item.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span className="hidden sm:inline font-mono">
                      {item.patterns.length} patterns • {item.responses.length} responses
                    </span>
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/30 space-y-3 animate-in fade-in duration-100">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-1.5">
                        Training Patterns ({item.patterns.length})
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {item.patterns.map((p, idx) => (
                          <span
                            key={idx}
                            onClick={() => {
                              setTestQuery(p);
                              handleRunTest(p);
                            }}
                            className="px-2.5 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs rounded-md shadow-2xs hover:border-blue-300 dark:hover:border-blue-600 hover:text-blue-700 dark:hover:text-blue-400 cursor-pointer"
                            title="Click to test in playground"
                          >
                            "{p}"
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-1.5">
                        Response Templates ({item.responses.length})
                      </span>
                      <div className="space-y-1">
                        {item.responses.map((r, idx) => (
                          <div key={idx} className="p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-xs text-slate-700 dark:text-slate-300">
                            {r}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
