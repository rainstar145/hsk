# HSK AI 导师 — 执行操作手册

## 总览

```
阶段0: 需求验证（第1-3天）→ 不写代码，先测市场
阶段1: MVP 构建（第4-21天）→ 最小闭环：诊断→报告→付费
阶段2: 运营启动（第22-28天）→ 投放→转化→迭代
```

每个阶段有明确的前置条件和完成标志。**阶段0没跑通，不走阶段1。**

---

## 阶段0：需求验证（Day 1-3）

### 原则
不写产品代码。只用一个 Landing Page 测试真实用户的付费意愿。

### Day 1 上午：建 Landing Page

**目标**：用 Next.js + Tailwind 搭一个单页，看起来像完整产品。

```
┌──────────────────────────────────────────┐
│  🎯 HSK AI Score Predictor               │
│  回答10题，AI预测你的HSK等级 + 薄弱环节   │
│                                          │
│  [选择你的目标等级: HSK3 / HSK4 / HSK5]  │
│  [开始免费诊断 →]                        │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ 已有 2,847 人完成诊断               │  │
│  │ ⭐⭐⭐⭐⭐ "比我刷了三套真题还准"     │  │
│  └────────────────────────────────────┘  │
│                                          │
│  ✉️ 输入邮箱，获取完整报告              │  │
│  [________________________] [免费获取]  │
└──────────────────────────────────────────┘
```

**页面技术上实现**：
- 一个 Next.js App，一个 page (`/`)
- 一个邮箱收集表单 → 写入 Postgres 或 Google Sheets
- 按钮实际行为：弹窗「我们正在升级诊断引擎，留下邮箱第一时间通知你」
- 社交媒体证明、假评分（后续替换为真实数据）

**具体文件**：
- `app/(marketing)/page.tsx` — Landing Page
- `app/api/waitlist/route.ts` — 邮箱收集 API
- 不需要 AI，不需要诊断逻辑，不需要支付

### Day 1 下午：投 Google Ads

**广告计划**：

|广告组|关键词|每日预算|
|---|---|---|
|HSK 模考|HSK practice test, HSK mock test, HSK online test|$20|
|HSK 备考|HSK preparation, how to pass HSK, HSK study|$20|
|HSK 等级测试|HSK level test, what is my HSK level|$15|

**广告文案**：
```
标题: Free HSK Score Predictor (AI-Powered)
描述: Answer 10 questions. Get your predicted HSK level 
      + personalized weak spots analysis. Free.
落地页: landing page URL
```

### Day 1 晚上：发布 TikTok

**3 条视频脚本**：

1. **"HSK 4 到底有多难？"**（30s）
   - 画面：屏幕录制 HSK 4 真题 + 做错几道
   - 口播："HSK 4 通过率只有 40%？我做了个 AI 工具，10 题预测你的真实水平"
   - Call to Action：评论区链接

2. **"中文专业老外挑战 HSK 5"**（45s）
   - 画面：老外朋友做诊断题，AI 实时评分
   - 口播："看看学了 3 年中文的老外能不能过 HSK 5"
   - Call to Action：链接测你的水平

3. **"如何 3 个月从 HSK 3 到 5"**（60s）
   - 画面：图文/动画展示学习路径
   - 口播：干货向，最后引出"AI 诊断帮你找到起点"
   - Call to Action：评论区"诊断"获取链接

### Day 2-3：观察数据

**需要注册 Google Ads + TikTok Ads 账号、设置追踪**

- 安装 Google Analytics + Facebook Pixel（后续追投用）
- 收集以下数据

|指标|目标值|Day 2 实况|Day 3 实况|
|---|---|---|---|
|Landing Page 访问量|> 500|||
|CTR (广告→落地页)|> 3%|||
|邮箱注册数|> 200|||
|邮箱注册率|> 15%|||
|TikTok 总播放量|> 15,000|||
|跳出率|< 60%|||

### ✅ 阶段0 Go/No-Go 决策

