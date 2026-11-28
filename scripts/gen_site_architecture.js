// ============================================================================
// gen_site_architecture.js — معماری و نحوه‌ی ساخت سایت شخصی — rev7
// ============================================================================
// خروجی: download/معماری-سایت-و-نحوه-ساخت-rev7.docx
// محتوا: ۱۴ فصل با مثال‌های فراوان از کد واقعی پروژه
// ============================================================================
const {
  Document, Packer, Paragraph, TextRun, Header, Footer,
  AlignmentType, HeadingLevel, PageNumber, PageBreak,
  Table, TableRow, TableCell, WidthType, BorderStyle, ShadingType,
  LevelFormat,
} = require("docx");
const fs = require("fs");
const path = require("path");

// ---------- Palette ----------
const P = {
  primary:   "0F3D5C",
  accent:    "C8963E",
  body:      "1A1A1A",
  subtle:    "5A6878",
  rule:      "C8963E",
  bgSoft:    "F4EFE3",
  border:    "D9CDB4",
  code:      "F4F1EA",
  codeBorder:"D9CDB4",
  codeAccent:"C8963E",
};
const c = (h) => h.replace("#", "");

// ---------- Font helpers ----------
function runFa(text, opts = {}) {
  return new TextRun({
    text,
    rightToLeft: true,
    font: { ascii: "Vazirmatn", eastAsia: "Vazirmatn", hAnsi: "Vazirmatn", cs: "Vazirmatn" },
    size: opts.size ?? 22,
    color: opts.color ?? c(P.body),
    bold: opts.bold ?? false,
    italics: opts.italics ?? false,
  });
}

function paraFa(text, opts = {}) {
  const runs = Array.isArray(text)
    ? text
    : [runFa(text, { size: opts.size, color: opts.color, bold: opts.bold, italics: opts.italics })];
  return new Paragraph({
    bidirectional: true,
    alignment: opts.alignment ?? AlignmentType.JUSTIFIED,
    spacing: { line: 312, before: opts.before ?? 0, after: opts.after ?? 100 },
    indent: opts.indent ?? { firstLine: 360 },
    children: runs,
  });
}

function heading(text, level = HeadingLevel.HEADING_1, opts = {}) {
  const sizeMap = {
    [HeadingLevel.HEADING_1]: 36,
    [HeadingLevel.HEADING_2]: 30,
    [HeadingLevel.HEADING_3]: 26,
  };
  return new Paragraph({
    bidirectional: true,
    heading: level,
    alignment: AlignmentType.RIGHT,
    spacing: {
      before: level === HeadingLevel.HEADING_1 ? 480 : 280,
      after: 160,
      line: 312,
    },
    children: [new TextRun({
      text,
      rightToLeft: true,
      bold: true,
      color: c(P.primary),
      size: sizeMap[level] || 24,
      font: { ascii: "Vazirmatn", eastAsia: "Vazirmatn", hAnsi: "Vazirmatn", cs: "Vazirmatn" },
    })],
  });
}

// Code block with line numbers
function codeBlock(text, lang = "") {
  const lines = text.split("\n");
  return lines.map((line, i) => new Paragraph({
    bidirectional: false,
    alignment: AlignmentType.LEFT,
    spacing: { line: 260, before: 0, after: 0 },
    indent: { left: 240, right: 240 },
    shading: { type: ShadingType.CLEAR, fill: c(P.code), color: "auto" },
    border: i === 0 ? {
      top:    { style: BorderStyle.SINGLE, size: 4, color: c(P.codeBorder) },
      left:   { style: BorderStyle.SINGLE, size: 12, color: c(P.codeAccent) },
      right:  { style: BorderStyle.SINGLE, size: 4, color: c(P.codeBorder) },
    } : i === lines.length - 1 ? {
      bottom: { style: BorderStyle.SINGLE, size: 4, color: c(P.codeBorder) },
      left:   { style: BorderStyle.SINGLE, size: 12, color: c(P.codeAccent) },
      right:  { style: BorderStyle.SINGLE, size: 4, color: c(P.codeBorder) },
    } : {
      left:   { style: BorderStyle.SINGLE, size: 12, color: c(P.codeAccent) },
      right:  { style: BorderStyle.SINGLE, size: 4, color: c(P.codeBorder) },
    },
    children: [new TextRun({
      text: line || " ",
      font: { ascii: "Consolas", hAnsi: "Consolas", cs: "Consolas" },
      size: 18,
      color: "1F2937",
    })],
  }));
}

function callout(title, lines, kind = "info") {
  const colorMap = {
    info:   { bg: "EFF6FF", bd: "2563EB", title: "1E40AF", icon: "ℹ️" },
    ok:     { bg: "ECFDF5", bd: "059669", title: "065F46", icon: "✅" },
    warn:   { bg: "FFFBEB", bd: "D97706", title: "92400E", icon: "⚠️" },
    danger: { bg: "FEF2F2", bd: "DC2626", title: "991B1B", icon: "🚨" },
  };
  const m = colorMap[kind] || colorMap.info;
  const cells = [
    new TableCell({
      width: { size: 100, type: WidthType.PERCENTAGE },
      shading: { type: ShadingType.CLEAR, fill: m.bg, color: "auto" },
      margins: { top: 160, bottom: 160, left: 240, right: 240 },
      borders: {
        top:    { style: BorderStyle.SINGLE, size: 4, color: m.bd },
        bottom: { style: BorderStyle.SINGLE, size: 4, color: m.bd },
        left:   { style: BorderStyle.SINGLE, size: 24, color: m.bd },
        right:  { style: BorderStyle.SINGLE, size: 4, color: m.bd },
      },
      children: [
        new Paragraph({
          bidirectional: true,
          alignment: AlignmentType.RIGHT,
          spacing: { line: 312, after: 80 },
          children: [new TextRun({
            text: `${m.icon}  ${title}`,
            rightToLeft: true,
            bold: true,
            color: m.title,
            size: 24,
            font: { ascii: "Vazirmatn", hAnsi: "Vazirmatn", cs: "Vazirmatn" },
          })],
        }),
        ...lines.map(line => new Paragraph({
          bidirectional: true,
          alignment: AlignmentType.RIGHT,
          spacing: { line: 312, after: 40 },
          children: [new TextRun({
            text: line,
            rightToLeft: true,
            color: c(P.body),
            size: 22,
            font: { ascii: "Vazirmatn", hAnsi: "Vazirmatn", cs: "Vazirmatn" },
          })],
        })),
      ],
    }),
  ];
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [new TableRow({ cantSplit: true, children: cells })],
  });
}

function spacer(after = 120) {
  return new Paragraph({
    bidirectional: true,
    spacing: { before: 0, after },
    children: [new TextRun({ text: "" })],
  });
}

// Two-column table for stat blocks
function statTable(rows) {
  const cells = rows.map(([k, v]) => new TableRow({
    cantSplit: true,
    children: [
      new TableCell({
        width: { size: 60, type: WidthType.PERCENTAGE },
        shading: { type: ShadingType.CLEAR, fill: "F4EFE3", color: "auto" },
        margins: { top: 100, bottom: 100, left: 200, right: 200 },
        children: [new Paragraph({
          bidirectional: true,
          alignment: AlignmentType.RIGHT,
          children: [runFa(k, { bold: true, color: P.primary, size: 24 })],
        })],
      }),
      new TableCell({
        width: { size: 40, type: WidthType.PERCENTAGE },
        margins: { top: 100, bottom: 100, left: 200, right: 200 },
        children: [new Paragraph({
          alignment: AlignmentType.LEFT,
          children: [new TextRun({
            text: v, font: { ascii: "Consolas", hAnsi: "Consolas" }, size: 22, color: c(P.accent), bold: true,
          })],
        })],
      }),
    ],
  }));
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: cells,
  });
}

// ---------- Cover ----------
function buildCover() {
  return [
    new Paragraph({
      bidirectional: true,
      alignment: AlignmentType.CENTER,
      spacing: { before: 1800, after: 200 },
      children: [new TextRun({
        text: "معماری سایت و نحوه‌ی ساخت",
        rightToLeft: true,
        bold: true,
        color: c(P.primary),
        size: 60,
        font: { ascii: "Vazirmatn", hAnsi: "Vazirmatn", cs: "Vazirmatn" },
      })],
    }),
    new Paragraph({
      bidirectional: true,
      alignment: AlignmentType.CENTER,
      spacing: { after: 360 },
      children: [new TextRun({
        text: "سایت شخصی احسان مراد — rev7",
        rightToLeft: true,
        color: c(P.accent),
        size: 32,
        font: { ascii: "Vazirmatn", hAnsi: "Vazirmatn", cs: "Vazirmatn" },
      })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 480 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 18, color: c(P.accent), space: 1 } },
      children: [new TextRun({ text: "" })],
    }),
    new Paragraph({
      bidirectional: true,
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
      children: [new TextRun({
        text: "راهنمای فنی توسعه‌دهنده — با مثال‌های فراوان از کد واقعی",
        rightToLeft: true,
        italics: true,
        color: c(P.subtle),
        size: 26,
        font: { ascii: "Vazirmatn", hAnsi: "Vazirmatn", cs: "Vazirmatn" },
      })],
    }),
    new Paragraph({
      bidirectional: true,
      alignment: AlignmentType.CENTER,
      spacing: { after: 720 },
      children: [new TextRun({
        text: "ehsanmorad.ir  •  ehsan-morad.ir  •  ehsanmorad.id.ir",
        color: c(P.subtle),
        size: 22,
        font: { ascii: "Vazirmatn", hAnsi: "Vazirmatn", cs: "Vazirmatn" },
      })],
    }),
    statTable([
      ["نسخه‌ی فعلی",                  "v1.0 rev7"],
      ["تعداد خط کد (src/)",          "19,769"],
      ["تعداد API route",              "31"],
      ["تعداد کامپوننت React",         "22"],
      ["تعداد جدول دیتابیس",           "24"],
      ["فریم‌ورک اصلی",                "Next.js 16"],
      ["زبان",                          "TypeScript 5"],
      ["دیتابیس",                       "SQLite + Prisma 6.11"],
      ["رمز پیش‌فرض ادمین",            "admin / admin"],
    ]),
    spacer(240),
    new Paragraph({
      bidirectional: true,
      alignment: AlignmentType.CENTER,
      spacing: { before: 400, after: 0 },
      children: [new TextRun({
        text: "تاریخ: ۱۴۰۵/۰۹/۰۸ — انتشار rev7",
        rightToLeft: true,
        color: c(P.subtle),
        size: 20,
        italics: true,
        font: { ascii: "Vazirmatn", hAnsi: "Vazirmatn", cs: "Vazirmatn" },
      })],
    }),
  ];
}

// ---------- Body ----------
const bodyChildren = [];

