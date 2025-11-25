# 好客旅遊業帳務管理系統

一個基於 Next.js 14+ 的現代化旅遊業帳務管理系統，用於取代傳統的 Excel 作業流程。

## 技術棧

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + Shadcn UI
- **Database**: Supabase (PostgreSQL)
- **ORM**: Prisma
- **Icons**: Lucide React
- **Date Utilities**: date-fns

## 功能模組

- ✅ 客戶管理
- ✅ 價格管理
- ✅ 日報表輸入
- ✅ 自動產生對帳單

## 開始使用

### 1. 安裝依賴

```bash
npm install
```

### 2. 環境變數設定

創建 `.env` 文件並填入以下變數：

```env
# Database
DATABASE_URL="postgresql://user:password@host:port/database?schema=public"

# Supabase
NEXT_PUBLIC_SUPABASE_URL="your-supabase-project-url"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-supabase-anon-key"
```

### 3. 初始化資料庫

```bash
# 生成 Prisma Client
npm run db:generate

# 推送 schema 到資料庫
npm run db:push

# 或使用遷移
npm run db:migrate
```

### 4. 啟動開發伺服器

```bash
npm run dev
```

開啟 [http://localhost:3000](http://localhost:3000) 查看結果。

## 專案結構

```
haoketravelbusiness/
├── app/                    # Next.js App Router 頁面
│   ├── layout.tsx         # 根布局
│   ├── page.tsx           # 首頁
│   ├── customers/         # 客戶管理
│   ├── prices/            # 價格管理
│   ├── reports/           # 日報表
│   └── statements/        # 對帳單
├── components/            # React 組件
│   └── ui/                # Shadcn UI 組件
├── lib/                   # 工具函數和配置
│   ├── prisma.ts         # Prisma Client
│   ├── supabase.ts       # Supabase Client
│   └── utils.ts          # 工具函數
├── prisma/                # Prisma 配置
│   └── schema.prisma     # 資料庫模型定義
└── public/                # 靜態資源
```

## 資料庫模型

系統包含以下主要模型：

- **Customer**: 客戶資料
- **Price**: 價格項目
- **DailyReport**: 日報表
- **Statement**: 對帳單
- **StatementItem**: 對帳單項目

詳細定義請參考 `prisma/schema.prisma`。

## 開發指令

- `npm run dev` - 啟動開發伺服器
- `npm run build` - 建置生產版本
- `npm run start` - 啟動生產伺服器
- `npm run lint` - 執行 ESLint
- `npm run db:generate` - 生成 Prisma Client
- `npm run db:push` - 推送 schema 到資料庫
- `npm run db:studio` - 開啟 Prisma Studio
- `npm run db:migrate` - 執行資料庫遷移

## 授權

私有專案

