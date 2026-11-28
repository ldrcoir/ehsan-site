// ============================================================================
// gen_install_guide.js — راهنمای نصب سایت شخصی — نسخه‌ی rev6 (admin/admin)
// ============================================================================
// خروجی: EMA/deployment/02-Rahnama-ye-Nasb-e-Site-rev6.docx
// محتوا: ۱۲ بخش، فارسی، راست‌چین، با تأکید بر رمز پیش‌فرض admin/admin
// ============================================================================
const {
  Document, Packer, Paragraph, TextRun, Header, Footer,
  AlignmentType, HeadingLevel, PageNumber, PageBreak,
  Table, TableRow, TableCell, WidthType, BorderStyle, ShadingType,
  LevelFormat, convertInchesToTwip,
} = require("docx");
const fs = require("fs");
const path = require("path");

// ---------- Palette ----------
const P = {
  primary:   "0F3D5C",   // سرمه‌ای عمیق
  accent:    "C8963E",   // طلایی
  body:      "1A1A1A",
  subtle:    "5A6878",
  rule:      "C8963E",
  bgSoft:    "F4EFE3",
  bgCallout: "FFF6E0",
  border:    "D9CDB4",
  ok:        "1F7A4D",
  warn:      "B85C00",
  danger:    "8B2635",
};
const c = (h) => h.replace("#", "");

// ---------- RTL run/paragraph helpers ----------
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
    spacing: { line: 312, before: opts.before ?? 0, after: opts.after ?? 80 },
    indent: opts.indent ?? { firstLine: 360 },
    children: runs,
  });
}

function heading(text, level = HeadingLevel.HEADING_1, opts = {}) {
  const sizeMap = {
    [HeadingLevel.HEADING_1]: 32,
    [HeadingLevel.HEADING_2]: 28,
    [HeadingLevel.HEADING_3]: 26,
  };
  return new Paragraph({
    bidirectional: true,
    heading: level,
    alignment: AlignmentType.RIGHT,
    spacing: {
      before: level === HeadingLevel.HEADING_1 ? 360 : 240,
      after: 140,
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

function codeBlock(text) {
  return new Paragraph({
    bidirectional: false,
    alignment: AlignmentType.LEFT,
    spacing: { line: 276, before: 80, after: 120 },
    indent: { left: 240, right: 240 },
    shading: { type: ShadingType.CLEAR, fill: "F4F1EA", color: "auto" },
    border: {
      top:    { style: BorderStyle.SINGLE, size: 4, color: c(P.border) },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: c(P.border) },
      left:   { style: BorderStyle.SINGLE, size: 12, color: c(P.accent) },
      right:  { style: BorderStyle.SINGLE, size: 4, color: c(P.border) },
    },
    children: [new TextRun({
      text,
      font: { ascii: "Consolas", hAnsi: "Consolas", cs: "Consolas" },
      size: 20,
      color: "1F2937",
    })],
  });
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

// ---------- Cover ----------
function buildCover() {
  return [
    new Paragraph({
      bidirectional: true,
      alignment: AlignmentType.CENTER,
      spacing: { before: 2400, after: 240 },
      children: [new TextRun({
        text: "راهنمای نصب سایت شخصی",
        rightToLeft: true,
        bold: true,
        color: c(P.primary),
        size: 56,
        font: { ascii: "Vazirmatn", hAnsi: "Vazirmatn", cs: "Vazirmatn" },
      })],
    }),
    new Paragraph({
      bidirectional: true,
      alignment: AlignmentType.CENTER,
      spacing: { after: 720 },
      children: [new TextRun({
        text: "نسخه‌ی rev6 — نصب کامل با رمز پیش‌فرض admin/admin",
        rightToLeft: true,
        color: c(P.accent),
        size: 30,
        font: { ascii: "Vazirmatn", hAnsi: "Vazirmatn", cs: "Vazirmatn" },
      })],
    }),
    // خط طلایی تزئینی
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 480 },
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 18, color: c(P.accent), space: 1 },
      },
      children: [new TextRun({ text: "" })],
    }),
    new Paragraph({
      bidirectional: true,
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
      children: [new TextRun({
        text: "سایت شخصی احسان مراد",
        rightToLeft: true,
        bold: true,
        color: c(P.primary),
        size: 32,
        font: { ascii: "Vazirmatn", hAnsi: "Vazirmatn", cs: "Vazirmatn" },
      })],
    }),
    new Paragraph({
      bidirectional: true,
      alignment: AlignmentType.CENTER,
      spacing: { after: 1600 },
      children: [new TextRun({
        text: "ehsanmorad.ir  •  ehsan-morad.ir  •  ehsanmorad.id.ir",
        color: c(P.subtle),
        size: 22,
        font: { ascii: "Vazirmatn", hAnsi: "Vazirmatn", cs: "Vazirmatn" },
      })],
    }),
    // جعبه خلاصه
    callout("خلاصه‌ی سریع نصب", [
      "۱) فایل ZIP را روی سرور آپلود کن (با scp یا مرورگر پنل VPS).",
      "۲) آن را unzip کن و وارد پوشه‌ی personal-site شو.",
      "۳) دستور  sudo ./install.sh  را اجرا کن — همه‌چیز خودکار نصب می‌شود.",
      "۴) بعد از اتمام نصب، به  https://YOUR_DOMAIN/user-login  برو.",
      "۵) با  username: admin  و  password: admin  وارد شو.",
      "۶) بلافاصله از پنل → تنظیمات → تغییر رمز، رمز قوی بگذار.",
    ], "ok"),
    spacer(240),
    new Paragraph({
      bidirectional: true,
      alignment: AlignmentType.CENTER,
      spacing: { before: 600, after: 0 },
      children: [new TextRun({
        text: "تاریخ انتشار: ۱۴۰۵/۰۹/۰۷ — نسخه‌ی ZIP: ehsan-site-v1.0-rev6",
        rightToLeft: true,
        color: c(P.subtle),
        size: 20,
        italics: true,
        font: { ascii: "Vazirmatn", hAnsi: "Vazirmatn", cs: "Vazirmatn" },
      })],
    }),
  ];
}

