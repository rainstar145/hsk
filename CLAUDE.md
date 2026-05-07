# ChineseHSK - AI 赋能 HSK 备考助手

## 项目定位
AI 驱动的 HSK 备考 AI 导师，从自适应诊断切入，逐步扩展为完整备考平台。

## 技术栈
- 前端/后端: Next.js 14 (App Router) + TypeScript
- 部署: Vercel
- 数据库: PostgreSQL (Neon / Supabase)
- ORM: Prisma
- AI: OpenAI GPT-4o / Claude API
- ASR: Deepgram / Whisper API
- 支付: Stripe + Xendit (东南亚本地支付)
- 认证: NextAuth.js
- 监控: Sentry + Vercel Analytics

## 目录结构约定
```
/
├── app/                    # Next.js App Router 页面
│   ├── (marketing)/        # 营销页面 (landing, about, pricing)
│   ├── (dashboard)/        # 登录后主面板
│   ├── api/               # API routes
│   └── layout.tsx
├── components/             # React 组件
│   ├── ui/                # 通用 UI 组件 (Button, Card, Modal...)
│   ├── diagnosis/          # 诊断模块组件
│   ├── report/             # 报告模块组件
│   ├── practice/           # 练习模块组件
│   └── payment/            # 支付相关组件
├── lib/                    # 核心逻辑 (非 UI)
│   ├── ai/                 # AI 引擎 (出题, 判题, 报告生成)
│   ├── hsk/                # HSK 大纲数据、题型定义
│   ├── payment/            # 支付逻辑
│   └── utils/              # 通用工具函数
├── prisma/                 # 数据库 Schema + Migration
│   └── schema.prisma
├── public/                 # 静态资源
├── types/                  # TypeScript 类型定义
├── tests/                  # 测试
├── scripts/                # 脚本 (数据导入、迁移等)
└── docs/                   # 项目文档
```

## 代码规范
- 组件: 函数式组件 + React hooks
- API: Next.js Route Handlers, 统一错误格式 `{ error: string, code: number }`
- 数据库: Prisma Schema 优先，所有字段加注释
- AI 调用: 所有 LLM 调用走 `lib/ai/` 层，不直接在路由或组件中调用
- 日志: console.log 仅用于本地开发，生产用 Sentry

## 开发流程
1. 需求先写 CLAUDE.md 定规则
2. 改动前先检查现有结构和约定
3. 改完跑验证: `npm run type-check && npm run lint`
4. 不提交 .env、密钥、token

## 获客验证优先原则
在写核心产品代码之前，先做 Landing Page + 广告测试验证需求。具体步骤见 docs/execution-plan.md。