// ============================ فصل ۱ ============================
bodyChildren.push(
  heading("فصل ۱ — نگاه کلی به پروژه", HeadingLevel.HEADING_1),
  paraFa("این سند، معماری کامل سایت شخصی احسان مراد را با جزئیات فنی و مثال‌های فراوان از کد واقعی توضیح می‌دهد. هدف این است که هر توسعه‌دهنده‌ای با خواندن این سند بتواند کد را درک کند، تغییر بدهد و قابلیت جدید اضافه کند. سند بر اساس نسخه‌ی rev7 نوشته شده است."),

  heading("۱.۱. چرا این سایت ساخته شد؟", HeadingLevel.HEADING_2),
  paraFa("سایت شخصی احسان مراد یک پلتفرم چندمنظوره است که همزمان چند کار انجام می‌دهد: ۱) معرفی شخصی و رزومه، ۲) نمایش مهارت‌ها و تجهیزات آزمایشگاهی، ۳) چت زنده با بازدیدکنندگان (با هوش مصنوعی)، ۴) فرم تماس، ۵) آرشیو مقالات و کتاب‌ها و آموزش‌ها، ۶) پنل ادمین کامل برای مدیریت محتوا بدون نیاز به کدنویسی."),
  paraFa("این سایت با هدف استقلال کامل از سرویس‌های خارجی طراحی شده است. به این معنا که صاحب سایت می‌تواند روی هر سرور مجازی (VPS) با حداقل ۱ گیگابایت RAM، آن را نصب کند و بدون وابستگی به هیچ پلتفرم دیگری اجرا کند. همه‌چیز در دیتابیس SQLite ذخیره می‌شود و هیچ سرویس مدیریت‌شده‌ای لازم نیست."),

  heading("۱.۲. پشته‌ی فناوری (Tech Stack)", HeadingLevel.HEADING_2),
  statTable([
    ["فریم‌ورک",          "Next.js 16 (App Router, standalone build)"],
    ["زبان",              "TypeScript 5.x — strict mode"],
    ["UI",                "React 19 + Tailwind CSS 4"],
    ["دیتابیس",           "SQLite (WAL mode)"],
    ["ORM",               "Prisma 6.11"],
    ["هش رمز",            "bcryptjs 3.x (cost 12)"],
    ["سرور",              "Node.js 20+ (standalone server.js)"],
    ["پروکسی معکوس",      "Nginx 1.26"],
    ["HTTPS",             "certbot (Let's Encrypt)"],
    ["فرآیند",            "systemd (user: ehsan, non-root)"],
    ["پشتیبان‌گیری",      "cron + tar (هر شب ۳ بامداد)"],
    ["کنترل نسخه",        "Git + GitHub (ldrcoir/ehsan-site)"],
  ]),

  heading("۱.۳. ساختار پوشه‌ها", HeadingLevel.HEADING_2),
  ...codeBlock(`my-project/
├── src/
│   ├── app/                       # Next.js App Router
│   │   ├── page.tsx              # صفحه اصلی (1161 خط)
│   │   ├── layout.tsx            # Layout اصلی
│   │   ├── user-login/           # صفحه ورود ادمین
│   │   ├── user-dashboard/       # پنل ادمین (12 تب)
│   │   ├── clips/                # صفحه‌ی کلیپ‌ها
│   │   ├── api/                  # 31 API route
│   │   │   ├── contact/route.ts  # فرم تماس (256 خط)
│   │   │   ├── chat/route.ts     # چت AI (432 خط)
│   │   │   ├── admin/            # مسیرهای ادمین
│   │   │   ├── maintenance/      # کانال نگهداری
│   │   │   ├── bale/webhook/     # وب‌هوک Bale
│   │   │   └── telegram/webhook/ # وب‌هوک Telegram
│   │   ├── rss.xml/route.ts      # فید RSS
│   │   └── sitemap.xml/route.ts  # نقشه‌ی سایت
│   ├── components/                # 22 کامپوننت React
│   │   ├── InteractiveTerminal.tsx
│   │   ├── RealOscilloscope.tsx
│   │   ├── SignalLab.tsx
│   │   ├── ChatSection.tsx
│   │   ├── ContentManager.tsx
│   │   ├── ThemeBuilder.tsx
│   │   └── ...
│   ├── lib/                       # ماژول‌های مشترک
│   │   ├── db.ts                 # اتصال Prisma (82 خط)
│   │   ├── admin-auth.ts         # احراز هویت ادمین (137 خط)
│   │   ├── access-auth.ts        # session + bcrypt
│   │   ├── rbac.ts               # نقش‌ها و دسترسی‌ها (94 خط)
│   │   ├── security.ts           # IP block + لاگ
│   │   ├── ip.ts                 # استخراج IP امن
│   │   ├── ssrf.ts               # حفاظت SSRF
│   │   ├── providers.ts          # providerهای AI
│   │   ├── bale.ts               # ربات Bale
│   │   ├── telegram.ts           # ربات Telegram
│   │   └── settings.ts           # SiteSetting helper
│   └── middleware.ts             # امنیت جهانی (386 خط)
├── prisma/schema.prisma          # 24 مدل دیتابیس (448 خط)
├── scripts/                      # اسکریپت‌های سرور
├── public/                       # فایل‌های static
├── install.sh                    # نصب‌کننده (937 خط)
├── nginx-ehsanmorad.conf         # کانفیگ Nginx (180 خط)
├── package.json
├── next.config.ts
└── tsconfig.json`),
  spacer(80),

  callout("نکته‌ی کلیدی", [
    "تمام کد با کامنت فارسی نوشته شده است — هر تابع، هر تغییر مهم و هر رفع باگ.",
    "این یک تصمیم آگاهی بود تا صاحب سایت (که فارسی‌زبان است) بتواند کد را بخواند و درک کند.",
    "کامنت‌ها شامل دلیل تصمیمات طراحی هم هستند، نه فقط توضیح «چه می‌کند».",
  ], "info"),
);

// ============================ فصل ۲ ============================
bodyChildren.push(
  heading("فصل ۲ — معماری سه‌لایه", HeadingLevel.HEADING_1),
  paraFa("سایت از سه لایه‌ی منطقی تشکیل شده است که هر کدام مسئولیت مشخصی دارد. این جداسازی باعث می‌شود تغییر در یک لایه روی بقیه اثر نگذارد."),

  heading("۲.۱. لایه‌ی نمایش (Presentation Layer)", HeadingLevel.HEADING_2),
  paraFa("کامپوننت‌های React در پوشه‌ی  src/components/  و صفحات در  src/app/ . این لایه فقط داده را نمایش می‌دهد و با API صحبت می‌کند. هیچ دسترسی مستقیمی به دیتابیس ندارد. کامپوننت‌ها با Tailwind CSS استایل می‌گیرند و تم از دیتابیس خوانده می‌شود (به‌صورت dynamic)."),

  heading("۲.۲. لایه‌ی منطق (Business Logic Layer)", HeadingLevel.HEADING_2),
  paraFa("API routeها در  src/app/api/  و ماژول‌های مشترک در  src/lib/ . این لایه احراز هویت، اعتبارسنجی، نرخ محدودیت، CSRF protection و ارتباط با دیتابیس را مدیریت می‌کند. هر route فقط یک کار انجام می‌دهد (اصل Single Responsibility)."),

  heading("۲.۳. لایه‌ی داده (Data Layer)", HeadingLevel.HEADING_2),
  paraFa("Prisma ORM روی SQLite. فایل  prisma/schema.prisma  تک منبع حقیقت برای ساختار دیتابیس است. ماژول  src/lib/db.ts  یک نمونه‌ی singleton از PrismaClient می‌سازد و WAL mode را فعال می‌کند."),

  ...codeBlock(`// src/lib/db.ts — اتصال singleton به SQLite
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function createPrismaClient(): PrismaClient {
  const client = new PrismaClient({
    datasources: {
      db: { url: sqliteUrl },  // file:/path/to/db?connection_limit=1&busy_timeout=5000
    },
  })
  // WAL — خواندن‌ها موازی می‌شوند، نوشتن‌ها سریال
  client.$executeRawUnsafe('PRAGMA journal_mode=WAL;').catch(() => {})
  client.$executeRawUnsafe('PRAGMA synchronous=NORMAL;').catch(() => {})
  return client
}

// Singleton — در development از globalThis استفاده می‌کنیم تا
// hot-reload چندین connection نسازد
export const db = globalForPrisma.prisma ?? createPrismaClient()
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db`),

  callout("چرا SQLite؟", [
    "SQLite یک فایل است — بک‌آپ‌گیری با کپی فایل انجام می‌شود (cp custom.db backup.db).",
    "بدون سرور جداگانه — نصب و راه‌اندازی ندارد.",
    "برای سایت با ترافیک متوسط (تا ۱۰۰۰ بازدید در ساعت) کاملاً کافی است.",
    "WAL mode همزمانی خواندن/نوشتن را حل می‌کند.",
    "cost: 0 — هیچ هزینه‌ی ابری ندارد.",
  ], "ok"),
);