// ---------- Body sections ----------
const bodyChildren = [
  // ===== بخش ۱: مقدمه =====
  heading("۱. مقدمه", HeadingLevel.HEADING_1),
  paraFa("این راهنما، نصب کامل سایت شخصی احسان مراد را روی یک سرور مجازی (VPS) با سیستم‌عامل Ubuntu 22.04 یا 24.04 توضیح می‌دهد. نسخه‌ی فعلی rev6 است و رمز پیش‌فرض ادمین در این نسخه admin/admin تنظیم شده است تا کاربر بلافاصله پس از نصب وارد شود و سپس خودش رمز قوی انتخاب کند."),
  paraFa("فایل ZIP که در این راهنما استفاده می‌شود، تمام وابستگی‌ها را در خود دارد (Node.js runtime، Prisma engine، تمام اسکریپت‌ها و فایل‌های static). به این معنا که روی سرور نیازی به اجرای npm install نیست و هیچ اتصال اینترنتی برای نصب پایه لازم نیست. حجم ZIP حدود ۱۴ مگابایت است و پس از unzip شدن حدود ۴۱ مگابایت فضا می‌گیرد."),
  paraFa("این نسخه از سایت بر پایه‌ی Next.js 16، React 19، Prisma 6.11 و SQLite ساخته شده است. تمام محتوا در دیتابیس SQLite ذخیره می‌شود و به‌جز خود فایل ZIP، هیچ سرویس خارجی برای اجرای پایه‌ی سایت لازم نیست."),

  callout("نکته‌ی مهم درباره‌ی رمز پیش‌فرض", [
    "رمز پیش‌فرض admin/admin فقط برای راحتی اولین ورود است.",
    "بلافاصله پس از اولین ورود، از پنل → تنظیمات → تغییر رمز، یک رمز قوی (حداقل ۱۲ کاراکتر) بگذارید.",
    "با تغییر رمز، تمام sessionهای قبلی خودکار باطل می‌شوند (قابلیت امنیتی v1.1).",
    "اگر رمز را فراموش کردید، از دستور  sudo bash scripts/reset-admin-password.sh  روی سرور استفاده کنید.",
  ], "warn"),

  // ===== بخش ۲: پیش‌نیازها =====
  heading("۲. پیش‌نیازها", HeadingLevel.HEADING_1),
  paraFa("قبل از شروع نصب، مطمئن شوید موارد زیر آماده هستند. نصب‌کننده‌ی install.sh خودش وابستگی‌های نرم‌افزاری (Node.js، Nginx، SQLite، Python3، certbot، jq) را در صورت نبودن نصب می‌کند، ولی موارد زیر را باید شما فراهم کنید."),

  heading("۲.۱. سرور مجازی (VPS)", HeadingLevel.HEADING_2),
  paraFa("یک سرور Ubuntu 22.04 یا 24.04 با حداقل ۱ گیگابایت RAM و ۱۰ گیگابایت فضای دیسک. IP سرور شما در این راهنما  31.70.76.10  است. پورت‌های ۸۰ و ۴۴۳ باید باز باشند (این کار را install.sh با ufw انجام می‌دهد ولی اگر فایروال خارجی دارید، باید دستی باز کنید)."),

  heading("۲.۲. دامنه", HeadingLevel.HEADING_2),
  paraFa("دامنه‌ی شما  ehsanmorad.ir  است. رکوردهای DNS باید به IP سرور اشاره کنند. اگر از Cloudflare استفاده می‌کنید، پروکسی نارنجی (Orange Cloud) را فعال کنید تا ترافیک از CDN عبور کند و IP سرور مخفی بماند."),

  heading("۲.۳. فایل ZIP", HeadingLevel.HEADING_2),
  paraFa("نام فایل ZIP رسمی:  ehsan-site-v1.0-rev6-1405-09-07.zip  — حجم حدود ۱۴ مگابایت. این فایل را از ریپوی GitHub (github.com/ldrcoir/ehsan-site) یا از پوشه‌ی  EMA/deployment/01-UPLOAD-ZIP/  در نسخه‌ی آفلاین خود بردارید."),

  heading("۲.۴. کلید reCAPTCHA (اختیاری ولی توصیه‌شده)", HeadingLevel.HEADING_2),
  paraFa("برای فرم تماس، به یک سایت reCAPTCHA v2 نیاز دارید. به آدرس  https://www.google.com/recaptcha/admin  بروید، یک سایت v2 ثبت کنید و Site Key و Secret Key را یادداشت کنید. این مرحله می‌تواند بعد از نصب هم انجام شود."),

  // ===== بخش ۳: آپلود ZIP =====
  heading("۳. آپلود ZIP به سرور", HeadingLevel.HEADING_1),
  paraFa("دو راه برای آپلود فایل ZIP به سرور وجود دارد. هر دو روش معادل هستند؛ روش اول برای کاربرانی است که ترمینال دارند، روش دوم برای کاربرانی که فقط پنل وب VPS را در دسترس دارند."),

  heading("۳.۱. روش اول: آپلود با scp (توصیه‌شده)", HeadingLevel.HEADING_2),
  paraFa("روی کامپیوتر شخصی خود، در پوشه‌ای که فایل ZIP قرار دارد، این دستور را اجرا کنید:"),
  codeBlock(`# فرض: فایل ZIP در پوشه‌ی فعلی است
# به‌جای YOUR_SSH_KEY مسیر فایل کلید SSH و به‌جای root یوزر سرور را بنویسید
scp -i ~/.ssh/YOUR_SSH_KEY \\
    ehsan-site-v1.0-rev6-1405-09-07.zip \\
    root@31.70.76.10:/root/`),
  paraFa("اگر با پسورد وارد می‌شوید (نه کلید SSH)، فلگ  -i  را حذف کنید:"),
  codeBlock(`scp ehsan-site-v1.0-rev6-1405-09-07.zip root@31.70.76.10:/root/`),

  heading("۳.۲. روش دوم: آپلود از پنل وب VPS", HeadingLevel.HEADING_2),
  paraFa("بسیاری از ارائه‌دهندگان VPS (مثل Hetzner، Contabo، OVH) پنل وبی دارند که با مرورگر قابل دسترسی است. وارد پنل شوید، بخش File Manager یا NoVNC را باز کنید، فایل ZIP را روی سرور drag-and-drop کنید. اگر هیچ‌کدام موجود نیست، از روش سوم استفاده کنید."),

  heading("۳.۳. روش سوم: دانلود مستقیم از GitHub روی سرور", HeadingLevel.HEADING_2),
  paraFa("اگر سرور شما به اینترنت وصل است، می‌توانید فایل را مستقیم روی سرور دانلود کنید. ابتدا با SSH وارد سرور شوید، سپس:"),
  codeBlock(`cd /root
wget https://github.com/ldrcoir/ehsan-site/raw/main/ \\
  EMA/deployment/01-UPLOAD-ZIP/ehsan-site-v1.0-rev6-1405-09-07.zip

# یا با curl:
curl -L -o ehsan-site-v1.0-rev6-1405-09-07.zip \\
  https://github.com/ldrcoir/ehsan-site/raw/main/ \\
  EMA/deployment/01-UPLOAD-ZIP/ehsan-site-v1.0-rev6-1405-09-07.zip`),

  // ===== بخش ۴: استخراج و اجرای install.sh =====
  heading("۴. استخراج ZIP و اجرای install.sh", HeadingLevel.HEADING_1),
  paraFa("بعد از آپلود، وارد سرور شوید (با SSH) و دستورات زیر را به ترتیب اجرا کنید. کل فرآیند نصب بین ۲ تا ۵ دقیقه طول می‌کشد."),

  heading("۴.۱. استخراج ZIP", HeadingLevel.HEADING_2),
  codeBlock(`cd /root
unzip ehsan-site-v1.0-rev6-1405-09-07.zip
cd personal-site
ls -la`),
  paraFa("بعد از  ls -la  باید فایل‌های زیر را ببینید:  install.sh، server.js، package.json، VERSION.txt، README.md، .env.example، و پوشه‌های  scripts/، src/، prisma/، public/، node_modules/، .next/."),

  heading("۴.۲. اجرای install.sh", HeadingLevel.HEADING_2),
  paraFa("نصب باید با دسترسی root اجرا شود. اگر دامنه‌ی شما از قبل به IP سرور وصل است، نام دامنه را به install.sh بدهید تا nginx و certbot خودکار تنظیم شوند."),
  codeBlock(`# حالت ساده (بدون دامنه — فقط IP):
sudo ./install.sh

# حالت با دامنه (توصیه‌شده — nginx و HTTPS خودکار):
sudo ./install.sh --domain ehsanmorad.ir

# حالت با دامنه + قفل کانال نگهداری روی IP شما:
sudo ./install.sh --domain ehsanmorad.ir --ip-allowlist "YOUR.IP.ADDRESS"`),
  paraFa("نصب‌کننده این کارها را انجام می‌دهد:"),
  paraFa("• بررسی و نصب وابستگی‌ها (Node.js، Nginx، SQLite، Python3، certbot، jq) — هرکدام که نباشد فقط همان نصب می‌شود.", { indent: { firstLine: 0 } }),
  paraFa("• ساخت کاربر سیستم  ehsan  و انتقال فایل‌ها به  /home/ehsan/personal-site/.", { indent: { firstLine: 0 } }),
  paraFa("• ساخت دیتابیس SQLite با ۲۴ جدول و seed کردن محتوای اولیه.", { indent: { firstLine: 0 } }),
  paraFa("• ساخت کاربر ادمین با username=admin و password=admin (رمز پیش‌فرض).", { indent: { firstLine: 0 } }),
  paraFa("• ساخت SESSION_SECRET، MAINTENANCE_TOKEN، MAINTENANCE_EDIT_TOKEN، MAINTENANCE_ENC_KEY و ذخیره در فایل .env.", { indent: { firstLine: 0 } }),
  paraFa("• ساخت سرویس systemd به نام  personal-site  (auto-restart + boot-time).", { indent: { firstLine: 0 } }),
  paraFa("• تنظیم Nginx به‌عنوان reverse-proxy روی پورت‌های ۸۰ و ۴۴۳.", { indent: { firstLine: 0 } }),
  paraFa("• تنظیم فایروال ufw (فقط پورت‌های ۲۲، ۸۰، ۴۴۳ باز).", { indent: { firstLine: 0 } }),
  paraFa("• ساخت cron job برای بک‌آپ شبانه (هر شب ۳ بامداد، نگه‌داری ۷ نسخه).", { indent: { firstLine: 0 } }),
  paraFa("• اگر  --domain  داده باشید، certbot به‌صورت خودکار گواهی SSL می‌گیرد.", { indent: { firstLine: 0 } }),

  callout("نشانه‌های نصب موفق", [
    "پیام  ✅ دیتابیس seed شد  و  ورود پیش‌فرض: admin / admin  چاپ شود.",
    "پیام  ✅ سرویس personal-site فعال شد  چاپ شود.",
    "پیام  ✅ Nginx تنظیم شد  چاپ شود.",
    "توکن‌های MAINTENANCE_TOKEN و MAINTENANCE_EDIT_TOKEN یک بار چاپ شوند (یادداشت کنید!).",
    "آدرس سایت به‌صورت  https://ehsanmorad.ir  چاپ شود.",
  ], "ok"),

  // ===== بخش ۵: ورود ادمین =====
  heading("۵. ورود ادمین با admin/admin", HeadingLevel.HEADING_1),
  paraFa("بعد از اتمام نصب، مرورگر را باز کنید و به آدرس زیر بروید:"),
  codeBlock(`https://ehsanmorad.ir/user-login
# یا اگر دامنه ست نکرده‌اید:
http://31.70.76.10/user-login`),
  paraFa("در صفحه‌ی ورود، مقادیر زیر را وارد کنید:"),
  callout("ورود پیش‌فرض", [
    "نام کاربری:  admin",
    "رمز عبور:  admin",
    "این رمز پیش‌فرض است و باید بلافاصله عوض شود.",
  ], "warn"),

  heading("۵.۱. اگر ورود کار نکرد", HeadingLevel.HEADING_2),
  paraFa("اگر بعد از وارد کردن admin/admin پیام «نام کاربری یا رمز اشتباه است» دریافت کردید، احتمالاً کاربر ادمین در دیتابیس ساخته نشده است. این مورد را بررسی کنید:"),
  codeBlock(`sudo sqlite3 /home/ehsan/personal-site/db/custom.db \\
  "SELECT username, role, active FROM AccessUser;"
# باید خروجی این باشد:
# admin|owner|1`),
  paraFa("اگر خروجی خالی بود، دستور seed را دستی اجرا کنید:"),
  codeBlock(`cd /home/ehsan/personal-site
sudo -u ehsan python3 scripts/seed_access_users.py
# خروجی باید:
# ✅ Admin user created:
#    username: admin
#    password: admin`),

  // ===== بخش ۶: تغییر رمز ادمین =====
  heading("۶. تغییر رمز ادمین (الزامي)", HeadingLevel.HEADING_1),
  callout("هشدار امنیتی مهم", [
    "رمز پیش‌فرض admin/admin به‌راحتی قابل حدس است.",
    "اگر آن را عوض نکنید، هر کسی که آدرس سایت را بداند می‌تواند وارد پنل ادمین شود.",
    "بلافاصله پس از اولین ورود، رمز را عوض کنید.",
  ], "danger"),

  heading("۶.۱. مراحل تغییر رمز از پنل", HeadingLevel.HEADING_2),
  paraFa("۱. در پنل ادمین، به تب  تنظیمات  بروید (آیکون چرخ‌دنده در منوی بالا).", { indent: { firstLine: 0 } }),
  paraFa("۲. بخش  تغییر رمز  را پیدا کنید.", { indent: { firstLine: 0 } }),
  paraFa("۳. رمز فعلی (admin) را وارد کنید.", { indent: { firstLine: 0 } }),
  paraFa("۴. رمز جدید را وارد کنید — حداقل ۱۲ کاراکتر، ترکیبی از حروف بزرگ و کوچک، عدد و علامت.", { indent: { firstLine: 0 } }),
  paraFa("۵. رمز جدید را تکرار کنید.", { indent: { firstLine: 0 } }),
  paraFa("۶. روی دکمه‌ی  ذخیره  کلیک کنید.", { indent: { firstLine: 0 } }),
  paraFa("۷. بعد از ذخیره، شما از سیستم خارج می‌شوید و باید با رمز جدید وارد شوید.", { indent: { firstLine: 0 } }),

  heading("۶.۲. اگر رمز را فراموش کردید", HeadingLevel.HEADING_2),
  paraFa("اگر رمز جدید را فراموش کردید، از دستور زیر روی سرور استفاده کنید — این دستور یک رمز تصادفی ۱۶ کاراکتری تولید می‌کند و فقط یک بار چاپ می‌کند:"),
  codeBlock(`cd /home/ehsan/personal-site
sudo bash scripts/reset-admin-password.sh

# خروجی نمونه:
# ✅ رمز ادمین ریست شد!
#    username: admin
#    password: Xk7mP9qR2vL5nB8w
# (این رمز را یادداشت کنید و بعد از ورود، دوباره عوضش کنید)`),

  // ===== بخش ۷: تنظیم reCAPTCHA =====
  heading("۷. تنظیم reCAPTCHA", HeadingLevel.HEADING_1),
  paraFa("بدون reCAPTCHA، فرم تماس سایت کار نمی‌کند. برای فعال‌سازی:"),
  paraFa("۱. به  https://www.google.com/recaptcha/admin  بروید.", { indent: { firstLine: 0 } }),
  paraFa("۲. روی  +  کلیک کنید و یک سایت جدید ثبت کنید.", { indent: { firstLine: 0 } }),
  paraFa("۳. نوع reCAPTCHA را  v2  و  I'm not a robot checkbox  انتخاب کنید.", { indent: { firstLine: 0 } }),
  paraFa("۴. دامنه‌های خود را اضافه کنید:  ehsanmorad.ir  و  ehsan-morad.ir  و  ehsanmorad.id.ir.", { indent: { firstLine: 0 } }),
  paraFa("۵. بعد از ثبت، دو کلید دریافت می‌کنید:  Site Key  و  Secret Key.", { indent: { firstLine: 0 } }),
  paraFa("۶. روی سرور، فایل .env را ویرایش کنید:", { indent: { firstLine: 0 } }),
  codeBlock(`sudo nano /home/ehsan/personal-site/.env

# این دو خط را پیدا و پر کنید:
RECAPTCHA_SECRET="6LcXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
NEXT_PUBLIC_RECAPTCHA_SITEKEY="6LcYYYYYYYYYYYYYYYYYYYYYYYYYYYYY"

# ذخیره: Ctrl+O, Enter
# خروج: Ctrl+X`),
  paraFa("۷. سرویس را restart کنید:", { indent: { firstLine: 0 } }),
  codeBlock(`sudo systemctl restart personal-site
sudo systemctl status personal-site
# باید ببینید: active (running)`),

  // ===== بخش ۸: تنظیم ربات‌ها =====
  heading("۸. تنظیم ربات Bale و Telegram", HeadingLevel.HEADING_1),
  paraFa("برای دریافت پیام‌های فرم تماس از طریق ربات، باید webhook تنظیم کنید. install.sh سه راز تولید می‌کند:  BALE_WEBHOOK_SECRET  و  TELEGRAM_WEBHOOK_SECRET  که در فایل .env ذخیره می‌شوند."),

  heading("۸.۱. ربات Bale", HeadingLevel.HEADING_2),
  paraFa("۱. در Bale، با  @BotFather  یک ربات بسازید و توکن را بگیرید.", { indent: { firstLine: 0 } }),
  paraFa("۲. توکن را در فایل .env بگذارید:", { indent: { firstLine: 0 } }),
  codeBlock(`sudo nano /home/ehsan/personal-site/.env
BALE_BOT_TOKEN="123456789:ABCdefGHI..."`),
  paraFa("۳. webhook را تنظیم کنید (با curl از روی سرور):", { indent: { firstLine: 0 } }),
  codeBlock(`SECRET=$(sudo grep BALE_WEBHOOK_SECRET /home/ehsan/personal-site/.env | cut -d= -f2 | tr -d '"')
TOKEN="123456789:ABCdefGHI..."

curl -X POST "https://api.bale.ai/bot\${TOKEN}/setWebhook" \\
  -H "Content-Type: application/json" \\
  -d "{\"url\": \"https://ehsanmorad.ir/api/bale/webhook\", \"secret_token\": \"\${SECRET}\"}"`),

  heading("۸.۲. ربات Telegram", HeadingLevel.HEADING_2),
  paraFa("۱. در Telegram، با  @BotFather  یک ربات بسازید و توکن را بگیرید.", { indent: { firstLine: 0 } }),
  paraFa("۲. توکن را در فایل .env بگذارید:", { indent: { firstLine: 0 } }),
  codeBlock(`sudo nano /home/ehsan/personal-site/.env
TELEGRAM_BOT_TOKEN="123456789:ABCdefGHI..."`),
  paraFa("۳. webhook را تنظیم کنید:", { indent: { firstLine: 0 } }),
  codeBlock(`SECRET=$(sudo grep TELEGRAM_WEBHOOK_SECRET /home/ehsan/personal-site/.env | cut -d= -f2 | tr -d '"')
TOKEN="123456789:ABCdefGHI..."

curl -X POST "https://api.telegram.org/bot\${TOKEN}/setWebhook" \\
  -H "Content-Type: application/json" \\
  -d "{\"url\": \"https://ehsanmorad.ir/api/telegram/webhook\", \"secret_token\": \"\${SECRET}\"}"`),

  // ===== بخش ۹: کانال نگهداری =====
  heading("۹. کانال نگهداری اختصاصی", HeadingLevel.HEADING_1),
  paraFa("install.sh سه راز برای کانال نگهداری تولید می‌کند:"),
  paraFa("•  MAINTENANCE_TOKEN  — برای خواندن (status، db-stats، security-logs، messages، chats، backup).", { indent: { firstLine: 0 } }),
  paraFa("•  MAINTENANCE_EDIT_TOKEN  — برای ویرایش (texts.set، settings.set، nav.*، clip.*، equipment.set، export-all).", { indent: { firstLine: 0 } }),
  paraFa("•  MAINTENANCE_ENC_KEY  — کلید AES-256-GCM برای رمزنگاری درخواست و پاسخ.", { indent: { firstLine: 0 } }),
  paraFa("این سه راز فقط یک بار در خروجی install.sh چاپ می‌شوند و در فایل .env ذخیره می‌شوند. اگر یادداشت نکرده‌اید:"),
  codeBlock(`sudo cat /home/ehsan/personal-site/.env | grep MAINTENANCE`),

  heading("۹.۱. تست کانال نگهداری", HeadingLevel.HEADING_2),
  paraFa("روی خود سرور، برای تست status:"),
  codeBlock(`cd /home/ehsan/personal-site
bash scripts/maintenance.sh status

# خروجی باید:
# ✅ کانال پاسخ داد
# {
#   "ok": true,
#   "version": "1.0 rev6",
#   "uptime": ...,
#   "db": { "messages": 0, "chats": 0 }
# }`),

  heading("۹.۲. قفل کانال روی IP شما", HeadingLevel.HEADING_2),
  paraFa("برای امنیت بیشتر، می‌توانید کانال را روی IP خود قفل کنید تا حتی اگر توکن لو برود، از IP دیگر کار نکند:"),
  codeBlock(`sudo ./install.sh --ip-allowlist "YOUR.IP.ADDRESS"
# یا چند IP:
sudo ./install.sh --ip-allowlist "1.2.3.4,5.6.7.8"`),
  paraFa("برای حالت «فقط دستیار AI» (حتی actionهای خواندن هم نیاز به EDIT_TOKEN دارند):"),
  codeBlock(`sudo ./install.sh --ai-bind`),

  // ===== بخش ۱۰: خطاهای رایج =====
  heading("۱۰. خطاهای رایج و راه‌حل", HeadingLevel.HEADING_1),

  heading("۱۰.۱. نصب در خط  install.sh  شکست خورد", HeadingLevel.HEADING_2),
  paraFa("install.sh قابلیت idempotent دارد — یعنی می‌توانید دوباره اجرا کنید و کار نیمه‌کاره را ادامه می‌دهد. اول logs را ببینید:"),
  codeBlock(`sudo journalctl -u personal-site -n 50
sudo tail -100 /var/log/nginx/error.log`),
  paraFa("سپس دوباره install.sh را اجرا کنید:"),
  codeBlock(`cd /home/ehsan/personal-site
sudo ./install.sh --domain ehsanmorad.ir`),

  heading("۱۰.۲. سایت بالا نمی‌آید (۵۰۲ Bad Gateway)", HeadingLevel.HEADING_2),
  paraFa("معمولاً سرویس personal-site پایین است. بررسی کنید:"),
  codeBlock(`sudo systemctl status personal-site
# اگر failed بود:
sudo systemctl restart personal-site
sudo systemctl status personal-site`),
  paraFa("اگر باز هم failed بود، logs را ببینید:"),
  codeBlock(`sudo journalctl -u personal-site -n 30 --no-pager`),

  heading("۱۰.۳. ورود admin/admin کار نمی‌کند", HeadingLevel.HEADING_2),
  paraFa("به بخش ۵.۱  مراجعه کنید — کاربر ادمین را دستی بسازید:"),
  codeBlock(`cd /home/ehsan/personal-site
sudo -u ehsan python3 scripts/seed_access_users.py`),

  heading("۱۰.۴. HTTPS کار نمی‌کند (گواهی SSL نگرفته)", HeadingLevel.HEADING_2),
  paraFa("ممکن است DNS هنوز وصل نشده باشد. بررسی کنید:"),
  codeBlock(`dig ehsanmorad.ir +short
# باید IP سرور شما را برگرداند: 31.70.76.10`),
  paraFa("اگر DNS درست است، certbot را دستی اجرا کنید:"),
  codeBlock(`sudo certbot --nginx -d ehsanmorad.ir -d www.ehsanmorad.ir \\
  --non-interactive --agree-tos -m your@email.com --redirect`),

  heading("۱۰.۵. فرم تماس خطا می‌دهد", HeadingLevel.HEADING_2),
  paraFa("احتمالاً reCAPTCHA تنظیم نشده. به بخش ۷  مراجعه کنید."),

  // ===== بخش ۱۱: بک‌آپ و انتقال =====
  heading("۱۱. بک‌آپ و انتقال به سرور دیگر", HeadingLevel.HEADING_1),
  paraFa("install.sh یک cron job می‌سازد که هر شب ساعت ۳ بامداد از دیتابیس و فایل‌های مهم بک‌آپ می‌گیرد و ۷ نسخه را نگه می‌دارد. بک‌آپ‌ها در مسیر  /home/ehsan/personal-site/backups/  ذخیره می‌شوند."),

  heading("۱۱.۱. بک‌آپ دستی", HeadingLevel.HEADING_2),
  codeBlock(`cd /home/ehsan/personal-site
sudo bash scripts/auto-backup.sh
ls -la backups/`),

  heading("۱۱.۲. انتقال کامل به سرور دیگر", HeadingLevel.HEADING_2),
  paraFa("برای انتقال کامل سایت (دیتابیس + .env + بک‌آپ‌ها) به سرور جدید:"),
  paraFa("۱. روی سرور قدیمی:  bash scripts/export-site.sh  — یک فایل tarball می‌سازد.", { indent: { firstLine: 0 } }),
  paraFa("۲. فایل tarball را به سرور جدید منتقل کنید (با scp).", { indent: { firstLine: 0 } }),
  paraFa("۳. روی سرور جدید، اول install.sh را اجرا کنید (نصب پایه).", { indent: { firstLine: 0 } }),
  paraFa("۴. سپس tarball را import کنید:  sudo bash scripts/import-site.sh <tarball>.", { indent: { firstLine: 0 } }),

  // ===== بخش ۱۲: پشتیبانی =====
  heading("۱۲. پشتیبانی و رفرنس", HeadingLevel.HEADING_1),

  heading("۱۲.۱. فایل‌های مهم روی سرور", HeadingLevel.HEADING_2),
  codeBlock(`/home/ehsan/personal-site/
├── install.sh                    # نصب‌کننده (idempotent)
├── server.js                     # standalone Next.js server
├── package.json                  # نسخه‌ی پروژه
├── VERSION.txt                   # تاریخچه نسخه‌ها
├── README.md                     # راهنمای سریع
├── .env                          # کلیدهای محیطی (chmod 600)
├── .env.example                  # نمونه‌ی کلیدها
├── db/custom.db                  # دیتابیس SQLite
├── db/.admin-initial-password.txt # یادآور رمز پیش‌فرض (chmod 600)
├── backups/                      # بک‌آپ‌های شبانه
├── scripts/                      # اسکریپت‌های نگهداری
├── prisma/schema.prisma          # ساختار دیتابیس
├── src/                          # سورس سایت (با کامنت فارسی)
├── public/                       # فایل‌های static
├── node_modules/                 # وابستگی‌ها (pre-installed)
└── .next/                        # build خروجی
`),

  heading("۱۲.۲. دستورات پرکاربرد", HeadingLevel.HEADING_2),
  codeBlock(`# وضعیت سرویس:
sudo systemctl status personal-site

# restart سرویس:
sudo systemctl restart personal-site

# دیدن logs:
sudo journalctl -u personal-site -f

# تست nginx:
sudo nginx -t

# restart nginx:
sudo systemctl restart nginx

# بک‌آپ دستی:
cd /home/ehsan/personal-site && sudo bash scripts/auto-backup.sh

# ریست رمز ادمین:
sudo bash scripts/reset-admin-password.sh

# وضعیت کانال نگهداری:
bash scripts/maintenance.sh status

# ویرایش رمز شده از راه دور:
bash scripts/maintenance.sh --edit texts.set \\
  --json '{"key":"home_title","value_fa":"سلام دنیا"}'

# توقف کامل سرویس (برای تعمیر):
sudo systemctl stop personal-site

# حذف نصب (فقط در صورت نیاز):
sudo systemctl stop personal-site
sudo systemctl disable personal-site
sudo rm -rf /home/ehsan/personal-site
sudo rm /etc/nginx/sites-enabled/ehsanmorad.conf
sudo systemctl reload nginx`),

  heading("۱۲.۳. توضیح سایز ZIP (۱۴ مگابایت)", HeadingLevel.HEADING_2),
  paraFa("ZIP شامل تمام وابستگی‌های runtime است تا روی سرور نیازی به npm install نباشد. تفکیک محتوا:"),
  codeBlock(`node_modules/           33 MB  →  ۱۷ MB Prisma engine + ۱۳ MB Next.js + بقیه
.next/                   6.3 MB  →  build production (server.js + static)
src/                     1.3 MB  →  سورس سایت
scripts/ + install.sh    200 KB  →  اسکریپت‌های سرور
docs/ + README            10 KB
─────────────────────────────────
گسترده (uncompressed):    41 MB
فشرده (ZIP):               14 MB  (JavaScript ~3:1 فشرده می‌شود)`),
  paraFa("این سایز قابل کاهش نیست چون:"),
  paraFa("• Prisma engine (۱۷ MB) باینری native برای Linux Debian است — بدون آن SQLite کار نمی‌کند.", { indent: { firstLine: 0 } }),
  paraFa("• Next.js framework نمی‌تواند حذف شود.", { indent: { firstLine: 0 } }),
  paraFa("• اگر node_modules حذف شود، VPS باید npm install کند — یعنی نیاز به اینترنت + ۵-۱۰ دقیقه + خطر نسخه drift.", { indent: { firstLine: 0 } }),
  paraFa("• حالت standalone یعنی «unzip و run» — امن‌ترین راه.", { indent: { firstLine: 0 } }),

  heading("۱۲.۴. راهنماهای مرتبط", HeadingLevel.HEADING_2),
  paraFa("در پوشه‌ی  EMA/deployment/  سه راهنمای دیگر هم هست:"),
  paraFa("•  03-Rahnama-ye-Vasl-e-AI.docx  — راهنمای وصل AI به کانال نگهداری (۴ لایه امنیتی).", { indent: { firstLine: 0 } }),
  paraFa("•  04-Rahnama-ye-Agent-Arzontar.docx  — راهنمای استفاده از agent ارزان‌تر اگر AI اصلی گران شد.", { indent: { firstLine: 0 } }),
  paraFa("•  05-CHEAT-SHEET.txt  — تمام فرمان‌ها در یک فایل متنی.", { indent: { firstLine: 0 } }),
  paraFa("•  README.md  — نقشه‌ی پوشه و ترتیب مطالعه.", { indent: { firstLine: 0 } }),

  callout("نتیجه‌گیری", [
    "نصب کامل با یک دستور:  sudo ./install.sh --domain ehsanmorad.ir",
    "ورود پیش‌فرض:  admin / admin  (بلافاصله عوض کنید).",
    "کانال نگهداری + بک‌آپ خودکار به‌صورت پیش‌فرض فعال است.",
    "اگر مشکلی بود، بخش ۱۰ (خطاهای رایج) را ببینید.",
  ], "ok"),
];

// ---------- Footer ----------
function pageFooter() {
  return new Footer({
    children: [new Paragraph({
      bidirectional: true,
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: "راهنمای نصب سایت شخصی — rev6  •  صفحه‌ی  ",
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
  title: "راهنمای نصب سایت شخصی — rev6",
  description: "راهنمای نصب کامل سایت شخصی با رمز پیش‌فرض admin/admin",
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
    // Cover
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
    // Body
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
const OUT_NAME = "راهنمای-نصب-سایت-rev6.docx";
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