**Go 条件**（满足至少 2 条）：
1. 收集 > 200 个邮箱
2. 至少 1 条 TikTok > 10k 播放
3. 邮箱注册率 > 15%
4. 跳出率 < 60%

**No-Go 条件**：
- 投了 $100+ 获得邮箱 < 50 个 → 换文案/换渠道
- TikTok 3 条合起来 < 5k 播放 → 换内容形式
- 两次 No-Go → 重新考虑这个方向

---

## 阶段1：MVP 构建（Day 4-21）

### 前置条件
✅ 阶段0 通过，确认市场有真实需求

### Day 4-5：项目初始化 + 基础设施

#### 环境搭建

```bash
# 创建 Next.js 项目
npx create-next-app@latest . --typescript --tailwind --app --src-dir

# 安装核心依赖
npm install @prisma/client @auth/prisma-adapter
npm install prisma --save-dev
npm install stripe @stripe/stripe-js
npm install openai
npm install next-auth@beta
npm install zod react-hook-form
npm install @radix-ui/react-dialog @radix-ui/react-progress
npm install lucide-react clsx tailwind-merge

# 初始化 Prisma
npx prisma init
```

#### 数据库 Schema（prisma/schema.prisma）

```prisma
// 用户
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // 诊断记录
  diagnoses Diagnosis[]
  // 订阅
  subscription Subscription?
}

// 诊断记录
model Diagnosis {
  id          String   @id @default(cuid())
  userId      String?
  email       String?  // 未注册用户的邮箱
  targetLevel Int      @map("target_level") // 目标 HSK 等级 3-7
  predictedLevel Int?  @map("predicted_level") // AI 预测等级
  accuracy   Float?    // 各 skill 准确率 (0-1)
  weaknesses  Json?    // 薄弱考点 [{skill: string, score: number}]
  reportUrl   String?  @map("report_url") // 付费报告 URL
  paid        Boolean  @default(false)
  createdAt   DateTime @default(now())

  user User? @relation(fields: [userId], references: [id])

  @@map("diagnoses")
}

// 订阅
model Subscription {
  id            String   @id @default(cuid())
  userId        String   @unique
  stripeId      String?  @map("stripe_id")
  status        String   @default("active") // active, canceled, expired
  planType      String   @map("plan_type") // monthly, annual
  currentPeriodStart DateTime? @map("current_period_start")
  currentPeriodEnd   DateTime? @map("current_period_end")
  createdAt     DateTime @default(now())

  user User @relation(fields: [userId], references: [id])

  @@map("subscriptions")
}

// 题目审核缓存
model CachedQuestion {
  id        String   @id @default(cuid())
  level     Int      // HSK 等级
  skill     String   // reading, grammar, listening
  question  Json     // 完整题目数据
  verified  Boolean  @default(false) // 是否人工/模型审核通过
  usedCount Int      @default(0)
  passRate  Float?   // 正确率
  createdAt DateTime @default(now())

  @@map("cached_questions")
}
```

### Day 6-9：核心 AI 诊断引擎

这是产品最核心的部分，架构如下：

```
用户请求 (/api/diagnose)
    │
    ▼
诊断引擎 Orchestrator (lib/ai/diagnosis-orchestrator.ts)
    │
    ├── 出题器 QuestionGenerator (lib/ai/question-generator.ts)
    │   ├── 读取 HSK 大纲 (词汇表 + 语法点 + 题型模板)
    │   ├── Prompt: 按目标等级 + 当前难度系数生成题目
    │   └── 返回: { question, options, correctAnswer, skill, difficulty }
    │
    ├── 判题器 AnswerEvaluator (lib/ai/answer-evaluator.ts)
    │   ├── 客观题 (选择/填空): 直接比对答案
    │   └── 主观题 (排序/写作): LLM As Judge 评分
    │
    ├── 难度自适应 DifficultyAdapter (lib/ai/difficulty-adapter.ts)
    │   └── 根据正确/错误调整下一题难度 (类似 CAT 算法)
    │
    └── 报告生成器 ReportGenerator (lib/ai/report-generator.ts)
        ├── 汇总所有作答数据
        ├── Prompt: 生成薄弱分析 + 学习计划
        └── 返回结构化报告 (支持 PDF 导出)
```