// ============================ فصل ۳ ============================
bodyChildren.push(
  heading("فصل ۳ — دیتابیس و Prisma", HeadingLevel.HEADING_1),
  paraFa("دیتابیس سایت از ۲۴ جدول تشکیل شده است که در  prisma/schema.prisma  تعریف شده‌اند. در این فصل مهم‌ترین جدول‌ها و روابطشان را می‌بینیم."),

  heading("۳.۱. جدول‌های اصلی", HeadingLevel.HEADING_2),
  ...codeBlock(`// prisma/schema.prisma — بخش‌های کلیدی

model ContactMessage {
  id        String   @id @default(cuid())
  name      String
  email     String
  message   String
  ip        String?
  userAgent String?
  status    String   @default("new") // new | read | replied | archived
  createdAt DateTime @default(now())
  replies   MessageReply[]
  notes     MessageNote[]
  tags      MessageTagRelation[]

  @@index([createdAt])   // مرتب‌سازی بر اساس تاریخ
  @@index([email])       // جستجوی پیام‌های یک نفر
  @@index([status])      // فیلتر پیام‌های جدید/خوانده‌شده
}

model ChatSession {
  id        String   @id @default(cuid())
  visitorId String                    // شناسه‌ی بازدیدکننده (localStorage)
  ip        String?
  userAgent String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  messages  ChatMessage[]

  @@index([createdAt])
  @@index([visitorId])
}

model ChatMessage {
  id        String   @id @default(cuid())
  sessionId String
  role      String   // "user" | "assistant"
  content   String
  createdAt DateTime @default(now())
  session   ChatSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)

  @@index([sessionId])
  @@index([createdAt])
  @@index([sessionId, createdAt])  // polling چت — ترکیبی
}

model AccessUser {
  id                  String   @id @default(cuid())
  username            String   @unique
  passwordHash        String                       // bcrypt cost 12
  displayName         String
  role                String   @default("user")    // owner | admin | user
  permissions         String?                      // CSV: "messages,clips,content"
  active              Boolean  @default(true)
  loginCount          Int      @default(0)
  sessionsValidAfter  DateTime?                    // با تغییر رمز، sessionهای قدیمی باطل
  lastLoginAt         DateTime?
  // محدودیت دسترسی زمانی
  expiresAt           DateTime?
  allowedDays         String?                      // CSV: "1,3,5" (یکشنبه/سه‌شنبه/...)
  allowedHourStart    Int?
  allowedHourEnd      Int?
  createdAt           DateTime @default(now())
  updatedAt           DateTime @updatedAt

  @@index([active])
}

model SiteSetting {
  key       String   @id          // name_fa, tagline_en, bale_enabled, ...
  value     String
  updatedAt DateTime @updatedAt
}

model SiteText {
  key       String   @id          // home_title, about_body, ai.system_prompt, ...
  valueFa   String?
  valueEn   String?
  valueDe   String?
  updatedAt DateTime @updatedAt
}

model AiProvider {
  id        String   @id @default(cuid())
  name      String                    // openai | anthropic | groq | openrouter | ollama
  label     String
  apiKey    String?                   // plaintext — حفاظت با chmod 600 روی db
  baseUrl   String?                   // برای Ollama و custom
  model     String                    // gpt-4o-mini, claude-3.5-sonnet, ...
  enabled   Boolean  @default(false)
  priority  Int      @default(0)      // ترتیب fallback
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([enabled, priority])
}`),

  heading("۳.۲. جدول‌های CRM", HeadingLevel.HEADING_2),
  paraFa("پیام‌های تماس با تگ و یادداشت مدیریت می‌شوند. این ساختار CRM سبک است که ادمین می‌تواند پیام‌ها را دسته‌بندی کند و یادداشت خصوصی روی هر کدام بنویسد."),
  ...codeBlock(`model MessageTag {
  id        String   @id @default(cuid())
  name      String   @unique
  color     String   @default("#00ff41")
  createdAt DateTime @default(now())
  messages  MessageTagRelation[]
}

// جدول پیوستgaardn (junction) — هر پیام می‌تواند چند تگ داشته باشد
model MessageTagRelation {
  messageId String
  tagId     String
  message   ContactMessage @relation(fields: [messageId], references: [id], onDelete: Cascade)
  tag       MessageTag      @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([messageId, tagId])  // کلید ترکیبی
}

model MessageNote {
  id        String   @id @default(cuid())
  messageId String
  note      String
  createdAt DateTime @default(now())
  message   ContactMessage @relation(fields: [messageId], references: [id], onDelete: Cascade)

  @@index([messageId])
}

model MessageReply {
  id        String   @id @default(cuid())
  messageId String
  reply     String
  createdAt DateTime @default(now())
  message   ContactMessage @relation(fields: [messageId], references: [id], onDelete: Cascade)

  @@index([messageId])
}`),

  heading("۳.۳. جدول‌های امنیتی", HeadingLevel.HEADING_2),
  ...codeBlock(`model BlockedIp {
  ip        String   @id
  reason    String?
  expiresAt DateTime?                  // null = دائمی
  createdAt DateTime @default(now())
}

model SecurityLog {
  id        String   @id @default(cuid())
  type      String                     // login_failed, captcha_failed, ip_blocked, ...
  ip        String?
  detail    String?
  createdAt DateTime @default(now())

  @@index([type])
  @@index([ip])
  @@index([createdAt])
  @@index([type, ip, createdAt])       // query: همه‌ی رویدادهای یک IP در یک ساعت
}

model AccessLog {
  id        String   @id @default(cuid())
  userId    String?
  action    String                     // login, logout, content_update, ...
  ip        String?
  detail    String?
  createdAt DateTime @default(now())

  @@index([userId])
  @@index([createdAt])
  @@index([action])
  @@index([userId, createdAt])
}`),

  callout("چرا همه‌چیز در دیتابیس؟", [
    "هیچ فایل کانفیگ خارجی برای محتوا نیست — همه‌چیز از پنل ادمین قابل تغییر است.",
    "تم، فونت، منو، متن‌ها، کلیپ‌ها، تجهیزات — همگی در SiteSetting/SiteText/NavItem ذخیره می‌شوند.",
    "بک‌آپ‌گیری فقط با کپی فایل SQLite انجام می‌شود.",
    "انتقال به سرور جدید فقط با import کردن دیتابیس است.",
  ], "ok"),
);

// ============================ فصل ۴ ============================
bodyChildren.push(
  heading("فصل ۴ — احراز هویت و RBAC", HeadingLevel.HEADING_1),
  paraFa("سیستم احراز هویت سایت سه نقش دارد: owner (مالک)، admin (مدیر)، user (کاربر محدود). این سلسله‌مراتب در  src/lib/rbac.ts  تعریف شده است."),

  heading("۴.۱. نقش‌ها و سلسله‌مراتب", HeadingLevel.HEADING_2),
  ...codeBlock(`// src/lib/rbac.ts — تک منبع حقیقت نقش‌ها

export const ROLES = {
  OWNER: "owner",   // مالک سایت — فقط از install.sh ساخته می‌شود
  ADMIN: "admin",   // مدیر منصوب — هر کاری می‌کند به‌جز مدیریت owner
  USER:  "user",    // کاربر محدود — فقط تب‌های واگذارشده
} as const;

// نقش‌های ارشد — دسترسی کامل پنل
export function isElevated(role: string | undefined | null): boolean {
  return role === ROLES.OWNER || role === ROLES.ADMIN;
}

// تب‌هایی که به user واگذار می‌شوند — لیست بسته
export const GRANTABLE_TABS = new Set([
  "messages", "clips", "content", "text", "nav", "themes",
]);

// تب‌های حساس (users, settings, stats, security, providers, email, chat)
// هرگز به user واگذار نمی‌شوند — فقط owner/admin

export function canManageTarget(requesterRole: string, targetRole: string): boolean {
  if (requesterRole === ROLES.OWNER) return true;
  if (requesterRole === ROLES.ADMIN) return targetRole === ROLES.USER;
  return false;
}`),

  heading("۴.۲. session token با HMAC", HeadingLevel.HEADING_2),
  paraFa("session token به‌صورت یک cookie امضا‌شده با HMAC-SHA256 است. فرمت token: base64(userId.expiresAt.pwTag.signature). pwTag ده کاراکتر اول sha256(passwordHash) است — یعنی session به رمز عبور گره خورده. با تغییر رمز، تمام sessionهای قبلی خودکار باطل می‌شوند (بدون نیاز به فیلد اضافه در دیتابیس)."),
  ...codeBlock(`// src/lib/access-auth.ts

// salt rounds = 12 — یعنی 2^12 = 4096 دور hashing
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// pwTag — session را به passwordHash گره می‌زند
export function pwTagOf(passwordHash: string): string {
  return crypto.createHash("sha256")
    .update(passwordHash)
    .digest("hex")
    .slice(0, 10);
}

// ساخت session token — فرمت: base64(userId.expiresAt.pwTag.HMAC(...))
export function createSessionToken(userId: string, passwordHash: string): string {
  const expiresAt = Date.now() + SESSION_DURATION_MS;  // 24 ساعت
  const payload = \`\${userId}.\${expiresAt}.\${pwTagOf(passwordHash)}\`;
  const sig = hmac(payload);  // HMAC-SHA256 با SESSION_SECRET
  return Buffer.from(\`\${payload}.\${sig}\`).toString("base64");
}`),

  heading("۴.۳. بررسی session در middleware", HeadingLevel.HEADING_2),
  paraFa("Middleware قبل از رسیدن به صفحه، session cookie را با HMAC واقعی بررسی می‌کند. این کار در Edge runtime انجام می‌شود (سریع، بدون نیاز به دیتابیس)."),
  ...codeBlock(`// src/middleware.ts — بررسی session با crypto.subtle (Edge runtime)

async function hasValidSession(cookieHeader: string): Promise<boolean> {
  if (!cookieHeader) return false;
  const cookies = Object.fromEntries(
    cookieHeader.split(";").map(c => {
      const [k, ...v] = c.trim().split("=");
      return [k, v.join("=")];
    })
  );
  const token = cookies["access_session"];
  if (!token) return false;

  // fail-closed: بدون secret قوی، هیچ توکنی قبول نمی‌شود
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) return false;

  try {
    const decoded = atob(decodeURIComponent(token));
    const parts = decoded.split(".");
    if (parts.length !== 4) return false;  // userId.expiresAt.pwTag.sig

    const [userId, expiresAtStr, pwTag, sig] = parts;
    const expiresAt = parseInt(expiresAtStr, 10);
    if (isNaN(expiresAt) || Date.now() > expiresAt) return false;
    if (!/^[0-9a-f]{10}$/.test(pwTag)) return false;
    if (!/^[0-9a-f]{64}$/.test(sig)) return false;  // HMAC-SHA256 hex

    // verify HMAC با crypto.subtle (Edge-compatible)
    const key = await crypto.subtle.importKey(
      "raw",
      sessionEncoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );
    return await crypto.subtle.verify(
      "HMAC", key,
      hexToBytes(sig),
      sessionEncoder.encode(\`\${userId}.\${expiresAt}.\${pwTag}\`)
    );
  } catch {
    return false;
  }
}`),

  heading("۴.۴. checkAdminAuth — گارد API routeها", HeadingLevel.HEADING_2),
  ...codeBlock(`// src/lib/admin-auth.ts

export async function checkAdminAuth(
  request: Request,
  requiredTab?: string  // اختیاری — برای تب‌های واگذارشدنی
): Promise<{ ok: boolean; userId?: string; role?: string }> {
  try {
    const session = getSessionFromRequest(request);
    if (!session) return { ok: false };

    const user = await db.accessUser.findUnique({
      where: { id: session.userId }
    });
    if (!user || !user.active) return { ok: false };

    // pwTag باید با hash فعلی بخواند — با تغییر رمز، session باطل
    if (!pwTagMatches(pwTagOf(user.passwordHash), session.pwTag)) {
      return { ok: false };
    }

    // session revocation — توکن‌های قبل از logout رد می‌شوند
    if (user.sessionsValidAfter &&
        session.expiresAt - SESSION_DURATION_MS < user.sessionsValidAfter.getTime()) {
      return { ok: false };
    }

    // بررسی انقضا + ساعت/روز مجاز
    const schedule = checkScheduleWindow(user);
    if (!schedule.ok) return { ok: false };

    // owner و admin دسترسی کامل دارند
    if (isElevated(user.role)) {
      return { ok: true, userId: user.id, role: user.role };
    }

    // user — فقط اگر permission آن تب را داشته باشد
    if (requiredTab &&
        GRANTABLE_TABS.has(requiredTab) &&
        user.permissions?.split(",").map(p => p.trim()).includes(requiredTab)) {
      return { ok: true, userId: user.id, role: "user" };
    }

    return { ok: false };
  } catch {
    return { ok: false };
  }
}`),

  callout("امنیت session", [
    "pwTag باعث می‌شود تغییر رمز، تمام sessionهای قدیمی را باطل کند.",
    "sessionsValidAfter مکانیزم دوم است — logout صریح هم sessionها را باطل می‌کند.",
    "HMAC-SHA256 با secret حداقل ۳۲ کاراکتری — در برابر جعل امن است.",
    "fail-closed: اگر secret ضعیف یا غایب باشد، هیچ توکنی قبول نمی‌شود.",
  ], "ok"),
);

