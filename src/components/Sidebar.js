'use client';

import {
  Menu,
  Plus,
  MessageSquare,
  Sun,
  Moon,
  HelpCircle,
  Settings,
  Trash2,
} from 'lucide-react';

export default function Sidebar({
  isOpen,
  onToggle,
  onCloseMobile,
  chats,
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  theme,
  onToggleTheme,
}) {
  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? '' : 'collapsed'}`}>
        <div className="sidebar-top">
          <button
            className="icon-btn"
            onClick={onToggle}
            title={isOpen ? 'Collapse menu' : 'Expand menu'}
            aria-label="Toggle sidebar"
          >
            <Menu size={20} />
          </button>
        </div>

        <button
          className="new-chat-btn"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          title="New chat"
        >
          <Plus size={18} />
          {isOpen && <span>New chat</span>}
        </button>

        {isOpen && (
          <>
            <div className="sidebar-section-title">Recent</div>
            <div className="history-list">
              {chats.length === 0 ? (
                <div className="sidebar-section-title" style={{ opacity: 0.6 }}>
                  No conversations yet
                </div>
              ) : (
                chats.map((chat) => (
                  <div
                    key={chat.id}
                    className={`history-row ${chat.id === activeChatId ? 'active' : ''}`}
                  >
                    <button
                      className="history-item"
                      onClick={() => {
                        onSelectChat(chat.id);
                        onCloseMobile();
                      }}
                    >
                      <MessageSquare size={15} style={{ flexShrink: 0 }} />
                      <span>{chat.title}</span>
                    </button>
                    <button
                      className="history-delete-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteChat(chat.id);
                      }}
                      title="Delete chat"
                      aria-label="Delete chat"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        <div className="sidebar-footer">
          <button className="footer-btn" onClick={onToggleTheme} title="Switch theme">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            {isOpen && <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>}
          </button>
          <button
            className="footer-btn"
            onClick={() =>
              alert('AskVU RAG Assistant — Vikrant University, Gwalior\nConnect your backend via RAG_API_URL in .env.local')
            }
            title="Help"
          >
            <HelpCircle size={18} />
            {isOpen && <span>Help</span>}
          </button>
          <button
            className="footer-btn"
            onClick={() => alert('Open the RAG button in the top bar to adjust Top-K, similarity threshold, and document ingestion.')}
            title="Settings"
          >
            <Settings size={18} />
            {isOpen && <span>Settings</span>}
          </button>
        </div>
      </aside>
    </>
  );
}