#### 文件清单

**`lib/hsk/syllabus.ts`** — HSK 大纲数据
```typescript
// HSK 各级别词汇量、语法点、题型定义
export const HSK_LEVELS = {
  1: { vocabulary: 150, grammar: 45, description: "基础入门" },
  2: { vocabulary: 300, grammar: 81, description: "初级" },
  3: { vocabulary: 600, grammar: 135, description: "中级" },
  4: { vocabulary: 1200, grammar: 210, description: "中高级" },
  5: { vocabulary: 2500, grammar: 315, description: "高级" },
  6: { vocabulary: 5000, grammar: 420, description: "精通" },
  7: { vocabulary: 11000, grammar: 560, description: "专家" },
} as const;

export type QuestionType = "reading_choice" | "grammar_sort" | "listening_choice" | "cloze";
export type Skill = "vocabulary" | "grammar" | "reading" | "listening" | "writing";

export interface HSKQuestion {
  type: QuestionType;
  skill: Skill;
  level: number;       // 对应 HSK 等级
  difficulty: number;  // 0-1, 对应该等级内的难度
  stem: string;        // 题目文本
  options?: string[];  // 选择题选项
  correctAnswer: string | string[];
  explanation: string; // 解析
  audioUrl?: string;   // 听力题语音
}
```

**`lib/ai/question-generator.ts`** — AI 出题器
```typescript
import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface GenerateParams {
  targetLevel: number;    // 用户目标 HSK 等级
  currentDifficulty: number;  // 当前难度系数 0-1
  previousAnswers: Answer[];  // 之前作答记录
  questionCount: number;     // 已出题数
}

export async function generateQuestion(params: GenerateParams): Promise<HSKQuestion> {
  const { targetLevel, currentDifficulty, previousAnswers, questionCount } = params;

  // 根据已答题数决定题型分布
  const skillCycle = getSkillCycle(questionCount);

  const prompt = buildQuestionPrompt({
    targetLevel,
    difficulty: currentDifficulty,
    skill: skillCycle,
    previousAnswers,
  });

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    temperature: 0.7,
  });

  const question = JSON.parse(response.choices[0].message.content!) as HSKQuestion;

  // 异步审核: 用更严格的 prompt 检查题目质量
  const isValid = await validateQuestion(question);

  return isValid ? question : await generateFallback(questionCount, targetLevel);
}

const SYSTEM_PROMPT = `你是一个 HSK 考试出题专家。根据用户的目标等级和当前水平，生成一道高质量的模拟题。

规则:
1. 严格遵循 HSK 大纲词汇和语法范围，不超纲
2. 选择题提供 4 个选项，只有一个正确
3. 干扰项要合理（学生常犯错误），不要明显错误
4. 涉及 HSK 真实考试题型（选词填空、语序排列、完形填空等）
5. 返回 JSON 格式: { type, skill, level, difficulty, stem, options, correctAnswer, explanation }`;
```

**`lib/ai/difficulty-adapter.ts`** — 自适应算法
```typescript
// 简化版 Computerized Adaptive Testing (CAT)
// 基于 Rasch 模型的简化实现

export function calculateNextDifficulty(
  currentDifficulty: number,
  isCorrect: boolean,
  history: { difficulty: number; correct: boolean }[]
): number {
  // 步长: 正确则提高难度，错误则降低
  const step = 0.1;

  // 根据历史表现动态调整步长
  const recentCorrectRate = history.slice(-3).filter(h => h.correct).length / 3;
  const adjustedStep = step * (1 + (1 - recentCorrectRate)); // 连续错误加速降难度

  if (isCorrect) {
    return Math.min(1, currentDifficulty + step);
  } else {
    return Math.max(0, currentDifficulty - adjustedStep);
  }
}

// 预测 HSK 等级: 基于用户最终难度系数映射到 HSK 等级
export function predictHSKLevel(
  finalDifficulty: number,
  targetLevel: number
): number {
  // 简单映射: 难度系数 + 目标等级偏移
  const raw = Math.round(targetLevel - 2 + finalDifficulty * 4);
  return Math.max(1, Math.min(7, raw));
}
```

