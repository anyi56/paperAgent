import type {
  StreamCallbacks,
  WorkflowNode,
  AppParameters,
  PaperInfo,
} from '../types/dify'
import { USER_ID } from '../types/dify'

const API_KEY = import.meta.env.VITE_DIFY_API_KEY
const BASE_URL = import.meta.env.VITE_DIFY_BASE_URL || '/dify-api'

function getHeaders(): HeadersInit {
  return {
    Authorization: `Bearer ${API_KEY}`,
    'Content-Type': 'application/json',
  }
}

/**
 * 解析论文原始文本为结构化信息
 */
export function parsePaper(raw: string): PaperInfo {
  const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean)
  let title = ''
  let authors = ''
  let published = ''
  let summary = ''

  for (const line of lines) {
    if (line.toLowerCase().startsWith('title:')) {
      title = line.slice(6).trim()
    } else if (line.toLowerCase().startsWith('authors:')) {
      authors = line.slice(8).trim()
    } else if (line.toLowerCase().startsWith('published:')) {
      published = line.slice(10).trim()
    } else if (line.toLowerCase().startsWith('summary:')) {
      summary = line.slice(8).trim()
    } else if (!summary && title && authors) {
      // 继续累积 summary
    }
  }
  // 如果 summary 没有单独捕获，尝试把 Title/Authors/Published 之后的内容合并
  if (!summary) {
    const summaryMatch = raw.match(/Summary:\s*([\s\S]*)/i)
    if (summaryMatch) summary = summaryMatch[1].trim()
  }

  return { title, authors, published, summary, raw }
}

/**
 * 运行工作流（支持流式 SSE 响应）
 * @param keyword 检索关键词
 * @param callbacks 流式事件回调
 * @returns AbortController（用于取消请求/停止响应）
 */
export function runWorkflow(
  keyword: string,
  callbacks: StreamCallbacks,
): AbortController {
  const controller = new AbortController()

  ;(async () => {
    try {
      const response = await fetch(`${BASE_URL}/workflows/run`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          inputs: { keyword },
          response_mode: 'streaming',
          user: USER_ID,
        }),
        signal: controller.signal,
      })

      if (!response.ok) {
        const errText = await response.text().catch(() => response.statusText)
        throw new Error(`请求失败 (${response.status}): ${errText}`)
      }

      if (!response.body) {
        throw new Error('响应体为空')
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const parts = buffer.split('\n\n')
        buffer = parts.pop() || ''

        for (const part of parts) {
          const line = part.trim()
          if (!line.startsWith('data:')) continue
          const dataStr = line.slice(5).trim()
          if (!dataStr || dataStr === '[DONE]') continue

          try {
            const event = JSON.parse(dataStr)
            handleStreamEvent(event, callbacks)
          } catch (e) {
            console.warn('解析 SSE 事件失败:', dataStr)
          }
        }
      }
    } catch (error: any) {
      if (error.name === 'AbortError') return
      callbacks.onError?.(error)
    }
  })()

  return controller
}

function handleStreamEvent(event: any, callbacks: StreamCallbacks) {
  switch (event.event) {
    case 'workflow_started':
      callbacks.onWorkflowStarted?.(event.task_id || '')
      break
    case 'text_chunk':
      callbacks.onTextChunk?.(event.data?.text || '')
      break
    case 'node_started':
      callbacks.onNodeStarted?.(event.data)
      break
    case 'node_finished': {
      const data = event.data
      const node: WorkflowNode = {
        title: data?.title || '未知节点',
        nodeType: data?.node_type || '',
        status: data?.status || 'running',
      }
      callbacks.onNodeFinished?.(node)
      break
    }
    case 'workflow_finished':
      callbacks.onWorkflowFinished?.(event.data?.outputs)
      break
    case 'error':
      callbacks.onError?.(new Error(event.message || '工作流执行出错'))
      break
    // ping / loop_* 事件忽略
  }
}

/**
 * 停止工作流执行
 */
export async function stopWorkflow(taskId: string): Promise<void> {
  try {
    await fetch(`${BASE_URL}/workflows/run/${taskId}/stop`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ user: USER_ID }),
    })
  } catch (e) {
    console.warn('停止工作流失败:', e)
  }
}

/**
 * 获取应用参数（含输入表单定义）
 */
export async function getAppParameters(): Promise<AppParameters> {
  const res = await fetch(`${BASE_URL}/parameters`, { headers: getHeaders() })
  if (!res.ok) throw new Error(`获取应用参数失败: ${res.status}`)
  return res.json()
}

/**
 * 获取应用基本信息
 */
export async function getAppInfo(): Promise<{
  name: string
  description: string
  tags: string[]
  mode: string
}> {
  const res = await fetch(`${BASE_URL}/info`, { headers: getHeaders() })
  if (!res.ok) throw new Error(`获取应用信息失败: ${res.status}`)
  return res.json()
}
