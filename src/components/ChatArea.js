'use client';

import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  ChevronDown,
  Check,
  Sparkles,
  Send,
  Copy,
  FileText,
  Calendar,
  Briefcase,
  BookOpen,
  Award,
  Paperclip,
  Mic,
  MicOff,
  Menu,
  Database,
  ArrowDown,
  RotateCcw,
} from 'lucide-react';
import { VU_MODELS, TOPIC_FILTERS, SUGGESTIONS } from '@/lib/models';

const iconMap = {
  calendar: Calendar,
  briefcase: Briefcase,
  book: BookOpen,
  award: Award,
};

export default function ChatArea({
  messages,
  isLoading,
  selectedModel,
  onSelectModel,
  onSendMessage,
  onRegenerate,
  onOpenMobileSidebar,
  onOpenRag,
  onInspectSources,
  onUploadFiles,
}) {
  const [input, setInput] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);

  const endRef = useRef(null);
  const scrollRef = useRef(null);
  const dropdownRef = useRef(null);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Auto-grow textarea up to 180px
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [input]);

  // Close model switcher dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distanceFromBottom > 160);
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input.trim());
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleVoiceToggle = () => {
    if (typeof window === 'undefined') return;
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Voice input is not supported in this browser. Try Chrome or Edge.');
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  const filteredSuggestions = SUGGESTIONS.filter(
    (item) => selectedTopic === 'all' || item.topic === selectedTopic
  );

  return (
    <main className="main-area">
      <header className="topbar">
        <div className="topbar-left" ref={dropdownRef}>
          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={onOpenMobileSidebar}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>

          <button
            type="button"
            className="brand-model-btn"
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-expanded={dropdownOpen}
          >
            <span className="brand-name">AskVU</span>
            <span className="selected-model-badge">{selectedModel.name}</span>
            <ChevronDown size={16} color="var(--text-secondary)" />
          </button>

          {dropdownOpen && (
            <div className="model-dropdown" role="menu">
              {VU_MODELS.map((model) => (
                <button
                  type="button"
                  key={model.id}
                  className={`model-option ${
                    model.id === selectedModel.id ? 'active' : ''
                  }`}
                  onClick={() => {
                    onSelectModel(model);
                    setDropdownOpen(false);
                  }}
                >
                  <div className="model-option-info">
                    <span className="model-option-name">{model.name}</span>
                    <span className="model-option-desc">{model.shortDesc}</span>
                  </div>
                  {model.id === selectedModel.id && (
                    <Check size={16} color="var(--accent-blue)" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="topbar-right">
          <button
            type="button"
            className="rag-btn"
            onClick={onOpenRag}
            title="Open RAG Inspector"
          >
            <Database size={14} />
            <span className="rag-btn-label">RAG</span>
          </button>
          <span className="university-tag">Vikrant University, Gwalior</span>
          <div className="avatar" title="VU Student">VU</div>
        </div>
      </header>

      <div className="chat-scroll" ref={scrollRef} onScroll={handleScroll}>
        <div className="chat-content">
          {messages.length === 0 ? (
            <div className="welcome-container">
              <div className="welcome-ambient" aria-hidden="true" />

              <div className="welcome-eyebrow-row">
                <span className="welcome-pill">
                  <Sparkles size={13} />
                  <span>{selectedModel.name} · RAG Ready</span>
                </span>
                <button
                  type="button"
                  className="welcome-link-btn"
                  onClick={onOpenRag}
                >
                  Inspect Knowledge Base
                </button>
              </div>

              <h1 className="greeting-gradient">Hello, Vikrantite</h1>
              <p className="greeting-subtitle">How can AskVU help you today?</p>

              <div className="topic-pills" role="tablist" aria-label="Campus topics">
                {TOPIC_FILTERS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={selectedTopic === t.id}
                    className={`topic-pill ${selectedTopic === t.id ? 'active' : ''}`}
                    onClick={() => setSelectedTopic(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="suggestions-grid">
                {filteredSuggestions.map((item, idx) => {
                  const Icon = iconMap[item.icon] || BookOpen;
                  return (
                    <button
                      type="button"
                      key={idx}
                      className="suggestion-card"
                      onClick={() => onSendMessage(item.text)}
                    >
                      <span className="suggestion-tag">{item.tag}</span>
                      <span className="suggestion-text">{item.text}</span>
                      <span className="suggestion-footer">
                        <span className="suggestion-cta">Ask now</span>
                        <span className="suggestion-icon">
                          <Icon size={17} />
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="messages-list">
              {messages.map((msg, idx) => (
                <div key={msg.id} className={`message-row ${msg.role}`}>
                  {msg.role === 'user' ? (
                    <div className="user-bubble">{msg.content}</div>
                  ) : (
                    <>
                      <div className="assistant-avatar">
                        <Sparkles size={16} />
                      </div>
                      <div className="assistant-body">
                        <div className="assistant-meta">
                          AskVU · {msg.model || selectedModel.name}
                        </div>
                        <div className="assistant-text">
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                              a: ({ node, ...props }) => (
                                <a
                                  {...props}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                />
                              ),
                            }}
                          >
                            {msg.content}
                          </ReactMarkdown>
                        </div>

                        {msg.sources && msg.sources.length > 0 && (
                          <div className="sources-box">
                            {msg.sources.map((src, i) => (
                              <button
                                type="button"
                                key={i}
                                className="source-chip"
                                onClick={() => onInspectSources?.(msg.chunks || [])}
                              >
                                <FileText size={12} />
                                {src}
                              </button>
                            ))}
                          </div>
                        )}

                        <div className="message-actions">
                          <button
                            type="button"
                            className="action-icon-btn"
                            onClick={() => handleCopy(msg.id, msg.content)}
                            title="Copy response"
                          >
                            {copiedId === msg.id ? (
                              <Check size={15} />
                            ) : (
                              <Copy size={15} />
                            )}
                          </button>
                          {idx === messages.length - 1 && !isLoading && (
                            <button
                              type="button"
                              className="action-icon-btn"
                              onClick={onRegenerate}
                              title="Regenerate response"
                            >
                              <RotateCcw size={15} />
                            </button>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="message-row assistant">
                  <div className="assistant-avatar">
                    <Sparkles size={16} />
                  </div>
                  <div className="assistant-body">
                    <div className="assistant-meta">
                      AskVU · {selectedModel.name} is retrieving context...
                    </div>
                    <div className="typing-dots">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>
          )}
        </div>
      </div>

      {showScrollBtn && (
        <button
          type="button"
          className="scroll-bottom-btn"
          onClick={() => endRef.current?.scrollIntoView({ behavior: 'smooth' })}
          aria-label="Scroll to bottom"
        >
          <ArrowDown size={16} />
        </button>
      )}

      <div className="input-dock">
        <form className="input-wrapper" onSubmit={handleSubmit}>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt,.md,.docx"
            multiple
            hidden
            onChange={(e) => {
              if (e.target.files?.length) {
                onUploadFiles?.(Array.from(e.target.files));
                e.target.value = '';
              }
            }}
          />

          <button
            type="button"
            className="icon-btn"
            title="Upload document to RAG"
            onClick={() => fileInputRef.current?.click()}
          >
            <Paperclip size={18} />
          </button>

          <textarea
            ref={textareaRef}
            className="prompt-textarea"
            rows={1}
            placeholder={`Ask ${selectedModel.name} about syllabus, notices, exams, or campus...`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />

          <button
            type="button"
            className={`icon-btn ${isListening ? 'listening-active' : ''}`}
            title={isListening ? 'Stop listening' : 'Voice input'}
            onClick={handleVoiceToggle}
          >
            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>

          <button
            type="submit"
            className="send-btn"
            disabled={!input.trim() || isLoading}
            title="Send message"
          >
            <Send size={17} />
          </button>
        </form>
        <p className="disclaimer">
          AskVU is a RAG assistant for Vikrant University, Gwalior. Verify critical exam or fee notices with the official portal.
        </p>
      </div>
    </main>
  );
}