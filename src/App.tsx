import { useState, useEffect, useCallback, useRef } from 'react'
import { Sidebar } from './components/Sidebar'
import { ChatWindow } from './components/ChatWindow'
import { useChat } from './hooks/useChat'
import { useLocalConversations } from './hooks/useLocalConversations'
import { getAppInfo } from './services/difyApi'
import type { ChatMessage } from './types/dify'

export default function App() {
  const {
    conversations,
    activeId,
    saveConversation,
    newConversation,
    selectConversation,
    deleteConversation,
    renameConversation,
  } = useLocalConversations()

  const {
    messages,
    isStreaming,
    sendMessage,
    stopGeneration,
    clearMessages,
    setMessagesDirect,
  } = useChat()

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [appName, setAppName] = useState('论文检索助手')
  const prevMessageCountRef = useRef(0)
  const wasStreamingRef = useRef(false)

  // 加载应用信息
  useEffect(() => {
    getAppInfo()
      .then((info) => setAppName(info.name || '论文检索助手'))
      .catch(() => {})
  }, [])

  // 流式结束后自动保存到本地会话
  useEffect(() => {
    if (wasStreamingRef.current && !isStreaming && messages.length > 0) {
      saveConversation(messages)
    }
    wasStreamingRef.current = isStreaming
    prevMessageCountRef.current = messages.length
  }, [isStreaming, messages, saveConversation])

  const handleSend = useCallback(
    (text: string) => {
      sendMessage(text)
    },
    [sendMessage],
  )

  const handleNewChat = useCallback(() => {
    newConversation()
    clearMessages()
    setSidebarOpen(false)
  }, [newConversation, clearMessages])

  const handleSelectConversation = useCallback(
    (id: string) => {
      const msgs = selectConversation(id)
      if (msgs) {
        setMessagesDirect(msgs)
      }
      setSidebarOpen(false)
    },
    [selectConversation, setMessagesDirect],
  )

  const handleSuggestionClick = useCallback(
    (text: string) => {
      handleSend(text)
    },
    [handleSend],
  )

  const activeConversation = conversations.find((c) => c.id === activeId)

  return (
    <div className="app">
      <Sidebar
        conversations={conversations}
        activeConversationId={activeId}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNewChat={handleNewChat}
        onSelect={handleSelectConversation}
        onDelete={deleteConversation}
        onRename={renameConversation}
      />
      <ChatWindow
        messages={messages}
        isStreaming={isStreaming}
        conversationTitle={activeConversation?.title || ''}
        appName={appName}
        onSend={handleSend}
        onStop={stopGeneration}
        onSuggestionClick={handleSuggestionClick}
      />
      <button
        className="mobile-menu-btn"
        style={{
          position: 'fixed',
          top: 12,
          left: 12,
          zIndex: 50,
          background: 'var(--color-surface)',
          borderRadius: '8px',
          padding: '6px 10px',
          boxShadow: 'var(--shadow-sm)',
          border: '1px solid var(--color-border)',
        }}
        onClick={() => setSidebarOpen(true)}
      >
        ☰
      </button>
    </div>
  )
}
