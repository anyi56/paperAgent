interface WelcomeScreenProps {
  onSuggestionClick: (text: string) => void
  suggestions?: string[]
}

const DEFAULT_SUGGESTIONS = [
  { icon: '🧬', text: '深度学习在医学影像诊断中的应用' },
  { icon: '🔐', text: '区块链技术在数据安全中的研究进展' },
  { icon: '🤖', text: '大语言模型与自然语言处理综述' },
  { icon: '🌱', text: '气候变化对农业生态系统的影响' },
]

export function WelcomeScreen({
  onSuggestionClick,
  suggestions,
}: WelcomeScreenProps) {
  const items =
    suggestions && suggestions.length > 0
      ? suggestions.map((s) => ({ icon: '💡', text: s }))
      : DEFAULT_SUGGESTIONS

  return (
    <div className="welcome-screen">
      <div className="welcome-icon">📚</div>
      <h1 className="welcome-title">论文检索助手</h1>
      <p className="welcome-desc">
        输入关键词或研究方向，AI 将为您智能检索相关学术论文，提供文献摘要、研究脉络与核心观点。
      </p>
      <div className="suggestion-grid">
        {items.map((item, i) => (
          <button
            key={i}
            className="suggestion-card"
            onClick={() => onSuggestionClick(item.text)}
          >
            <span className="suggestion-card-icon">{item.icon}</span>
            <span className="suggestion-card-text">{item.text}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