// ============================ فصل ۵ ============================
bodyChildren.push(
  heading("فصل ۵ — امنیت چندلایه", HeadingLevel.HEADING_1),
  paraFa("امنیت سایت در ۸ لایه پیاده‌سازی شده است. هر لایه یک خط دفاعی است که اگر لایه‌ی قبل شکست بخورد، لایه‌ی بعد جلوی حمله را می‌گیرد."),

  heading("۵.۱. لایه‌ی ۱ — Middleware (Edge)", HeadingLevel.HEADING_2),
  paraFa("اولین خط دفاعی. در هر درخواست اجرا می‌شود و قبل از رسیدن به route، کارهای زیر را انجام می‌دهد:"),
  paraFa("• بررسی session برای مسیرهای ادمین (بدون session → redirect به login).", { indent: { firstLine: 0 } }),
  paraFa("• CSRF protection — بررسی Origin در POST/PUT/DELETE.", { indent: { firstLine: 0 } }),
  paraFa("• Rate limiting per-path — مثلاً login: ۵ درخواست در ۱۵ دقیقه.", { indent: { firstLine: 0 } }),
  paraFa("• Body limit ۱MB + بلاک chunked encoding.", { indent: { firstLine: 0 } }),
  paraFa("• Security headers (CSP, HSTS, X-Frame-Options, ...).", { indent: { firstLine: 0 } }),
  ...codeBlock(`// src/middleware.ts — rate limit per-path

const RATE_LIMIT_PATHS: Record<string, { max: number; windowMs: number }> = {
  "/api/user/login":     { max: 5,  windowMs: 15 * 60 * 1000 }, // 5 در 15 دقیقه
  "/api/contact":        { max: 8,  windowMs: 15 * 60 * 1000 },
  "/api/chat":           { max: 8,  windowMs: 15 * 60 * 1000 },
  "/api/track":          { max: 30, windowMs: 60 * 1000 },       // 30 در دقیقه
  "/api/maintenance":    { max: 60, windowMs: 5 * 60 * 1000 },
  "/api/bale/webhook":   { max: 60, windowMs: 60 * 1000 },
  "/api/telegram/webhook": { max: 60, windowMs: 60 * 1000 },
};

// سقف سخت روی تعداد کلیدها — جلوگیری از memory-DoS با چرخش IP
const MAX_KEYS = 10000;

function checkRateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || entry.resetAt < now) {
    if (!entry && rateLimitMap.size >= MAX_KEYS) {
      // قدیمی‌ترین منقضی‌ها حذف می‌شوند
      for (const [k, v] of rateLimitMap) {
        if (v.resetAt < now) {
          rateLimitMap.delete(k);
          if (rateLimitMap.size < MAX_KEYS) break;
        }
      }
    }
    rateLimitMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  entry.count++;
  return entry.count <= max;
}`),

  heading("۵.۲. لایه‌ی ۲ — CSP و security headers", HeadingLevel.HEADING_2),
  ...codeBlock(`// src/middleware.ts — هدرهای امنیتی روی همه‌ی پاسخ‌ها

function addSecurityHeaders(res: NextResponse, pathname?: string, isHttps = false): NextResponse {
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-Frame-Options", "DENY");           // clickjacking
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
  res.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  res.headers.set("Cross-Origin-Resource-Policy", "same-origin");
  res.headers.set("X-XSS-Protection", "0");              // مرورگرهای مدرن از CSP استفاده می‌کنند
  res.headers.set("X-Powered-By", "");                   // مخفی کردن Next.js
  res.headers.set("Content-Security-Policy", CSP);       // فقط منابع مجاز

  if (isHttps) {
    res.headers.set("Strict-Transport-Security",
      "max-age=63072000; includeSubDomains; preload");  // HSTS 2 سال
  }

  // مسیرهای حساس — هرگز cache نشوند
  if (pathname && isSensitivePath(pathname)) {
    res.headers.set("Cache-Control", "no-store");
  }
  return res;
}`),

  heading("۵.۳. لایه‌ی ۳ — reCAPTCHA + honeypot + time-trap", HeadingLevel.HEADING_2),
  paraFa("فرم تماس سه لایه‌ی ضد-بات دارد. هر کدام به‌تنهایی یک حمله را متوقف می‌کند:"),
  ...codeBlock(`// src/app/api/contact/route.ts — سه لایه‌ی ضد-بات

// 1) honeypot — فیلد مخفی که بات‌ها پر می‌کنند، انسان‌ها نباید
const website = String(body.website || "").trim();
if (website) {
  await logSecurityEvent("honeypot_triggered", ip, \`Bot honeypot filled: \${website.slice(0, 50)}\`);
  return NextResponse.json({ ok: true });  // به ظاهر موفق — بات نمی‌فهمه
}

// 2) time-trap — اگر فرم زیر ۲ ثانیه submit شده، بات است
const submittedAtRaw = body._t;
let submittedAt: number;
if (typeof submittedAtRaw === "number" && submittedAtRaw > 0) {
  submittedAt = submittedAtRaw;
} else {
  // _t نامعتبر — fail-closed ولی بی‌صدا
  await logSecurityEvent("time_trap_triggered", ip, "Invalid _t");
  return NextResponse.json({ ok: true });
}
const elapsed = Date.now() - submittedAt;
if (elapsed < 2000) {
  await logSecurityEvent("time_trap_triggered", ip, \`Too fast: \${elapsed}ms\`);
  return NextResponse.json({ ok: true });
}

// 3) reCAPTCHA v2 — اجباری + fail-closed
const recaptchaToken = body.recaptchaToken;
if (!recaptchaToken || recaptchaToken.length < 10) {
  await logSecurityEvent("captcha_missing", ip, "Token missing");
  return NextResponse.json({ ok: false, error: "captcha_required" }, { status: 400 });
}
let captchaOk = false;
try {
  const verifyRes = await fetch("https://www.google.com/recaptcha/api/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    signal: AbortSignal.timeout(5000),  // timeout 5 ثانیه
    redirect: "manual",                  // جلوگیری از redirect SSRF
    body: new URLSearchParams({
      secret: process.env.RECAPTCHA_SECRET || "",
      response: recaptchaToken,
      ...(ip !== "unknown" ? { remoteip: ip } : {}),
    }).toString(),
  });
  const verifyData = await verifyRes.json();
  captchaOk = !!verifyData.success;
} catch (e) {
  // fail-closed: در صورت خطای شبکه، پیام رد می‌شود
  await logSecurityEvent("captcha_failed", ip, \`Network error: \${e}\`);
}
if (!captchaOk) {
  return NextResponse.json({ ok: false, error: "captcha_failed" }, { status: 400 });
}`),

  heading("۵.۴. لایه‌ی ۴ — IP block خودکار", HeadingLevel.HEADING_2),
  ...codeBlock(`// src/lib/security.ts

export async function recordSuspiciousActivity(ip: string, reason: string): Promise<boolean> {
  await logSecurityEvent("suspicious_message", ip, reason);

  // شمارش رویدادهای مشکوک در آخرین ساعت
  const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const recentCount = await db.securityLog.count({
    where: {
      type: "suspicious_message",
      ip,
      createdAt: { gte: hourAgo },
    },
  });

  // بعد از ۳ رویداد مشکوک در ۱ ساعت → بلاک ۲۴ ساعته
  if (recentCount >= 3) {
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await db.blockedIp.upsert({
      where: { ip },
      create: { ip, reason, expiresAt },
      update: { reason, expiresAt },
    });
    return true;  // IP بلاک شد
  }
  return false;
}

export async function isIpBlocked(ip: string): Promise<boolean> {
  const blocked = await db.blockedIp.findUnique({ where: { ip } });
  if (!blocked) return false;
  if (blocked.expiresAt && blocked.expiresAt < new Date()) {
    await db.blockedIp.deleteMany({ where: { ip } });  // پاکسازی منقضی
    return false;
  }
  return true;
}`),

  callout("اصل fail-closed", [
    "در همه‌ی مکانیزم‌های امنیتی، اگر چیزی نامعتبر باشد، دسترسی رد می‌شود.",
    "این برعکس fail-open است که در صورت خطا، دسترسی داده می‌شود.",
    "مثال: اگر reCAPTCHA در شبکه خطا دهد، پیام رد می‌شود (نه قبول).",
    "مثال: اگر SESSION_SECRET غایب یا ضعیف باشد، هیچ توکنی قبول نمی‌شود.",
  ], "warn"),
);

