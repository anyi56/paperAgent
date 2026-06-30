// Dify Workflow API 类型定义

/** 用户标识 */
export const USER_ID = 'web-user-' + Math.random().toString(36).slice(2, 10)

/** 消息角色 */
export type MessageRole = 'user' | 'assistant'

/** 工作流进度节点 */
export interface WorkflowNode {
  title: string
  nodeType: string
  status: 'running' | 'succeeded' | 'failed' | 'stopped'
}

/** 聊天消息 */
export interface ChatMessage {
  id: string
  role: MessageRole
  content: string
  /** 关键词（用户消息） */
  keyword?: string
  createdAt: number
  /** 是否正在流式生成中 */
  isLoading?: boolean
  /** 任务 ID（用于停止响应） */
  taskId?: string
  /** 工作流进度节点 */
  workflowNodes?: WorkflowNode[]
  /** 错误信息 */
  error?: string
  /** 论文结果列表（格式化后） */
  papers?: PaperInfo[]
}

/** 论文信息 */
export interface PaperInfo {
  title: string
  authors: string
  published: string
  summary: string
  raw: string
}

/** 流式事件回调 */
export interface StreamCallbacks {
  onWorkflowStarted?: (taskId: string) => void
  onTextChunk?: (text: string) => void
  onNodeStarted?: (data: any) => void
  onNodeFinished?: (node: WorkflowNode) => void
  onWorkflowFinished?: (outputs: any) => void
  onError?: (error: Error) => void
}

/** 应用参数信息 */
export interface AppParameters {
  introduction: string
  suggested_questions: string[]
  user_input_form: Array<Record<string, any>>
}
