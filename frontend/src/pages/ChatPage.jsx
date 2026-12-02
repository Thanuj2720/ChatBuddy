import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Bot,
  Plus,
  RotateCcw,
  Headphones,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  Info,
  Download
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { chatApi } from '../services/chatApi';
import { ChatMessage } from '../components/chat/ChatMessage';
import { ChatInput } from '../components/chat/ChatInput';
import { TypingIndicator } from '../components/chat/TypingIndicator';
import { SuggestedChips } from '../components/chat/SuggestedChips';
import { ConversationDrawer } from '../components/chat/ConversationDrawer';
import { EscalationModal } from '../components/chat/EscalationModal';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';

export const ChatPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [suggestedQuestions, setSuggestedQuestions] = useState([
    'How can I track my order?',
    'I want to return my product.',
    'What are your business hours?',
    'What payment methods do you accept?',
    'How long does delivery take?'
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);
  const [showEscalateModal, setShowEscalateModal] = useState(false);
  const [escalating, setEscalating] = useState(false);

  const messagesEndRef = useRef(null);

  // Auto scroll to bottom
  const scrollToBottom = (smooth = true) => {
    messagesEndRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Load user's conversations on mount
  const loadConversations = async (selectLatest = true) => {
    setLoadingConversations(true);
    try {
      const data = await chatApi.getConversations();
      setConversations(data);
      if (selectLatest && data.length > 0 && !activeConversationId) {
        selectConversation(data[0].id);
      }
    } catch (err) {
      console.error('Error fetching conversations:', err);
    } finally {
      setLoadingConversations(false);
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  // Select conversation and load messages
  const selectConversation = async (convId) => {
    setActiveConversationId(convId);
    setLoadingMessages(true);
    setShowDrawer(false);
    try {
      const detail = await chatApi.getConversation(convId);
      setMessages(detail.messages || []);
      setSuggestedQuestions([
        'How can I track my order?',
        'What is your return policy?',
        'Can I get a refund?',
        'How can I contact support?'
      ]);
    } catch (err) {
      showToast('Failed to load conversation history.', 'error');
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleNewConversation = () => {
    setActiveConversationId(null);
    setMessages([]);
    setSuggestedQuestions([
      'How can I track my order?',
      'I want to return my product.',
      'What are your business hours?',
      'What payment methods do you accept?'
    ]);
    setShowDrawer(false);
  };

  const handleDeleteConversation = async (convId) => {
    try {
      await chatApi.deleteConversation(convId);
      showToast('Conversation deleted.', 'info');
      setConversations((prev) => prev.filter((c) => c.id !== convId));
      if (activeConversationId === convId) {
        handleNewConversation();
      }
    } catch (err) {
      showToast('Failed to delete conversation.', 'error');
    }
  };

  // Export transcript as clean text file
  const handleExportTranscript = () => {
    if (messages.length === 0) {
      showToast('No messages to export.', 'info');
      return;
    }

    const title = activeConv?.title || 'ChatBuddy Support Session';
    let content = `ChatBuddy Customer Support Transcript\n`;
    content += `Title: ${title}\n`;
    content += `Date: ${new Date().toLocaleString()}\n`;
    content += `User: ${user?.name} (${user?.email})\n`;
    content += `---------------------------------------------------\n\n`;

    messages.forEach((m) => {
      const time = new Date(m.created_at || Date.now()).toLocaleTimeString();
      const sender = m.sender === 'user' ? 'Customer' : m.sender === 'agent' ? 'Support Specialist' : 'ChatBuddy AI';
      content += `[${time}] ${sender}:\n${m.message}\n\n`;
    });

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `chat-transcript-${activeConversationId || 'session'}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Transcript downloaded.', 'success');
  };

  // Send message
  const handleSendMessage = async (text) => {
    if (!text.trim()) return;

    // Optimistically show user message
    const tempUserMsg = {
      id: Date.now(),
      sender: 'user',
      message: text,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);
    setIsTyping(true);

    try {
      const replyData = await chatApi.sendMessage(text, activeConversationId);

      // If new conversation was created, update active ID and refresh drawer
      if (!activeConversationId) {
        setActiveConversationId(replyData.conversation_id);
        loadConversations(false);
      }

      setMessages((prev) => {
        const filtered = prev.filter((m) => m.id !== tempUserMsg.id);
        const enrichedBotMsg = {
          ...replyData.bot_message,
          sources: replyData.sources || [],
          ai_provider: replyData.ai_provider || null,
        };
        return [...filtered, replyData.user_message, enrichedBotMsg];
      });

      if (replyData.suggested_questions && replyData.suggested_questions.length > 0) {
        setSuggestedQuestions(replyData.suggested_questions);
      }
    } catch (err) {
      showToast('Failed to reach chatbot service. Please retry.', 'error');
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          message: 'An error occurred while connecting to the assistant. Please try again.',
          is_fallback: true,
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleEscalateConfirm = async (convId, reason, notes) => {
    if (!convId) {
      showToast('Please send at least one message before escalating.', 'warning');
      return;
    }
    setEscalating(true);
    try {
      await chatApi.escalate(convId, reason, notes);
      showToast('Ticket escalated to human support successfully!', 'success');
      setShowEscalateModal(false);
      selectConversation(convId);
    } catch (err) {
      showToast('Failed to escalate conversation.', 'error');
    } finally {
      setEscalating(false);
    }
  };

  const activeConv = conversations.find((c) => c.id === activeConversationId);

  return (
    <div className="flex-1 flex h-[calc(100vh-4rem)] bg-white dark:bg-slate-900 overflow-hidden transition-colors">
      {/* Left Conversations Sidebar Drawer */}
      <div className="hidden md:block h-full">
        <ConversationDrawer
          conversations={conversations}
          activeId={activeConversationId}
          onSelectConversation={selectConversation}
          onNewConversation={handleNewConversation}
          onDeleteConversation={handleDeleteConversation}
          isLoading={loadingConversations}
        />
      </div>

      {/* Mobile Drawer Overlay */}
      {showDrawer && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={() => setShowDrawer(false)} />
          <div className="relative w-80 max-w-[85vw] bg-white dark:bg-slate-900 h-full z-10 shadow-2xl">
            <ConversationDrawer
              conversations={conversations}
              activeId={activeConversationId}
              onSelectConversation={selectConversation}
              onNewConversation={handleNewConversation}
              onDeleteConversation={handleDeleteConversation}
              isLoading={loadingConversations}
            />
          </div>
        </div>
      )}

      {/* Main Chat Interface */}
      <div className="flex-1 flex flex-col h-full min-w-0 bg-[#F8FAFC] dark:bg-[#0B0F19] transition-colors">
        {/* Top Chat Header */}
        <div className="h-16 px-4 sm:px-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0 shadow-2xs transition-colors">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setShowDrawer(true)}
              className="md:hidden p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg shrink-0 cursor-pointer"
              title="View conversations"
            >
              <MessageSquare className="w-5 h-5" />
            </button>

            <div className="relative">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-xs">
                <Bot className="w-5 h-5" />
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                  {activeConv?.title || 'Customer Support Assistant'}
                </h2>
                <Badge variant="green" size="sm" dot>
                  Online
                </Badge>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Classical NLP Intent Engine • 24/7 Tier-1 Support
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            {messages.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportTranscript}
                leftIcon={Download}
                className="hidden lg:inline-flex"
                title="Download transcript"
              >
                Export
              </Button>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={handleNewConversation}
              leftIcon={RotateCcw}
              className="hidden sm:inline-flex"
            >
              Reset Chat
            </Button>

            {activeConversationId && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowEscalateModal(true)}
                leftIcon={Headphones}
                className="bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/60 border border-purple-200 dark:border-purple-800"
              >
                Escalate
              </Button>
            )}
          </div>
        </div>

        {/* Messages Stream View */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {loadingMessages ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 dark:text-slate-500 text-xs">
              <Sparkles className="w-6 h-6 animate-spin text-blue-500 mb-2" />
              <span>Loading message history...</span>
            </div>
          ) : messages.length === 0 ? (
            /* Welcome / Empty Chat Screen */
            <div className="max-w-md mx-auto my-auto text-center py-8 space-y-5 animate-in fade-in duration-200">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto shadow-2xs">
                <Bot className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Welcome to ChatBuddy Support
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
                  I can assist you with tracking orders, return requests, warranty claims, delivery estimates, or payment questions.
                </p>
              </div>

              <div className="pt-2 text-left bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-2.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                  Popular Customer Queries
                </span>
                <div className="flex flex-col gap-1.5">
                  {[
                    'How can I track my order?',
                    'What is your return policy?',
                    'How long does standard delivery take?',
                    'Can I get a refund?',
                    'What are your business hours?'
                  ].map((q, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSendMessage(q)}
                      className="px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 hover:bg-blue-50/70 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-800 hover:border-blue-200 dark:hover:border-blue-800 rounded-lg text-left transition-colors flex items-center justify-between cursor-pointer"
                    >
                      <span>{q}</span>
                      <span className="text-slate-400 dark:text-slate-500 text-[10px]">Ask →</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg, index) => (
                <ChatMessage
                  key={msg.id || index}
                  message={msg}
                  onSelectSuggestion={handleSendMessage}
                  onOpenEscalation={() => setShowEscalateModal(true)}
                />
              ))}

              {isTyping && <TypingIndicator />}

              {/* Follow-up question chips */}
              {!isTyping && suggestedQuestions.length > 0 && (
                <div className="pt-2">
                  <SuggestedChips
                    suggestions={suggestedQuestions}
                    onSelect={handleSendMessage}
                  />
                </div>
              )}

              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input Area */}
        <div className="p-3 sm:p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shrink-0 transition-colors">
          <div className="max-w-4xl mx-auto">
            <ChatInput
              onSendMessage={handleSendMessage}
              isLoading={isTyping}
            />
          </div>
        </div>
      </div>

      {/* Escalation to Human Support Modal */}
      <EscalationModal
        isOpen={showEscalateModal}
        onClose={() => setShowEscalateModal(false)}
        conversationId={activeConversationId}
        onConfirm={handleEscalateConfirm}
        isLoading={escalating}
      />
    </div>
  );
};