// ============================ فصل ۶ ============================
bodyChildren.push(
  heading("فصل ۶ — API routes", HeadingLevel.HEADING_1),
  paraFa("سایت ۳۱ API route دارد که هر کدام یک کار مشخص انجام می‌دهند. در این فصل چند route مهم را با کد کامل می‌بینیم."),

  heading("۶.۱. POST /api/contact — فرم تماس", HeadingLevel.HEADING_2),
  paraFa("این route پیام تماس را دریافت، اعتبارسنجی، در دیتابیس ذخیره و به ربات‌ها و ایمیل ارسال می‌کند. ۲۵۶ خط کد دارد."),
  ...codeBlock(`// src/app/api/contact/route.ts — ساختار کلی

export async function POST(req: Request) {
  try {
    // 1. سقف حجم بدنه — 64KB
    const cl = parseInt(req.headers.get("content-length") || "0", 10);
    if (cl > 64 * 1024) {
      return NextResponse.json({ ok: false, error: "payload_too_large" }, { status: 413 });
    }

    // 2. استخراج IP امن
    const ip = getClientIpSafe(req);

    // 3. IP مسدودشده رد می‌شود
    if (ip !== "unknown" && (await isIpBlocked(ip))) {
      return NextResponse.json({ ok: false, error: "ip_blocked" }, { status: 403 });
    }

    // 4. Bot detection با User-Agent
    const userAgent = (req.headers.get("user-agent") || "").slice(0, 300);
    if (/bot|crawl|spider|slurp|wget|curl/i.test(userAgent) && userAgent.length < 80) {
      return NextResponse.json({ ok: false, error: "Blocked" }, { status: 403 });
    }

    // 5. Rate limit — 3 پیام در 10 دقیقه برای هر IP
    if (!rateLimit(ip)) {
      return NextResponse.json({ ok: false, error: "rate_limit" }, { status: 429 });
    }

    // 6. honeypot + time-trap + reCAPTCHA (قبلاً نمایش داده شد)

    // 7. اعتبارسنجی فیلدها
    const name = String(body.name || "").trim().slice(0, 100);
    const email = String(body.email || "").trim().slice(0, 200);
    const message = String(body.message || "").trim().slice(0, 5000);
    if (!name || !email || !message) {
      return NextResponse.json({ ok: false, error: "missing_fields" }, { status: 400 });
    }
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
      return NextResponse.json({ ok: false, error: "invalid_email" }, { status: 400 });
    }
    if (message.length < 10) {
      return NextResponse.json({ ok: false, error: "message_too_short" }, { status: 400 });
    }

    // 8. تشخیص spam — ۳+ لینک یا الگوهای شناخته‌شده
    if (isSpammy(message)) {
      return NextResponse.json({ ok: false, error: "spam_detected" }, { status: 422 });
    }

    // 9. ذخیره در دیتابیس
    const saved = await db.contactMessage.create({
      data: { name, email, message, ip, userAgent },
    });

    // 10. ارسال به Bale + Telegram + ایمیل (همگی async، non-blocking)
    import("@/lib/bale").then(({ notifyNewContactMessage }) =>
      notifyNewContactMessage({ id: saved.id, name, email, message })
    ).catch(() => {});

    import("@/lib/telegram").then(({ notifyTelegramContactMessage }) =>
      notifyTelegramContactMessage({ id: saved.id, name, email, message })
    ).catch(() => {});

    return NextResponse.json({
      ok: true,
      id: saved.id,
      receivedAt: saved.createdAt,
    });
  } catch (err) {
    console.error("[/api/contact] error:", err);
    return NextResponse.json({ ok: false, error: "server_error" }, { status: 500 });
  }
}`),

  heading("۶.۲. POST /api/chat — چت هوش مصنوعی", HeadingLevel.HEADING_2),
  paraFa("این route چت زنده با AI را مدیریت می‌کند. ۴۳۲ خط کد دارد. ویژگی‌های کلیدی:"),
  ...codeBlock(`// src/app/api/chat/route.ts — بخش‌های کلیدی

// 1. سقف روزانه هزینه AI — 40 پیام به ازای هر IP، 300 پیام سراسری
const DAILY_CHAT_CAP = 40;
const GLOBAL_DAILY_CHAT_CAP = 300;

const dayStart = new Date();
dayStart.setUTCHours(0, 0, 0, 0);

// شمارش از دیتابیس (پایدار در برابر restart)
const [todayUserMsgs, todayIpMsgs] = await Promise.all([
  db.chatMessage.count({
    where: { role: "user", createdAt: { gte: dayStart } },
  }),
  ip ? db.chatMessage.count({
    where: {
      role: "user",
      createdAt: { gte: dayStart },
      session: { ip },
    },
  }) : Promise.resolve(0),
]);

if (todayUserMsgs >= GLOBAL_DAILY_CHAT_CAP) {
  return NextResponse.json({
    ok: false,
    error: "daily_limit",
    message: "سقف پیام‌های روزانه سایت پر شده است.",
  }, { status: 429 });
}

// 2. بررسی مالکیت session — sessionId باید متعلق به همون visitorId باشه
const session = await db.chatSession.findUnique({
  where: { id: sessionId },
  include: { messages: { orderBy: { createdAt: "desc" }, take: 20 } },
});

if (session && session.visitorId !== visitorId) {
  // هکر سعی می‌کنه به session شخص دیگه‌ای پیام تزریق کنه
  return NextResponse.json({ ok: false, error: "session_mismatch" }, { status: 403 });
}

// 3. ساخت system prompt از دیتابیس
async function buildSystemPrompt(lang: Lang): Promise<string> {
  const [settings, instructions, customPromptRow] = await Promise.all([
    db.siteSetting.findMany({
      where: { key: { in: ["name_fa", "tagline_fa", "handle", /* ... */] } },
    }),
    db.aiInstruction.findMany({ where: { enabled: true }, orderBy: { order: "asc" } }),
    db.siteText.findUnique({ where: { key: "ai.system_prompt" } }),
  ]);

  // ادمین می‌تواند کل پرامپت را از پنل عوض کند
  const customPrompt = (customPromptRow?.valueEn || "").trim();
  if (customPrompt) {
    return customPrompt + customBlock;  // verbatim + قواعد اضافی
  }

  // در غیر این صورت، از template پیش‌فرض استفاده می‌شود
  return \`You are \${name}, \${tagline}. ...\` + customBlock;
}

// 4. fallback بین چند provider — اولویت بر اساس priority
const providers = await db.aiProvider.findMany({
  where: { enabled: true },
  orderBy: { priority: "asc" },
});

let response = null;
for (const provider of providers) {
  try {
    response = await callProvider(provider, systemPrompt, history, message);
    if (response) break;  // اولین provider موفق
  } catch (e) {
    console.log(\`Provider \${provider.name} failed: \${e}\`);
    continue;  // تلاش با provider بعدی
  }
}`),

  heading("۶.۳. مسیرهای ادمین — /api/admin/*", HeadingLevel.HEADING_2),
  paraFa("همه‌ی مسیرهای ادمین با  checkAdminAuth  گارد می‌شوند. مثال:"),
  ...codeBlock(`// src/app/api/admin/content/route.ts

import { checkAdminAuth } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  // فقط owner/admin — کاربر محدود رد می‌شود
  const auth = await checkAdminAuth(req, "content");
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const items = await db.book.findMany({ orderBy: { order: "asc" } });
  return NextResponse.json({ ok: true, items });
}

export async function POST(req: Request) {
  // فقط owner/admin — ویرایش محتوا
  const auth = await checkAdminAuth(req, "content");
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  // اعتبارسنجی + whitelist فیلدها
  const allowed = ["title", "author", "year", "description", "cover", "visible", "order"];
  const data = {};
  for (const key of allowed) {
    if (key in body) data[key] = body[key];
  }

  const item = await db.book.create({ data });
  // لاگ auditing
  await db.accessLog.create({
    data: {
      userId: auth.userId,
      action: "book_create",
      ip: getClientIpSafe(req),
      detail: \`Created book: \${item.title}\`,
    },
  });
  return NextResponse.json({ ok: true, id: item.id });
}`),
);

// ============================ فصل ۷ ============================
bodyChildren.push(
  heading("فصل ۷ — کامپوننت‌های اصلی", HeadingLevel.HEADING_1),
  paraFa("سایت ۲۲ کامپوننت React دارد. در این فصل مهم‌ترین‌ها را معرفی می‌کنیم."),

  heading("۷.۱. InteractiveTerminal — ترمینال تعاملی", HeadingLevel.HEADING_2),
  paraFa("کامپوننت ترمینال که کاربر می‌تواند دستور تایپ کند و پاسخ بگیرد. حالت whoami، help و... دارد. این کامپوننت از دیتابیس می‌خواند تا پاسخ‌های واقعی بدهد."),
  ...codeBlock(`// src/components/InteractiveTerminal.tsx — ساختار

export function InteractiveTerminal() {
  const [history, setHistory] = useState<TerminalLine[]>([]);
  const [input, setInput] = useState("");

  const commands: Record<string, (args: string[]) => Promise<string>> = {
    help:    async () => "Available: whoami, skills, contact, clear, ...",
    whoami:  async () => {
      // از SiteText دیتابیس می‌خواند
      const res = await fetch("/api/content?type=text&key=whoami");
      const data = await res.json();
      return data.value || "Ehsan Morad — Electrical Engineer";
    },
    skills:  async () => {
      const res = await fetch("/api/content?type=skills");
      const data = await res.json();
      return data.items.map((s: Skill) =>
        \`\${s.name}: \${s.level}\`).join("\\n");
    },
    contact: async () => "Email: ehsan@ehsanmorad.ir",
    clear:   async () => { setHistory([]); return ""; },
  };

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const [cmd, ...args] = input.trim().split(/\\s+/);
    const fn = commands[cmd.toLowerCase()];
    const output = fn ? await fn(args) : \`command not found: \${cmd}\`;
    setHistory(h => [...h, { type: "input", text: input }, { type: "output", text: output }]);
    setInput("");
  }

  return (
    <div className="terminal">
      {history.map((line, i) => (
        <div key={i} className={line.type}>
          {line.type === "input" ? "$ " : ""}{line.text}
        </div>
      ))}
      <form onSubmit={handleSubmit}>
        <span>$ </span>
        <input value={input} onChange={e => setInput(e.target.value)}
               autoCapitalize="none" autoCorrect="off" />
      </form>
    </div>
  );
}`),

  heading("۷.۲. RealOscilloscope — اسیلوسکوپ واقعی", HeadingLevel.HEADING_2),
  paraFa("کامپوننت اسیلوسکوپ که با Web Audio API و Canvas، شکل موج واقعی می‌کشد. این یک نمایش بصری از مهارت‌های الکترونیکی صاحب سایت است."),
  ...codeBlock(`// src/components/RealOscilloscope.tsx — چرخه‌ی render

export function RealOscilloscope() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [freq, setFreq] = useState(440);  // هرتز
  const [amp, setAmp] = useState(1);
  const [waveform, setWaveform] = useState<"sine"|"square"|"triangle">("sine");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf: number;
    const draw = () => {
      const W = canvas.width, H = canvas.height;
      ctx.fillStyle = "#0a0a0a";
      ctx.fillRect(0, 0, W, H);

      // grid
      ctx.strokeStyle = "#1a3a1a";
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 40) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (let y = 0; y < H; y += 40) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }

      // شکل موج
      ctx.strokeStyle = "#00ff41";  // سبز فسفری
      ctx.lineWidth = 2;
      ctx.beginPath();
      const t = Date.now() / 1000;
      for (let x = 0; x < W; x++) {
        const phase = (x / W) * Math.PI * 2 * freq / 100 + t;
        let y: number;
        switch (waveform) {
          case "sine":     y = Math.sin(phase) * amp; break;
          case "square":   y = Math.sin(phase) > 0 ? amp : -amp; break;
          case "triangle": y = (2 / Math.PI) * Math.asin(Math.sin(phase)) * amp; break;
        }
        const py = H / 2 - y * (H / 4);
        if (x === 0) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      }
      ctx.stroke();

      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [freq, amp, waveform]);

  return (
    <div>
      <canvas ref={canvasRef} width={600} height={300} />
      <div className="controls">
        <label>Frequency: {freq}Hz</label>
        <input type="range" min={50} max={2000} value={freq}
               onChange={e => setFreq(+e.target.value)} />
        <label>Amplitude: {amp}</label>
        <input type="range" min={0.1} max={2} step={0.1} value={amp}
               onChange={e => setAmp(+e.target.value)} />
        <select value={waveform} onChange={e => setWaveform(e.target.value as any)}>
          <option value="sine">Sine</option>
          <option value="square">Square</option>
          <option value="triangle">Triangle</option>
        </select>
      </div>
    </div>
  );
}`),

  heading("۷.۳. ChatSection — چت زنده", HeadingLevel.HEADING_2),
  ...codeBlock(`// src/components/ChatSection.tsx — ساختار چت

export function ChatSection() {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  // visitorId در localStorage — برای حفظ session
  const [visitorId] = useState(() => {
    const stored = localStorage.getItem("visitorId");
    if (stored) return stored;
    const newId = crypto.randomUUID();
    localStorage.setItem("visitorId", newId);
    return newId;
  });
  const [sessionId, setSessionId] = useState<string | null>(null);

  async function sendMessage() {
    if (!input.trim() || loading) return;
    setLoading(true);
    const userMsg: ChatMsg = { role: "user", content: input };
    setMessages(m => [...m, userMsg]);
    setInput("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg.content,
          visitorId,
          sessionId,
          lang: "fa",
        }),
      });
      const data = await res.json();
      if (data.ok) {
        setSessionId(data.sessionId);
        setMessages(m => [...m, { role: "assistant", content: data.message }]);
      } else {
        setMessages(m => [...m, {
          role: "assistant",
          content: data.message || "خطا رخ داد.",
        }]);
      }
    } catch {
      setMessages(m => [...m, {
        role: "assistant",
        content: "ارتباط با سرور برقرار نشد.",
      }]);
    }
    setLoading(false);
  }

  // polling برای پاسخ‌های بعدی (در صورت چندمرحله‌ای بودن)
  useEffect(() => {
    if (!sessionId) return;
    const interval = setInterval(async () => {
      const res = await fetch(\`/api/chat/messages?sessionId=\${sessionId}\`);
      // ...
    }, 2000);
    return () => clearInterval(interval);
  }, [sessionId]);

  return (
    <div className="chat">
      <div className="messages">
        {messages.map((m, i) => (
          <div key={i} className={\`msg \${m.role}\`}>{m.content}</div>
        ))}
      </div>
      <form onSubmit={e => { e.preventDefault(); sendMessage(); }}>
        <input value={input} onChange={e => setInput(e.target.value)}
               placeholder="پیام بنویس..." />
        <button disabled={loading}>ارسال</button>
      </form>
    </div>
  );
}`),

  heading("۷.۴. ThemeBuilder — ساخت تم سفارشی", HeadingLevel.HEADING_2),
  paraFa("ادمین می‌تواند تم سفارشی بسازد — رنگ‌ها، فونت، حالت ماتریکس. تم در دیتابیس ذخیره و به‌صورت CSS variables روی سایت اعمال می‌شود."),
  ...codeBlock(`// src/components/ThemeBuilder.tsx

export function ThemeBuilder() {
  const [theme, setTheme] = useState({
    name: "",
    bg: "#0a0a0a",
    fg: "#00ff41",
    accent: "#c8963e",
    font: "vazirmatn",
    matrixRain: false,
  });

  async function save() {
    const res = await fetch("/api/admin/themes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(theme),
    });
    if (res.ok) alert("تم ذخیره شد");
  }

  return (
    <div>
      <input placeholder="نام تم" value={theme.name}
             onChange={e => setTheme({ ...theme, name: e.target.value })} />

      <ColorPicker label="پس‌زمینه" value={theme.bg}
        onChange={v => setTheme({ ...theme, bg: v })} />
      <ColorPicker label="متن" value={theme.fg}
        onChange={v => setTheme({ ...theme, fg: v })} />
      <ColorPicker label="رنگ تأکید" value={theme.accent}
        onChange={v => setTheme({ ...theme, accent: v })} />

      <FontSelector value={theme.font}
        onChange={v => setTheme({ ...theme, font: v })} />

      <label>
        <input type="checkbox" checked={theme.matrixRain}
          onChange={e => setTheme({ ...theme, matrixRain: e.target.checked })} />
        باران ماتریکس
      </label>

      <button onClick={save}>ذخیره تم</button>
    </div>
  );
}

// ThemeApplier تم پیش‌فرض را روی سایت اعمال می‌کند
// src/components/ThemeApplier.tsx
export function ThemeApplier({ themeId }: { themeId: string }) {
  useEffect(() => {
    if (!themeId) return;
    fetch(\`/api/content?type=theme&id=\${themeId}\`)
      .then(r => r.json())
      .then(data => {
        if (!data.theme) return;
        const root = document.documentElement;
        root.style.setProperty("--bg", data.theme.bg);
        root.style.setProperty("--fg", data.theme.fg);
        root.style.setProperty("--accent", data.theme.accent);
        document.body.style.fontFamily = data.theme.font;
        if (data.theme.matrixRain) {
          // فعال‌سازی MatrixRain
          import("./MatrixRain").then(({ MatrixRain }) => {
            // mount MatrixRain
          });
        }
      });
  }, [themeId]);
  return null;
}`),
);