**`lib/ai/report-generator.ts`** — 报告生成
```typescript
export async function generateReport(diagnosisData: {
  targetLevel: number;
  predictedLevel: number;
  answers: { skill: string; correct: boolean; question: string }[];
  weaknesses: { skill: string; accuracy: number }[];
}) {
  const prompt = `根据以下 HSK 诊断数据，生成一份完整的学习报告。
包含:
1. 各技能详细分析（优势、薄弱点、具体表现）
2. 薄弱环节的针对性学习建议
3. 30 天的个性化备考计划（每天做什么、重点攻克什么）

诊断数据:
${JSON.stringify(diagnosisData, null, 2)}

报告格式要求:
- 按 "总评 → 各技能分析 → 学习建议 → 每日计划" 结构
- 每天计划包含: 学习内容、练习量（分钟）、重点考点
- 语气鼓励但有建设性`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: '你是 HSK 备考专家，擅长诊断分析并生成个性化学习方案。' },
      { role: 'user', content: prompt }
    ],
    response_format: { type: 'json_object' },
    temperature: 0.5,
  });

  return JSON.parse(response.choices[0].message.content!);
}
```

### Day 10-13：API + 前端联调

#### API Routes

|Route|方法|功能|鉴权|
|---|---|---|---|
|`/api/diagnose/start`|POST|开始诊断，返回第一题|否|
|`/api/diagnose/answer`|POST|提交答案，返回下一题|否|
|`/api/diagnose/result`|POST|诊断完成，返回免费报告|否|
|`/api/diagnose/report`|POST|生成付费完整版报告|Stripe 支付后|
|`/api/payment/create-checkout`|POST|创建 Stripe Checkout Session|否|
|`/api/webhook/stripe`|POST|Stripe 事件回调|Stripe Signature|

#### 诊断流程前端逻辑

```
用户选择目标等级 → POST /api/diagnose/start
    ↓
显示题目 → 用户作答 → POST /api/diagnose/answer
    ↓
继续下一题 (共 10 题, 自适应难度)
    ↓
第 10 题答完 → POST /api/diagnose/result
    ↓
显示免费报告 → 付费解锁完整版 ($4.99)
    ↓
支付成功 → POST /api/diagnose/report → 显示完整报告
```

#### 前端页面清单

|页面|路径|功能|
|---|---|---|
|Landing Page|`/`|产品介绍 + CTA 开始诊断|
|诊断页|`/diagnose`|逐题作答|
|免费报告页|`/report/free`|等级预测 + 一句话总结|
|付费报告页|`/report/full`|完整分析 + 学习计划|
|支付页|Stripe Checkout|嵌入或重定向|
|关于|`/about`|产品介绍|
|定价|`/pricing`|订阅方案|

### Day 14-16：支付接入

**策略**：
- 初期只接 Stripe（覆盖欧美 + 信用卡市场）
- 东南亚（越南 Momo、印尼 GoPay）用 Xendit 聚合支付
- 微信/支付宝找 AsiaBill 或 Airwallex 做二次开发

**步骤**：

1. 注册 Stripe 账号，获取 API Key
2. 创建 Products + Prices（诊断报告 $4.99、月度订阅 $14.99）
3. 实现 Checkout Session
4. 接入 Webhook 处理支付成功（开通权限、发送报告）

```typescript
// app/api/payment/create-checkout/route.ts
export async function POST(req: Request) {
  const { priceId, userId, email } = await req.json();

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    line_items: [{ price: priceId, quantity: 1 }],
    customer_email: email,
    metadata: { userId, type: 'diagnosis_report' },
    success_url: `${process.env.NEXT_PUBLIC_URL}/report/full?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.NEXT_PUBLIC_URL}/report/free`,
  });

  return NextResponse.json({ url: session.url });
}
```

