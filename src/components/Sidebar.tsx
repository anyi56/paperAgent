import { useState } from 'react'
import type { LocalConversation } from '../hooks/useLocalConversations'

interface SidebarProps {
  conversations: LocalConversation[]
  activeConversationId: string | null
  isOpen: boolean
  onClose: () => void
  onNewChat: () => void
  onSelect: (id: string) => void
  onDelete: (id: string) => void
  onRename: (id: string, name: string) => void
}

export function Sidebar({
  conversations,
  activeConversationId,
  isOpen,
  onClose,
  onNewChat,
  onSelect,
  onDelete,
  onRename,
}: SidebarProps) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')

  const handleStartRename = (conv: LocalConversation) => {
    setEditingId(conv.id)
    setEditName(conv.title)
  }

  const handleConfirmRename = () => {
    if (editingId && editName.trim()) {
      onRename(editingId, editName.trim())
    }
    setEditingId(null)
  }

  const handleDeleteClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    if (confirm('确定要删除这个检索记录吗？')) {
      onDelete(id)
    }
  }

  return (
    <>
      <div
        className={`sidebar-overlay ${isOpen ? 'show' : ''}`}
        onClick={onClose}
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">📚</div>
          <div>
            <div className="sidebar-title">论文检索助手</div>
            <div className="sidebar-subtitle">关键词智能检索</div>
          </div>
        </div>

        <button className="new-chat-btn" onClick={onNewChat}>
          <span>＋</span>
          <span>新建检索</span>
        </button>

        <div className="conversation-list">
          {conversations.length === 0 ? (
            <div
              style={{
                padding: '20px 16px',
                textAlign: 'center',
                color: 'var(--color-text-light)',
                fontSize: '13px',
              }}
            >
              暂无检索记录
            </div>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv.id}
                className={`conversation-item ${
                  activeConversationId === conv.id ? 'active' : ''
                }`}
                onClick={() => onSelect(conv.id)}
              >
                <span className="conversation-icon">🔎</span>
                {editingId === conv.id ? (
                  <input
                    className="conversation-name"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onBlur={handleConfirmRename}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleConfirmRename()
                      if (e.key === 'Escape') setEditingId(null)
                    }}
                    autoFocus
                    style={{
                      border: '1px solid var(--color-primary)',
                      borderRadius: '4px',
                      padding: '2px 4px',
                      outline: 'none',
                      fontSize: '13px',
                    }}
                  />
                ) : (
                  <span className="conversation-name">{conv.title}</span>
                )}
                <div className="conversation-actions">
                  <button
                    className="conv-action-btn"
                    title="重命名"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleStartRename(conv)
                    }}
                  >
                    ✏️
                  </button>
                  <button
                    className="conv-action-btn delete"
                    title="删除"
                    onClick={(e) => handleDeleteClick(e, conv.id)}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="sidebar-footer">
          基于 Dify AI · 论文检索机器人
        </div>
      </aside>
    </>
  )
}