// ============================ فصل ۸ ============================
bodyChildren.push(
  heading("فصل ۸ — کانال نگهداری", HeadingLevel.HEADING_1),
  paraFa("کانال نگهداری یک مکانیزم است که با آن می‌توان از راه دور (با یک token) وضعیت سایت را خواند یا محتوا را ویرایش کرد. این کانال با AES-256-GCM رمزنگاری شده است."),

  heading("۸.۱. چرا کانال نگهداری؟", HeadingLevel.HEADING_2),
  paraFa("فرض کنید AI دستیار می‌خواهد محتوای سایت را ویرایش کند. دو راه وجود دارد:"),
  paraFa("۱. AI وارد پنل ادمین شود (با رمز) — خطرناک، چون AI به همه‌چیز دسترسی دارد.", { indent: { firstLine: 0 } }),
  paraFa("۲. یک کانال اختصاصی با token و دسترسی محدود — امن‌تر.", { indent: { firstLine: 0 } }),
  paraFa("راه دوم انتخاب شد. سه سطح توکن:"),
  ...codeBlock(`# MAINTENANCE_TOKEN — فقط خواندن
# می‌تواند: status, db-stats, security-logs, messages, chats, backup

# MAINTENANCE_EDIT_TOKEN — خواندن + ویرایش
# می‌تواند: texts.set, settings.set, nav.*, clip.*, equipment.set, export-all

# MAINTENANCE_ENC_KEY — کلید رمزنگاری AES-256-GCM
# درخواست و پاسخ هر دو رمز می‌شوند
# + timestamp ±۵ دقیقه (ضد replay)
# + nonce یک‌بارمصرف داخل پاکت`),

  heading("۸.۲. مثال — خواندن وضعیت سایت", HeadingLevel.HEADING_2),
  ...codeBlock(`# روی خود سرور
cd /home/ehsan/personal-site
bash scripts/maintenance.sh status

# خروجی:
# ✅ کانال پاسخ داد
# {
#   "ok": true,
#   "version": "1.0 rev7",
#   "uptime": "3d 4h 12m",
#   "db": {
#     "messages": 42,
#     "chats": 18,
#     "users": 3
#   },
#   "security": {
#     "blocked_ips": 1,
#     "today_failed_logins": 0
#   }
# }

# از راه دور (با IP allowlist)
export MAINTENANCE_URL=https://ehsanmorad.ir
export MAINTENANCE_TOKEN=your_read_token
export MAINTENANCE_ENC_KEY=your_enc_key

bash scripts/maintenance.sh status`),

  heading("۸.۳. مثال — ویرایش متن از راه دور", HeadingLevel.HEADING_2),
  ...codeBlock(`# ویرایش متن home_title
export MAINTENANCE_URL=https://ehsanmorad.ir
export MAINTENANCE_EDIT_TOKEN=your_edit_token
export MAINTENANCE_ENC_KEY=your_enc_key

bash scripts/maintenance.sh texts.set \\
  --data '{"key":"home_title","valueFa":"سلام دنیا"}'

# ساختار درخواست (رمزنگاری‌شده با AES-256-GCM):
# {
#   "action": "texts.set",
#   "nonce": "abc123...",   # یک‌بارمصرف
#   "ts": 1733000000,       # timestamp — باید ±۵ دقیقه با سرور باشد
#   "payload": "encrypted_AES_GCM(...)"
# }

# ساختار پاسخ:
# {
#   "ok": true,
#   "nonce": "def456...",
#   "ts": 1733000001,
#   "payload": "encrypted_AES_GCM({\"key\":\"home_title\",\"updated\":true})"
# }`),

  callout("۴ لایه‌ی امنیتی کانال", [
    "لایه ۱: HTTPS (TLS) — رمزنگاری در حمل.",
    "لایه ۲: MAINTENANCE_TOKEN — احراز هویت (timing-safe مقایسه).",
    "لایه ۳: IP allowlist — فقط از IPهای مجاز.",
    "لایه ۴: AES-256-GCM — رمزنگاری درخواست و پاسخ + nonce + timestamp.",
  ], "ok"),
);

