import React, { useEffect, useState } from 'react';
import {
  FileText,
  Globe,
  Upload,
  Trash2,
  Sparkles,
  Database,
  CheckCircle2,
  AlertCircle,
  Plus,
} from 'lucide-react';
import { knowledgeApi } from '../services/knowledgeApi';
import { useToast } from '../context/ToastContext';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { Input } from '../components/common/Input';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

export const AdminKnowledgePage = () => {
  const { showToast } = useToast();

  const [statusInfo, setStatusInfo] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Active tab: 'file' | 'url' | 'text'
  const [mode, setMode] = useState('file');

  // Form states
  const [file, setFile] = useState(null);
  const [fileTitle, setFileTitle] = useState('');
  const [url, setUrl] = useState('');
  const [urlTitle, setUrlTitle] = useState('');
  const [textTitle, setTextTitle] = useState('');
  const [textContent, setTextContent] = useState('');

  // LLM Configuration states
  const [llmProvider, setLlmProvider] = useState('gemini');
  const [llmApiKey, setLlmApiKey] = useState('');
  const [llmBaseUrl, setLlmBaseUrl] = useState('');
  const [llmModel, setLlmModel] = useState('gemini-2.5-flash');
  const [savingLlm, setSavingLlm] = useState(false);
  const [testingLlm, setTestingLlm] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [st, docs] = await Promise.all([
        knowledgeApi.getStatus(),
        knowledgeApi.getDocuments(),
      ]);
      setStatusInfo(st);
      setDocuments(docs);
    } catch (err) {
      showToast('Failed to load knowledge base data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUploadFile = async (e) => {
    e.preventDefault();
    if (!file) {
      showToast('Please select a file (.pdf, .txt, .md, .csv, .json).', 'warning');
      return;
    }
    setSubmitting(true);
    try {
      await knowledgeApi.uploadFile(file, fileTitle);
      showToast('Document indexed into RAG Knowledge Base!', 'success');
      setFile(null);
      setFileTitle('');
      await loadData();
    } catch (err) {
      showToast(err.response?.data?.detail || 'Failed to upload file.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleIngestUrl = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;
    setSubmitting(true);
    try {
      await knowledgeApi.ingestUrl(url.trim(), urlTitle.trim());
      showToast('Web page indexed into RAG Knowledge Base!', 'success');
      setUrl('');
      setUrlTitle('');
      await loadData();
    } catch (err) {
      showToast(err.response?.data?.detail || 'Failed to index URL.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleIngestText = async (e) => {
    e.preventDefault();
    if (!textTitle.trim() || !textContent.trim()) return;
    setSubmitting(true);
    try {
      await knowledgeApi.ingestText(textTitle.trim(), textContent.trim());
      showToast('Custom text indexed into RAG Knowledge Base!', 'success');
      setTextTitle('');
      setTextContent('');
      await loadData();
    } catch (err) {
      showToast(err.response?.data?.detail || 'Failed to index text.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (docId) => {
    try {
      await knowledgeApi.deleteDocument(docId);
      showToast('Document removed from Knowledge Base.', 'success');
      await loadData();
    } catch (err) {
      showToast('Failed to delete document.', 'error');
    }
  };

  const handleProviderChange = (prov) => {
    setLlmProvider(prov);
    if (prov === 'gemini') {
      setLlmModel('gemini-2.5-flash');
      setLlmBaseUrl('');
    } else if (prov === 'openai') {
      setLlmModel('gpt-4o-mini');
      setLlmBaseUrl('https://api.openai.com/v1');
    } else if (prov === 'ollama') {
      setLlmModel('llama3.2');
      setLlmBaseUrl('http://localhost:11434');
    }
  };

  const handleSaveLlm = async (e) => {
    e.preventDefault();
    setSavingLlm(true);
    try {
      const updated = await knowledgeApi.updateLlmConfig({
        provider: llmProvider,
        api_key: llmApiKey || null,
        base_url: llmBaseUrl || null,
        model: llmModel || null,
      });
      setStatusInfo(updated);
      setLlmApiKey('');
      showToast(`AI Engine updated (${updated.active_provider})!`, 'success');
    } catch (err) {
      showToast(err.response?.data?.detail || 'Failed to save AI configuration.', 'error');
    } finally {
      setSavingLlm(false);
    }
  };

  const handleTestLlm = async () => {
    setTestingLlm(true);
    try {
      const res = await knowledgeApi.testLlmConnection();
      if (res.ok) {
        showToast(`Connected to ${res.provider} (${res.model})!`, 'success');
      } else {
        showToast(res.detail, 'warning');
      }
    } catch (err) {
      showToast('Failed to test LLM connection.', 'error');
    } finally {
      setTestingLlm(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            AI & RAG Knowledge Base
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Upload documents, web pages, or custom policies so ChatBuddy can answer domain-specific and general questions.
          </p>
        </div>
      </div>

      {/* Status Cards */}
      {statusInfo && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">LLM Engine</span>
              {statusInfo.llm_configured ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              ) : (
                <AlertCircle className="w-4 h-4 text-amber-500" />
              )}
            </div>
            <p className="text-lg font-bold text-slate-900 dark:text-white mt-1 capitalize">
              {statusInfo.llm_configured ? statusInfo.active_provider : 'Local RAG Only'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {statusInfo.active_model || 'Add GEMINI_API_KEY, OPENAI_API_KEY, or Ollama in .env'}
            </p>
          </Card>

          <Card className="p-4">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Indexed FAQs</span>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {statusInfo.indexed_faqs}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Auto-synced with FAQ DB</p>
          </Card>

          <Card className="p-4">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Custom Documents</span>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {statusInfo.indexed_documents}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">PDFs, URLs, &amp; Text</p>
          </Card>

          <Card className="p-4">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Searchable Chunks</span>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {statusInfo.indexed_chunks}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">TF-IDF Vectorized</p>
          </Card>
        </div>
      )}

      {/* AI LLM Provider Settings */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Generalized AI Model Configuration
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Connect Gemini, OpenAI/Groq, or local Ollama to answer any general or multi-turn question. Without an LLM, ChatBuddy uses Hybrid NLP + RAG + Wikipedia fallback.
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" isLoading={testingLlm} onClick={handleTestLlm}>
            Test Connection
          </Button>
        </div>

        <form onSubmit={handleSaveLlm} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Provider
            </label>
            <select
              value={llmProvider}
              onChange={(e) => handleProviderChange(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="gemini">Google Gemini</option>
              <option value="openai">OpenAI / Groq / OpenRouter</option>
              <option value="ollama">Local Ollama</option>
              <option value="none">Disable LLM (Local Only)</option>
            </select>
          </div>

          {llmProvider !== 'ollama' && llmProvider !== 'none' && (
            <Input
              label="API Key"
              type="password"
              placeholder="Paste API key..."
              value={llmApiKey}
              onChange={(e) => setLlmApiKey(e.target.value)}
            />
          )}

          {(llmProvider === 'openai' || llmProvider === 'ollama') && (
            <Input
              label="Base URL"
              placeholder={llmProvider === 'ollama' ? 'http://localhost:11434' : 'https://api.openai.com/v1'}
              value={llmBaseUrl}
              onChange={(e) => setLlmBaseUrl(e.target.value)}
            />
          )}

          {llmProvider !== 'none' && (
            <Input
              label="Model Name"
              placeholder="e.g., gemini-2.5-flash"
              value={llmModel}
              onChange={(e) => setLlmModel(e.target.value)}
            />
          )}

          <div>
            <Button type="submit" variant="primary" isLoading={savingLlm} className="w-full">
              Save AI Settings
            </Button>
          </div>
        </form>
      </Card>

      {/* Ingestion Panel */}
      <Card className="p-6 space-y-5">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-4">
          <button
            type="button"
            onClick={() => setMode('file')}
            className={`px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer ${
              mode === 'file'
                ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Upload className="w-4 h-4" /> Upload File (PDF / TXT / MD)
          </button>
          <button
            type="button"
            onClick={() => setMode('url')}
            className={`px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer ${
              mode === 'url'
                ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Globe className="w-4 h-4" /> Import Web URL
          </button>
          <button
            type="button"
            onClick={() => setMode('text')}
            className={`px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer ${
              mode === 'text'
                ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <FileText className="w-4 h-4" /> Paste Text
          </button>
        </div>

        {mode === 'file' && (
          <form onSubmit={handleUploadFile} className="space-y-4">
            <Input
              label="Document Title (optional)"
              placeholder="e.g., Product Manual 2026"
              value={fileTitle}
              onChange={(e) => setFileTitle(e.target.value)}
            />
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Select File (.pdf, .txt, .md, .csv, .json)
              </label>
              <input
                type="file"
                accept=".pdf,.txt,.md,.csv,.json"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="block w-full text-sm text-slate-600 dark:text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 dark:file:bg-blue-950 file:text-blue-700 dark:file:text-blue-300 hover:file:bg-blue-100 dark:hover:file:bg-blue-900 cursor-pointer"
              />
            </div>
            <Button type="submit" variant="primary" isLoading={submitting} leftIcon={Upload}>
              Upload &amp; Index Document
            </Button>
          </form>
        )}

        {mode === 'url' && (
          <form onSubmit={handleIngestUrl} className="space-y-4">
            <Input
              label="Web Page URL"
              type="url"
              required
              placeholder="https://example.com/help/shipping-policy"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
            <Input
              label="Title (optional)"
              placeholder="e.g., Shipping Policy Page"
              value={urlTitle}
              onChange={(e) => setUrlTitle(e.target.value)}
            />
            <Button type="submit" variant="primary" isLoading={submitting} leftIcon={Globe}>
              Fetch &amp; Index URL
            </Button>
          </form>
        )}

        {mode === 'text' && (
          <form onSubmit={handleIngestText} className="space-y-4">
            <Input
              label="Knowledge Title"
              required
              placeholder="e.g., Warranty & Repair Guidelines"
              value={textTitle}
              onChange={(e) => setTextTitle(e.target.value)}
            />
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Content
              </label>
              <textarea
                rows={5}
                required
                placeholder="Paste any policies, product details, or reference knowledge here..."
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <Button type="submit" variant="primary" isLoading={submitting} leftIcon={Plus}>
              Save &amp; Index Text
            </Button>
          </form>
        )}
      </Card>

      {/* Documents List */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Database className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            Indexed Knowledge Documents ({documents.length})
          </h2>
        </div>

        {documents.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
            No custom documents uploaded yet. Upload a PDF, URL, or text snippet above to expand ChatBuddy&apos;s knowledge.
          </p>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {documents.map((doc) => (
              <div key={doc.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {doc.title}
                    </span>
                    <Badge size="sm" variant="blue">
                      {doc.source_type}
                    </Badge>
                    <Badge size="sm" variant="gray">
                      {doc.chunk_count} chunks
                    </Badge>
                  </div>
                  {doc.source_name && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {doc.source_name}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(doc.id)}
                  className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer"
                  title="Delete document"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
