import { useState, useCallback, useRef } from 'react'
import type { ChatMessage, WorkflowNode, PaperInfo } from '../types/dify'
import { runWorkflow, stopWorkflow, parsePaper } from '../services/difyApi'

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const abortRef = useRef<AbortController | null>(null)
  const taskIdRef = useRef<string | null>(null)
  const textChunkRef = useRef<string>('')

  const sendMessage = useCallback(
    async (keyword: string) => {
      if (!keyword.trim() || isStreaming) return

      const userMsg: ChatMessage = {
        id: 'msg-user-' + Date.now(),
        role: 'user',
        content: keyword,
        keyword,
        createdAt: Date.now(),
      }

      const assistantId = 'msg-assistant-' + Date.now()
      const assistantMsg: ChatMessage = {
        id: assistantId,
        role: 'assistant',
        content: '',
        createdAt: Date.now() + 1,
        isLoading: true,
        workflowNodes: [],
      }

      setMessages((prev) => [...prev, userMsg, assistantMsg])
      setIsStreaming(true)
      textChunkRef.current = ''

      const controller = runWorkflow(keyword, {
        onWorkflowStarted: (taskId) => {
          taskIdRef.current = taskId
        },
        onTextChunk: (text) => {
          // 累积文本但不实时渲染（避免大量原始文本导致卡顿）
          textChunkRef.current += text
        },
        onNodeStarted: (data) => {
          // 节点开始，添加到进度列表
          if (data?.title) {
            const node: WorkflowNode = {
              title: data.title,
              nodeType: data.node_type || '',
              status: 'running',
            }
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? {
                      ...m,
                      workflowNodes: [
                        ...(m.workflowNodes || []),
                        node,
                      ],
                    }
                  : m,
              ),
            )
          }
        },
        onNodeFinished: (node) => {
          setMessages((prev) =>
            prev.map((m) => {
              if (m.id !== assistantId) return m
              const nodes = [...(m.workflowNodes || [])]
              // 更新对应节点状态为完成
              const idx = nodes.findIndex(
                (n) =>
                  n.title === node.title &&
                  n.status === 'running',
              )
              if (idx >= 0) {
                nodes[idx] = { ...node, status: node.status || 'succeeded' }
              } else {
                nodes.push({ ...node, status: node.status || 'succeeded' })
              }
              return { ...m, workflowNodes: nodes }
            }),
          )
        },
        onWorkflowFinished: (outputs) => {
          let papers: PaperInfo[] | undefined
          let textContent = ''

          if (outputs?.result) {
            const result = outputs.result
            if (Array.isArray(result)) {
              papers = result.map((raw: string) => parsePaper(raw))
              textContent = formatPapersAsMarkdown(papers)
            } else if (typeof result === 'string') {
              textContent = result
            }
          } else if (outputs) {
            textContent =
              typeof outputs === 'string'
                ? outputs
                : JSON.stringify(outputs, null, 2)
          }

          // 优先使用格式化结果，其次使用流式文本，最后默认提示
          const finalContent =
            textContent || textChunkRef.current || '未检索到相关论文。'

          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    isLoading: false,
                    content: finalContent,
                    papers,
                  }
                : m,
            ),
          )
        },
        onError: (error) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    isLoading: false,
                    error: error.message,
                    content:
                      textChunkRef.current ||
                      `检索失败：${error.message}`,
                  }
                : m,
            ),
          )
        },
      })

      abortRef.current = controller
    },
    [isStreaming],
  )

  const handleStop = useCallback(() => {
    if (taskIdRef.current) {
      stopWorkflow(taskIdRef.current)
    }
    if (abortRef.current) {
      abortRef.current.abort()
    }
    setIsStreaming(false)
    setMessages((prev) =>
      prev.map((m) =>
        m.isLoading ? { ...m, isLoading: false } : m,
      ),
    )
  }, [])

  const setMessagesDirect = useCallback((msgs: ChatMessage[]) => {
    setMessages(msgs)
  }, [])

  const clearMessages = useCallback(() => {
    setMessages([])
  }, [])

  return {
    messages,
    isStreaming,
    sendMessage,
    stopGeneration: handleStop,
    clearMessages,
    setMessagesDirect,
  }
}

/** 将论文列表格式化为 Markdown */
function formatPapersAsMarkdown(papers: PaperInfo[]): string {
  if (!papers || papers.length === 0) return '未检索到相关论文。'
  let md = `## 🔍 共检索到 ${papers.length} 篇相关论文\n\n`
  papers.forEach((p, i) => {
    md += `### ${i + 1}. ${p.title || '未知标题'}\n\n`
    if (p.authors) md += `**作者**: ${p.authors}\n\n`
    if (p.published) md += `**发布时间**: ${p.published}\n\n`
    if (p.summary) md += `**摘要**: ${p.summary}\n\n`
    md += `---\n\n`
  })
  return md
}