// ============================ فصل ۹ ============================
bodyChildren.push(
  heading("فصل ۹ — نصب و استقرار", HeadingLevel.HEADING_1),

  heading("۹.۱. نصب با یک دستور", HeadingLevel.HEADING_2),
  ...codeBlock(`# 1. آپلود ZIP به سرور (با scp یا پنل VPS)
scp ehsan-site-v1.0-rev7-1405-09-08.zip root@31.70.76.10:/root/

# 2. ورود به سرور
ssh root@31.70.76.10

# 3. استخراج ZIP
cd /root
unzip ehsan-site-v1.0-rev7-1405-09-08.zip
cd personal-site

# 4. اجرای install.sh
sudo ./install.sh --domain ehsanmorad.ir

# 5. ورود با admin/admin
# URL: https://ehsanmorad.ir/user-login
# username: admin
# password: admin  (حتماً بعداً عوض کن!)`),

  heading("۹.۲. install.sh چه می‌کند؟", HeadingLevel.HEADING_2),
  paraFa("install.sh یک نصب‌کننده‌ی idempotent است — یعنی می‌توان چند بار اجرا کرد و کار نیمه‌کاره را ادامه می‌دهد. مراحل:"),
  ...codeBlock(`# قدم ۱: بررسی و نصب وابستگی‌ها (Node.js, Nginx, SQLite, Python3, certbot, jq)
# قدم ۲: ساخت کاربر سیستم ehsan (non-root)
# قدم ۳: انتقال فایل‌ها به /home/ehsan/personal-site/
# قدم ۴: ساخت دیتابیس SQLite + 24 جدول
# قدم ۵: seed کردن محتوای اولیه + ساخت کاربر admin (admin/admin)
# قدم ۶: ساخت .env با SESSION_SECRET, MAINTENANCE_TOKEN, ...
# قدم ۷: ساخت سرویس systemd (auto-restart + boot-time)
# قدم ۸: تنظیم Nginx (3 دامنه + reverse proxy + security headers)
# قدم ۹: تنظیم فایروال ufw (پورت 22, 80, 443)
# قدم ۱۰: ساخت cron job برای بک‌آپ شبانه
# قدم ۱۱: certbot — HTTPS برای 3 دامنه`),

  heading("۹.۳. کانفیگ Nginx (در ZIP گنجانده شده)", HeadingLevel.HEADING_2),
  ...codeBlock(`# nginx-ehsanmorad.conf — 180 خط

upstream ehsan_app {
    server 127.0.0.1:3000 fail_timeout=5s max_fails=3;
    keepalive 32;
}

server {
    listen 80;
    listen [::]:80;
    server_name ehsanmorad.ir ehsan-morad.ir ehsanmorad.id.ir
                 www.ehsanmorad.ir www.ehsan-morad.ir www.ehsanmorad.id.ir;

    client_max_body_size 20M;

    # Timeout بالا برای APIهای AI
    proxy_connect_timeout 60s;
    proxy_send_timeout    180s;
    proxy_read_timeout    180s;

    # gzip
    gzip on;
    gzip_types text/plain text/css application/javascript application/json
               application/xml image/svg+xml font/woff font/woff2;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "geolocation=(), microphone=(), camera=()" always;

    # static — کش 30 روز
    location /_next/static/ {
        proxy_pass http://ehsan_app;
        expires 30d;
        add_header Cache-Control "public, immutable, max-age=2592000";
    }

    # API — بدون کش، با WebSocket
    location /api/ {
        proxy_pass http://ehsan_app;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        add_header Cache-Control "no-store, no-cache, must-revalidate" always;
    }

    # WebSocket برای چت زنده
    location /ws/ {
        proxy_pass http://ehsan_app;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_read_timeout 86400s;  # 24 ساعت
    }

    # باقی مسیرها
    location / {
        proxy_pass http://ehsan_app;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # بلاک فایل‌های مخفی و دیتابیس
    location ~ /\\./ { deny all; }
    location ~* \\.(db|bak|tar|gz|zip)$ { deny all; }
}`),

  heading("۹.۴. سرویس systemd", HeadingLevel.HEADING_2),
  ...codeBlock(`# /etc/systemd/system/personal-site.service

[Unit]
Description=Personal Site (Ehsan Morad)
After=network.target

[Service]
Type=simple
User=ehsan
Group=ehsan
WorkingDirectory=/home/ehsan/personal-site
ExecStart=/usr/bin/node server.js
Restart=always
RestartSec=5

# امنیت سرویس
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=read-only
ReadWritePaths=/home/ehsan/personal-site

# محیط
EnvironmentFile=/home/ehsan/personal-site/.env
Environment=NODE_ENV=production
Environment=PORT=3000
Environment=HOSTNAME=127.0.0.1

[Install]
WantedBy=multi-user.target

# دستورات:
# sudo systemctl start personal-site
# sudo systemctl enable personal-site   # boot-time
# sudo systemctl status personal-site
# sudo journalctl -u personal-site -f   # live log`),

  callout("نکته‌ی مهم — rev7", [
    "در نسخه‌های قبلی، فایل nginx-ehsanmorad.conf در ZIP نبود و نصب می‌شکست.",
    "در rev7، این فایل ساخته شد و در ZIP گنجانده شد.",
    "همچنین install.sh حالا اگر فایل را پیدا نکند، آن را inline تولید می‌کند (defensive).",
    "یعنی نصب دیگر روی مرحله‌ی Nginx گیر نمی‌کند.",
  ], "ok"),
);

// ============================ فصل ۱۰ ============================
bodyChildren.push(
  heading("فصل ۱۰ — پنل ادمین", HeadingLevel.HEADING_1),
  paraFa("پنل ادمین ۱۲ تب دارد که هر کدام یک جنبه از سایت را مدیریت می‌کنند."),

  statTable([
    ["تب ۱: پیام‌ها",      "مشاهده، پاسخ، تگ، یادداشت، حذف"],
    ["تب ۲: چت‌ها",        "مشاهده‌ی sessionها، پاسخ دستی، حذف"],
    ["تب ۳: محتوا",        "کتاب، مقاله، آموزش، مهارت"],
    ["تب ۴: متن‌ها",       "SiteText — همه‌ی متن‌های سایت"],
    ["تب ۵: منو",          "NavItem — ترتیب و نمایش منو"],
    ["تب ۶: تم‌ها",        "CustomTheme — ساخت تم سفارشی"],
    ["تب ۷: فونت",         "انتخاب فونت پیش‌فرض سایت"],
    ["تب ۸: کلیپ‌ها",      "AparatClip — مدیریت کلیپ‌های آپارات"],
    ["تب ۹: تجهیزات",     "LabEquipment — تجهیزات آزمایشگاهی"],
    ["تب ۱۰: کاربران",    "AccessUser — مدیریت کاربران (فقط owner/admin)"],
    ["تب ۱۱: آمار",        "بازدید + لاگ‌های امنیتی + Unblock IP"],
    ["تب ۱۲: تنظیمات",    "SiteSetting + AI providers + reCAPTCHA"],
  ]),

  heading("۱۰.۱. سیستم دسترسی تب‌ها", HeadingLevel.HEADING_2),
  paraFa("تب‌های ۱ تا ۹ به کاربران محدود (نقش user) قابل واگذاری هستند. تب‌های ۱۰ تا ۱۲ فقط برای owner/admin هستند."),
  ...codeBlock(`// src/lib/rbac.ts

// تب‌های واگذارشدنی — به user با permissions مشخص
export const GRANTABLE_TABS = new Set([
  "messages",  // تب ۱
  "clips",     // تب ۸
  "content",   // تب ۳
  "text",      // تب ۴
  "nav",       // تب ۵
  "themes",    // تب ۶
]);

// تب‌های حساس — هرگز به user واگذار نمی‌شوند
// users (10), stats (11), settings (12), security, providers, email, chat (2)

// مثال: کاربر محدود با دسترسی به messages + content
// permissions = "messages,content"
// این کاربر فقط می‌تواند پیام‌ها و محتوا را ببیند/ویرایش کند`),

  heading("۱۰.۲. گارد self-demotion + last-admin", HeadingLevel.HEADING_2),
  paraFa("این دو گارد از اشتباهات خطرناک جلوگیری می‌کنند:"),
  ...codeBlock(`// src/app/api/admin/users/[id]/route.ts

// گارد ۱: self-demotion — owner/admin نمی‌تواند خودش را تنزل دهد
if (targetId === auth.userId && role === "user") {
  return NextResponse.json({
    ok: false,
    error: "cannot_demote_self",
    message: "نمی‌توانید نقش خود را تنزل دهید — اول admin دیگری بسازید.",
  }, { status: 403 });
}

// گارد ۲: last-admin — نمی‌توان آخرین owner/admin را حذف کرد
const elevatedCount = await db.accessUser.count({
  where: { role: { in: ["owner", "admin"] }, active: true },
});
if (elevatedCount <= 1 && targetRole !== "user") {
  return NextResponse.json({
    ok: false,
    error: "last_admin",
    message: "نمی‌توان آخرین ادمین را حذف/تنزل داد.",
  }, { status: 403 });
}`),
);

// ============================ فصل ۱۱ ============================
bodyChildren.push(
  heading("فصل ۱۱ — ربات Bale و Telegram", HeadingLevel.HEADING_1),
  paraFa("سایت از ربات‌های Bale و Telegram برای ارسال اعلان‌ها استفاده می‌کند: پیام‌های تماس جدید، چت‌های جدید، رویدادهای امنیتی. هر دو با webhook کار می‌کنند."),

  heading("۱۱.۱. ساختار webhook", HeadingLevel.HEADING_2),
  ...codeBlock(`// src/app/api/bale/webhook/route.ts

import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  // 1. بررسی secret_token از هدر
  const secret = req.headers.get("X-Telegram-Bot-Api-Secret-Token")
              || req.headers.get("x-webhook-secret");

  if (!secret || secret !== process.env.BALE_WEBHOOK_SECRET) {
    // fail-closed + timing-safe (در lib/security.ts)
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  // 2. پارس بدنه
  const update = await req.json();
  const message = update.message;
  if (!message || !message.text) {
    return NextResponse.json({ ok: true });  // پیام غیرمتنی را نادیده بگیر
  }

  // 3. تشخیص دستور
  const text = message.text.trim();
  const chatId = message.chat.id;

  if (text.startsWith("/start")) {
    await sendBaleMessage(chatId, "سلام! من ربات سایت احسان مرادم. " +
      "برای تماس با ادمین از فرم تماس سایت استفاده کنید.");
  } else if (text.startsWith("/help")) {
    await sendBaleMessage(chatId, "دستورات: /start, /help, /status");
  } else if (text.startsWith("/status")) {
    // فقط اگر فرستنده ادمین باشد
    const adminIds = (process.env.BALE_ADMIN_IDS || "").split(",");
    if (!adminIds.includes(String(message.from.id))) {
      return NextResponse.json({ ok: true });  // بی‌صدا رد کن
    }
    const msgCount = await db.contactMessage.count({ where: { status: "new" } });
    await sendBaleMessage(chatId, \`پیام‌های جدید: \${msgCount}\`);
  }

  return NextResponse.json({ ok: true });
}

// ارسال پیام به Bale
async function sendBaleMessage(chatId: number, text: string) {
  await fetch(\`https://api.bale.ai/bot\${process.env.BALE_BOT_TOKEN}/sendMessage\`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text }),
    signal: AbortSignal.timeout(5000),
  });
}`),

  heading("۱۱.۲. اعلان پیام تماس جدید", HeadingLevel.HEADING_2),
  ...codeBlock(`// src/lib/bale.ts

export async function notifyNewContactMessage(msg: {
  id: string; name: string; email: string; message: string;
}) {
  const token = process.env.BALE_BOT_TOKEN;
  const chatId = process.env.BALE_ADMIN_CHAT_ID;
  if (!token || !chatId) return;

  const text = \`📨 پیام جدید از سایت

👤 نام: \${msg.name}
📧 ایمیل: \${msg.email}
💬 پیام:
\${msg.message}

---\`;

  await fetch(\`https://api.bale.ai/bot\${token}/sendMessage\`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
    }),
    signal: AbortSignal.timeout(5000),
  }).catch(() => {});  // بی‌صدا — اعلان نباید جریان اصلی را بشکند
}`),
);

