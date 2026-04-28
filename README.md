# EchoHarbor 互动小说平台

一个基于 React + TypeScript + Supabase 的三页互动小说站点，包含:

- 首页: 产品名、slogan、小说展示卡片
- 小说详情页: 封面、完整简介、开始阅读按钮
- 故事阅读器: 场景顺序阅读、上一页/下一页、最终结束画面

## 1. 安装依赖

```bash
npm install
```

## 2. 配置 Supabase

1. 在 Supabase 创建项目
2. 在 SQL Editor 执行 [supabase/schema.sql](supabase/schema.sql)
3. 复制环境变量模板:

```bash
cp .env.example .env
```

4. 在 `.env` 填入你的项目信息:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## 3. 启动项目

```bash
npm run dev
```

如需单独检查类型:

```bash
npm run typecheck
```

默认路由:

- `/` 首页
- `/novels/:novelId` 小说详情页
- `/reader/:novelId` 阅读器

## 数据说明

故事数据由 Supabase 数据库提供，前端通过 `@supabase/supabase-js` 读取，不在 React 代码中硬编码。
