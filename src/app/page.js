'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import ChatArea from '@/components/ChatArea';
import { VU_MODELS } from '@/lib/models';

export default function HomePage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [theme, setTheme] = useState('dark');
  const [selectedModel, setSelectedModel] = useState(VU_MODELS[1]); // VU Core
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Load saved state on mount
  useEffect(() => {
    try {
      const savedChats = localStorage.getItem('askvu_chats');
      const savedTheme = localStorage.getItem('askvu_theme');
      if (savedChats) setChats(JSON.parse(savedChats));
      if (savedTheme === 'light' || savedTheme === 'dark') setTheme(savedTheme);
    } catch (e) {
      console.error('Failed to load local history:', e);
    } finally {
      setHydrated(true);
    }
  }, []);

  // Save theme and apply data attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    if (hydrated) {
      localStorage.setItem('askvu_theme', theme);
    }
  }, [theme, hydrated]);

  // Save chats whenever they change
  useEffect(() => {
    if (hydrated) {
      localStorage.setItem('askvu_chats', JSON.stringify(chats));
    }
  }, [chats, hydrated]);

  const activeChat = chats.find((c) => c.id === activeChatId);
  const messages = activeChat ? activeChat.messages : [];

  const handleNewChat = () => {
    setActiveChatId(null);
  };

  const handleSendMessage = async (text) => {
    const userMsg = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
    };

    let currentChatId = activeChatId;

    if (!currentChatId) {
      currentChatId = `chat-${Date.now()}`;
      const newChat = {
        id: currentChatId,
        title: text.length > 34 ? `${text.slice(0, 34)}...` : text,
        messages: [userMsg],
      };
      setChats((prev) => [newChat, ...prev]);
      setActiveChatId(currentChatId);
    } else {
      setChats((prev) =>
        prev.map((c) =>
          c.id === currentChatId
            ? { ...c, messages: [...c.messages, userMsg] }
            : c
        )
      );
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          model: selectedModel.id,
          modelName: selectedModel.name,
        }),
      });

      const data = await res.json();

      const assistantMsg = {
        id: `${Date.now()}-ai`,
        role: 'assistant',
        model: selectedModel.name,
        content: data.reply || 'No response received from the RAG server.',
        sources: data.sources || [],
      };

      setChats((prev) =>
        prev.map((c) =>
          c.id === currentChatId
            ? { ...c, messages: [...c.messages, assistantMsg] }
            : c
        )
      );
    } catch (error) {
      const errMsg = {
        id: `${Date.now()}-err`,
        role: 'assistant',
        model: selectedModel.name,
        content: 'Could not reach the AskVU backend. Please check `/api/chat`.',
        sources: [],
      };
      setChats((prev) =>
        prev.map((c) =>
          c.id === currentChatId
            ? { ...c, messages: [...c.messages, errMsg] }
            : c
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-container">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((prev) => !prev)}
        chats={chats}
        activeChatId={activeChatId}
        onSelectChat={setActiveChatId}
        onNewChat={handleNewChat}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      />
      <ChatArea
        messages={messages}
        isLoading={isLoading}
        selectedModel={selectedModel}
        onSelectModel={setSelectedModel}
        onSendMessage={handleSendMessage}
        onOpenMobileSidebar={() => setSidebarOpen(true)}
      />
    </div>
  );
}