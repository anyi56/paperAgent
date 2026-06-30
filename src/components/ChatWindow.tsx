import { useEffect, useRef } from 'react'
import type { ChatMessage } from '../types/dify'
import { MessageItem } from './MessageItem'
import { MessageInput } from './MessageInput'
import { WelcomeScreen } from './WelcomeScreen'

interface ChatWindowProps {
  messages: ChatMessage[]
  isStreaming: boolean
  conversationTitle: string
  appName: string
  onSend: (text: string) => void
  onStop: () => void
  onSuggestionClick: (text: string) => void
}

export function ChatWindow({
  messages,
  isStreaming,
  conversationTitle,
  appName,
  onSend,
  onStop,
  onSuggestionClick,
}: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  // 自动滚动到底部
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const showWelcome = messages.length === 0

  return (
    <main className="chat-main">
      <header className="chat-header">
        <div className="chat-header-title">
          {conversationTitle || appName}
        </div>
        <div className={`chat-status ${isStreaming ? '' : 'online'}`}>
          {isStreaming ? '检索中...' : '在线'}
        </div>
      </header>

      {showWelcome ? (
        <WelcomeScreen onSuggestionClick={onSuggestionClick} />
      ) : (
        <div className="message-list">
          <div className="message-list-inner">
            {messages.map((msg) => (
              <MessageItem key={msg.id} message={msg} />
            ))}
            <div ref={bottomRef} />
          </div>
        </div>
      )}

      <MessageInput
        onSend={onSend}
        onStop={onStop}
        isStreaming={isStreaming}
      />
    </main>
  )
}
