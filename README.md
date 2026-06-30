# 📚 论文检索助手

基于 Dify AI 工作流的关键词论文检索机器人，输入关键词即可智能检索相关学术论文。

## ✨ 功能特性

- **关键词检索**：输入研究方向或关键词，AI 自动检索 Arxiv 相关论文
- **流式响应**：实时展示检索进度和工作流节点执行状态
- **论文解析**：自动解析论文标题、作者、发布时间和摘要
- **Markdown 渲染**：检索结果以美观的 Markdown 格式展示
- **本地会话管理**：检索记录自动保存到浏览器本地，支持查看历史、重命名、删除
- **停止生成**：支持中途停止检索
- **响应式布局**：适配桌面和移动端

## 🛠️ 技术栈

- **React 18** + **TypeScript** - 前端框架
- **Vite 5** - 构建工具
- **react-markdown** + **remark-gfm** - Markdown 渲染
- **Dify Workflow API** - AI 工作流后端（SSE 流式传输）

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env`，填入你的 Dify API 信息：

```env
VITE_DIFY_API_KEY=your-api-key-here
VITE_DIFY_BASE_URL=https://api.dify.ai/v1
```

### 3. 启动开发服务器

```bash
npm run dev
```

打开浏览器访问 `http://localhost:5173`

### 4. 构建生产版本

```bash
npm run build
```

## 🔌 Dify API 接入说明

本项目接入 Dify **工作流型应用**（Workflow App），使用以下 API：

| 接口 | 方法 | 说明 |
|------|------|------|
| `/workflows/run` | POST | 运行工作流（支持流式 SSE） |
| `/workflows/run/:task_id/stop` | POST | 停止工作流 |
| `/parameters` | GET | 获取应用参数（输入表单定义） |
| `/info` | GET | 获取应用基本信息 |

### 认证方式

所有请求需在 Header 中携带 API Key：

```
Authorization: Bearer {API_KEY}
```

### 流式响应（SSE）

工作流支持 SSE 流式传输，事件类型包括：

- `workflow_started` - 工作流开始
- `node_started` / `node_finished` - 节点执行进度
- `text_chunk` - 文本增量输出
- `workflow_finished` - 工作流完成（含最终输出）
- `error` - 错误事件

## 📁 项目结构

```
src/
├── components/          # UI 组件
│   ├── Sidebar.tsx      # 侧边栏（会话列表）
│   ├── ChatWindow.tsx   # 聊天主窗口
│   ├── MessageItem.tsx  # 消息项（含 Markdown 渲染）
│   ├── MessageInput.tsx # 输入框
│   └── WelcomeScreen.tsx# 欢迎页
├── hooks/               # 自定义 Hooks
│   ├── useChat.ts       # 聊天状态管理
│   └── useLocalConversations.ts # 本地会话持久化
├── services/
│   └── difyApi.ts       # Dify API 服务层
├── types/
│   └── dify.ts          # 类型定义
├── App.tsx              # 主应用
├── main.tsx             # 入口
└── index.css            # 全局样式
```

## ⚠️ 注意事项

- API Key 存储在前端环境变量中，生产环境建议通过后端代理隐藏
- Dify API 支持 CORS，可直接从浏览器调用
- 检索记录保存在浏览器 localStorage 中，清除浏览器数据会丢失