// ============================ فصل ۱۲ ============================
bodyChildren.push(
  heading("فصل ۱۲ — بک‌آپ و انتقال", HeadingLevel.HEADING_1),

  heading("۱۲.۱. بک‌آپ خودکار شبانه", HeadingLevel.HEADING_2),
  ...codeBlock(`# scripts/auto-backup.sh — هر شب ۳ بامداد با cron

#!/bin/bash
set -eo pipefail
PROJECT_DIR="/home/ehsan/personal-site"
BACKUP_DIR="$PROJECT_DIR/backups"
DATE=$(date +%Y%m%d-%H%M%S)
BACKUP_FILE="$BACKUP_DIR/site-$DATE.tar.gz"

# ساخت پوشه‌ی بک‌آپ
mkdir -p "$BACKUP_DIR"

# بک‌آپ دیتابیس + .env + public/uploads
tar -czf "$BACKUP_FILE" \\
  -C "$PROJECT_DIR" \\
  db/custom.db \\
  .env \\
  public/

# نگه‌داری ۷ نسخه — حذف بک‌آپ‌های قدیمی‌تر
ls -t "$BACKUP_DIR"/site-*.tar.gz | tail -n +8 | xargs -r rm

echo "✅ Backup: $BACKUP_FILE ($(du -h "$BACKUP_FILE" | cut -f1))"

# کرون جاب:
# 0 3 * * * /home/ehsan/personal-site/scripts/auto-backup.sh
# >> /var/log/site-backup.log 2>&1`),

  heading("۱۲.۲. انتقال کامل به سرور دیگر", HeadingLevel.HEADING_2),
  ...codeBlock(`# روی سرور قدیمی
cd /home/ehsan/personal-site
bash scripts/export-site.sh
# → فایل: site-export-YYYYMMDD.tar.gz (شامل db + .env + backups)

# انتقال به سرور جدید
scp site-export-*.tar.gz root@NEW_SERVER_IP:/root/

# روی سرور جدید — اول install.sh را اجرا کن
sudo ./install.sh --domain ehsanmorad.ir

# سپس import
sudo bash scripts/import-site.sh /root/site-export-*.tar.gz
# → دیتابیس قدیمی را جایگزین می‌کند
# → .env را merge می‌کند (کلیدهای جدید حفظ می‌شوند)
# → بک‌آپ‌ها را منتقل می‌کند

# restart
sudo systemctl restart personal-site`),
);

// ============================ فصل ۱۳ ============================
bodyChildren.push(
  heading("فصل ۱۳ — توسعه و تست", HeadingLevel.HEADING_1),

  heading("۱۳.۱. راه‌اندازی محیط توسعه", HeadingLevel.HEADING_2),
  ...codeBlock(`# کلون ریپو
git clone https://github.com/ldrcoir/ehsan-site.git
cd ehsan-site

# نصب وابستگی‌ها
npm install

# ساخت دیتابیس
npx prisma db push
npx prisma generate

# seed کردن محتوای اولیه
python3 scripts/seed_content.py
python3 scripts/seed_equipment.py
python3 scripts/seed_texts.py
python3 scripts/seed_access_users.py
# → Admin user created: admin / admin

# اجرای سرور توسعه
npm run dev
# → http://localhost:3000

# build production
npm run build
# → .next/standalone/server.js ساخته می‌شود

# ساخت ZIP انتشار
RELEASE_OUT="EMA/deployment/01-UPLOAD-ZIP/ehsan-site-v1.0-rev7-X.zip" \\
  bash AI/package-v1.1.sh`),

  heading("۱۳.۲. تست‌ها", HeadingLevel.HEADING_2),
  ...codeBlock(`# TypeScript type-check
npx tsc --noEmit
# → 0 خطا

# Build
npm run build
# → 0 warning

# Smoke test (RBAC + security)
bash AI/smoke-rbac.sh
# → login/logout-revocation/themes/status: سبز

# Test harness — 43 تست
bash AI/test-harness.sh
# → 43/43 سبز

# تست واقعی نصب (روی VPS موقت)
# بعد از هر تغییر، zip جدید را روی یک VPS موقت نصب کن و تست:`),
  ...codeBlock(`# روی VPS موقت (مثلاً DigitalOcean droplet)
scp ehsan-site-v1.0-rev7-*.zip root@DROPLET_IP:/root/
ssh root@DROPLET_IP
cd /root && unzip ehsan-site-v1.0-rev7-*.zip && cd personal-site
sudo ./install.sh  # بدون --domain (فقط IP)

# تست:
curl http://localhost:3000/                     # → 200 OK
curl http://localhost:3000/api/content          # → JSON
curl -X POST http://localhost:3000/api/user/login \\
  -H "Content-Type: application/json" \\
  -d '{"username":"admin","password":"admin"}'  # → {"ok":true,...}`),

  heading("۱۳.۳. همگام‌سازی سه‌لایه", HeadingLevel.HEADING_2),
  ...codeBlock(`# 1. Online → GitHub: روی VPS
bash scripts/sync-server-to-github.sh
# → snapshot.json از دیتابیس می‌سازد
# → به شاخه‌ی server-state پوش می‌کند

# 2. GitHub → Offline: روی laptop
bash AI/sync-from-github-to-offline.sh
# → snapshot.json را از GitHub می‌کشد
# → apply-snapshot.mjs آن را روی دیتابیس محلی اعمال می‌کند

# 3. AI → Online: از هر جای دیگر
bash scripts/ai-edit-online.sh <action>
# → با کانال نگهداری، محتوای آنلاین را ویرایش می‌کند`),
);

// ============================ فصل ۱۴ ============================
bodyChildren.push(
  heading("فصل ۱۴ — جمع‌بندی و نقشه‌ی راه", HeadingLevel.HEADING_1),

  heading("۱۴.۱. خلاصه‌ی معماری", HeadingLevel.HEADING_2),
  statTable([
    ["لایه‌ی نمایش",      "React 19 + Tailwind CSS 4 (22 کامپوننت)"],
    ["لایه‌ی منطق",       "31 API route + middleware (386 خط)"],
    ["لایه‌ی داده",        "Prisma 6.11 + SQLite (24 جدول)"],
    ["احراز هویت",        "bcrypt + HMAC session + RBAC 3 نقشی"],
    ["امنیت",             "8 لایه (CSP, HSTS, CSRF, rate limit, ...)"],
    ["نصب",                "install.sh idempotent + systemd + Nginx"],
    ["نگهداری",           "کانال رمزنگاری‌شده AES-256-GCM"],
    ["پشتیبان‌گیری",      "cron + tar (هر شب ۳ بامداد)"],
  ]),

  heading("۱۴.۲. نقاط قوت", HeadingLevel.HEADING_2),
  paraFa("• استقلال کامل از سرویس‌های ابری — هیچ وابستگی به AWS/GCP/Azure.", { indent: { firstLine: 0 } }),
  paraFa("• هزینه‌ی بسیار پایین — فقط VPS ۵ دلاری + دامنه.", { indent: { firstLine: 0 } }),
  paraFa("• بک‌آپ ساده — کپی یک فایل SQLite.", { indent: { firstLine: 0 } }),
  paraFa("• امنیت چندلایه — ۸ لایه‌ی دفاعی.", { indent: { firstLine: 0 } }),
  paraFa("• همه‌چیز از پنل قابل تغییر — بدون نیاز به کدنویسی.", { indent: { firstLine: 0 } }),
  paraFa("• کد با کامنت فارسی — قابل فهم برای صاحب سایت.", { indent: { firstLine: 0 } }),

  heading("۱۴.۳. نقاط ضعف و محدودیت‌ها", HeadingLevel.HEADING_2),
  paraFa("• SQLite برای ترافیک خیلی بالا مناسب نیست (تا ۱۰۰۰ بازدید در ساعت OK).", { indent: { firstLine: 0 } }),
  paraFa("• Rate limiting در حافظه — با restart صفر می‌شود (سقف روزانه از DB شمرده می‌شود).", { indent: { firstLine: 0 } }),
  paraFa("• API keyهای AI به‌صورت plaintext در DB (حفاظت با chmod 600).", { indent: { firstLine: 0 } }),
  paraFa("• هیچ CDNی برای فایل‌های static (Cloudflare می‌تواند اضافه شود).", { indent: { firstLine: 0 } }),

  heading("۱۴.۴. نقشه‌ی راه آینده", HeadingLevel.HEADING_2),
  paraFa("• مهاجرت به PostgreSQL اگر ترافیک زیاد شد (فقط تغییر DATABASE_URL).", { indent: { firstLine: 0 } }),
  paraFa("• افزودن Redis برای rate limiting توزیع‌شده.", { indent: { firstLine: 0 } }),
  paraFa("• رمزنگاری API keyها در دیتابیس با AES.", { indent: { firstLine: 0 } }),
  paraFa("• افزودن WebSocket واقعی برای چت زنده (به‌جای polling).", { indent: { firstLine: 0 } }),
  paraFa("• پشتیبانی از PWA (Service Worker + offline).", { indent: { firstLine: 0 } }),

  callout("جمع‌بندی نهایی", [
    "این سایت یک نمونه‌ی کامل از معماری مدرن full-stack با Next.js است.",
    "همه‌چیز در یک ZIP 14 مگابایتی — نصب با یک دستور.",
    "رمز پیش‌فرض admin/admin — حتماً بعد از اولین ورود عوض کنید.",
    "کد با کامنت فارسی — برای یادگیری و توسعه‌ی بعدی آماده است.",
    "ریپوی عمومی: github.com/ldrcoir/ehsan-site",
  ], "ok"),
);

// ---------- Footer ----------
function pageFooter() {
  return new Footer({
    children: [new Paragraph({
      bidirectional: true,
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: "معماری سایت شخصی — rev7  •  صفحه‌ی  ",
          rightToLeft: true,
          size: 18,
          color: c(P.subtle),
          font: { ascii: "Vazirmatn", hAnsi: "Vazirmatn", cs: "Vazirmatn" },
        }),
        new TextRun({ children: [PageNumber.CURRENT], size: 18, color: c(P.subtle) }),
        new TextRun({
          text: "  از  ",
          rightToLeft: true,
          size: 18,
          color: c(P.subtle),
          font: { ascii: "Vazirmatn", hAnsi: "Vazirmatn", cs: "Vazirmatn" },
        }),
        new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 18, color: c(P.subtle) }),
      ],
    })],
  });
}

// ---------- Document ----------
const doc = new Document({
  creator: "Ehsan Morad Site",
  title: "معماری سایت و نحوه‌ی ساخت — rev7",
  description: "راهنمای فنی توسعه‌دهنده با مثال‌های فراوان از کد واقعی",
  styles: {
    default: {
      document: {
        run: {
          font: { ascii: "Vazirmatn", eastAsia: "Vazirmatn", hAnsi: "Vazirmatn", cs: "Vazirmatn" },
          size: 22,
          color: c(P.body),
          rightToLeft: true,
        },
        paragraph: { spacing: { line: 312 }, bidirectional: true },
      },
    },
  },
  sections: [
    {
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 0, bottom: 0, left: 0, right: 0 },
        },
        bidi: true,
      },
      children: buildCover(),
    },
    {
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1440, bottom: 1440, left: 1701, right: 1417 },
          pageNumbers: { start: 1 },
        },
        bidi: true,
      },
      footers: { default: pageFooter() },
      children: bodyChildren,
    },
  ],
});

// ---------- Output ----------
const OUT_DIR = "/home/z/my-project/download";
const OUT_NAME = "معماری-سایت-و-نحوه-ساخت-rev7.docx";
const OUT_PATH = path.join(OUT_DIR, OUT_NAME);

fs.mkdirSync(OUT_DIR, { recursive: true });
Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync(OUT_PATH, buf);
  const stat = fs.statSync(OUT_PATH);
  console.log("✅ Document generated:");
  console.log("   path:", OUT_PATH);
  console.log("   size:", (stat.size / 1024).toFixed(1), "KB");
}).catch(err => {
  console.error("❌ Generation failed:", err);
  process.exit(1);
});