### Day 17-18：邮件序列 + 留存

注册后自动邮件序列（用 Resend / SendGrid）：

|触发时机|邮件内容|目的|
|---|---|---|
|注册完成|「你的免费诊断报告已就绪」+ 报告链接|完成体验闭环|
|24h 未付费|「解锁完整版：你的薄弱环节分析与备考计划」|付费转化|
|付费后|「第 1 天学习计划 & 每日一题」|引导使用|
|付费后第 3 天|「你的学习进度 & 下一阶段建议」|留存|
|付费后第 7 天|「模考时间到！检测这周进步了多少」|续费驱动|

### Day 19-21：测试 + 修复 + 打磨

**测试清单**：

```
☐ 诊断流程从头到尾跑通（10 题 → 报告 → 支付 → 完整报告）
☐ 移动端适配（重点！海外用户大量使用手机）
☐ 题目质量抽样（每次生成看 10 题，确认无错误）
☐ Stripe 支付成功/失败/退款全流程
☐ 邮件发送正常
☐ 数据埋点（注册、诊断开始、诊断完成、支付、各步骤转化率）
☐ 错误处理（LLM 超时、支付失败降级）
```

---

## 阶段2：运营启动（Day 22-28）

### 获客矩阵

|渠道|预算/周|策略|
|---|---|---|
|Google Ads|$500|长尾关键词 + HSK 品牌词|
|TikTok 自然流量|$0|日更 1 条：AI 诊断过程、老外挑战、HSK 干货|
|Reddit|$0|r/ChineseLanguage, r/HSK 回复问题，引导至免费诊断|
|Quora|$0|回答 HSK 相关问题，置入链接（SEO + 直接流量）|
|SEO|$0|写 3 篇 HSK 备考文章（"HSK 5 备考攻略"、"AI 诊断有用吗"）|

### 数据看板

需要追踪的核心指标：

**流量层**：
- 落地页 UV / PV
- 访客来源分布
- 各渠道 CPA

**转化层**：
- Landing → 开始诊断转化率
- 诊断完成率
- 免费 → 付费转化率
- 付费 → 订阅转化率

**留存层**：
- Day 1 / Day 7 / Day 30 留存
- 付费用户的 30 天续费率

### Day 28 复盘检查

|指标|及格线|优秀线|
|---|---|---|
|MAU|500|2000+|
|付费用户|25+|100+|
|月收入|$375+|$1500+|
|免费→付费转化率|5%|10%+|
|诊断完成率|60%|80%+|

---

## 后续迭代规划（阶段2通过后）

### Sprint 1：口语陪练
- 集成 Whisper/Deepgram ASR
- 模拟 HSK 口试题型
- AI 实时评估发音 + 语法 + 流利度

### Sprint 2：写作批改
- HSK 写作题型逐句批改
- 错误分类（词汇/语法/逻辑）
- 示范范文 + 修改建议

### Sprint 3：全真模考
- 计时环境
- 完整试卷（听力 + 阅读 + 写作）
- 分数预估 + percentile ranking

### Sprint 4：家长/教师端
- 学习看板
- 薄弱环节自动预警
- AI 建议推送

---

## 财务预算（前 4 周）

|项目|金额|
|---|---|
|Google Ads (4 周)|$800|
|域名 + Vercel Pro|$25|
|OpenAI API (估算)|$200|
|Stripe 手续费|~3% + $0.30/笔|
|邮件服务 (Resend)|$0 (starter)|
|**总计**|**~$1,025**|

---

## 风险应急

|场景|预案|
|---|---|
|Google Ads CPA > $10|暂停付费投放，转内容营销|
|OpenAI API 延迟 > 5s|加 Streaming + 降级为预置题库|
|题目质量被投诉|增加「反馈此题」按钮 + 人工/模型双审核|
|Stripe 在东南亚支付成功率低|接入 Xendit 本地支付方法|
|竞争对手跟进|深耕 HSK 垂直场景 + 建立题目数据库护城河|
