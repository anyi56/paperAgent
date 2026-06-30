import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { ChatMessage } from '../types/dify'

interface MessageItemProps {
  message: ChatMessage
}

export function MessageItem({ message }: MessageItemProps) {
  const isUser = message.role === 'user'
  const showWorkflowProgress =
    !isUser &&
    message.isLoading &&
    message.workflowNodes &&
    message.workflowNodes.length > 0

  return (
    <div className={`message-item ${message.role}`}>
      <div className="message-avatar">{isUser ? '🧑' : '🤖'}</div>
      <div className="message-content-wrap">
        <div className="message-role">
          {isUser ? '我' : '论文检索助手'}
        </div>
        <div
          className={`message-bubble ${message.error ? 'error' : ''}`}
          style={
            message.isLoading && !message.content && showWorkflowProgress
              ? { display: 'none' }
              : undefined
          }
        >
          {message.isLoading && !message.content ? (
            <div className="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          ) : isUser ? (
            <div>{message.content}</div>
          ) : (
            <>
              {message.content && (
                <div className="markdown-body">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {message.content}
                  </ReactMarkdown>
                  {message.isLoading && (
                    <span className="typing-cursor"></span>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* 工作流进度 */}
        {showWorkflowProgress && (
          <div className="workflow-progress">
            <div className="workflow-progress-title">
              ⚙️ 检索进度
            </div>
            {message.workflowNodes!.map((node, i) => (
              <div key={i} className="workflow-node">
                <span className="workflow-node-icon">
                  {node.status === 'running' ? '⏳' : '✅'}
                </span>
                <span className="workflow-node-title">{node.title}</span>
                <span className="workflow-node-type">{node.nodeType}</span>
              </div>
            ))}
          </div>
        )}

        {/* 错误提示 */}
        {message.error && !message.isLoading && (
          <div className="message-error-hint">
            ⚠️ {message.error}
          </div>
        )}
      </div>
    </div>
  )
}
