import { useState, useCallback, useEffect } from 'react'
import type { ChatMessage } from '../types/dify'

const STORAGE_KEY = 'paper-search-conversations'

export interface LocalConversation {
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: number
  updatedAt: number
}

function loadFromStorage(): LocalConversation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw)
  } catch {
    return []
  }
}

function saveToStorage(conversations: LocalConversation[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations))
  } catch (e) {
    console.warn('保存会话到本地失败:', e)
  }
}

export function useLocalConversations() {
  const [conversations, setConversations] = useState<LocalConversation[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)

  useEffect(() => {
    setConversations(loadFromStorage())
  }, [])

  const persist = useCallback((list: LocalConversation[]) => {
    setConversations(list)
    saveToStorage(list)
  }, [])

  /** 保存或更新当前会话 */
  const saveConversation = useCallback(
    (messages: ChatMessage[]) => {
      if (messages.length === 0) return
      const list = loadFromStorage()
      const title =
        messages.find((m) => m.role === 'user')?.content?.slice(0, 30) ||
        '新检索'

      if (activeId) {
        // 更新已有会话
        const idx = list.findIndex((c) => c.id === activeId)
        if (idx >= 0) {
          list[idx] = {
            ...list[idx],
            title,
            messages,
            updatedAt: Date.now(),
          }
          persist(list)
          return
        }
      }
      // 创建新会话
      const newConv: LocalConversation = {
        id: 'conv-' + Date.now(),
        title,
        messages,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }
      persist([newConv, ...list])
      setActiveId(newConv.id)
    },
    [activeId, persist],
  )

  /** 新建会话 */
  const newConversation = useCallback(() => {
    setActiveId(null)
  }, [])

  /** 选择会话 */
  const selectConversation = useCallback(
    (id: string): ChatMessage[] | null => {
      const conv = conversations.find((c) => c.id === id)
      setActiveId(id)
      return conv?.messages || null
    },
    [conversations],
  )

  /** 删除会话 */
  const deleteConversation = useCallback(
    (id: string) => {
      const list = conversations.filter((c) => c.id !== id)
      persist(list)
      if (activeId === id) {
        setActiveId(null)
      }
    },
    [conversations, activeId, persist],
  )

  /** 重命名会话 */
  const renameConversation = useCallback(
    (id: string, name: string) => {
      const list = conversations.map((c) =>
        c.id === id ? { ...c, title: name } : c,
      )
      persist(list)
    },
    [conversations, persist],
  )

  return {
    conversations,
    activeId,
    saveConversation,
    newConversation,
    selectConversation,
    deleteConversation,
    renameConversation,
  }
}
