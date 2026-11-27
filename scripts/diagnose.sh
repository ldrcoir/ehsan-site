#!/bin/bash
# ============================================================================
# diagnose.sh — اسکریپت تشخیص مشکلات نصب (rev8)
# ============================================================================
# این اسکریپت را روی سرور اجرا کن تا ببینی کجای نصب مشکل دارد.
#   sudo bash scripts/diagnose.sh
# ============================================================================
set +e  # خطاها اسکریپت را متوقف نکنند — همه‌ی چک‌ها اجرا شوند

# رنگ‌ها
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'  # No Color

ok()    { echo -e "  ${GREEN}✅ $1${NC}"; }
fail()  { echo -e "  ${RED}❌ $1${NC}"; }
warn()  { echo -e "  ${YELLOW}⚠ $1${NC}"; }
info()  { echo -e "  ${CYAN}ℹ $1${NC}"; }

# مسیر پروژه — از مسیر این اسکریپت
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

echo "=========================================="
echo "  diagnose.sh — تشخیص مشکلات نصب"
echo "  پروژه: $PROJECT_ROOT"
echo "=========================================="
echo ""

# ----------------------------------------------------------------------------
# 1. سرویس personal-site
# ----------------------------------------------------------------------------
echo "1️⃣  سرویس personal-site"
if systemctl is-active --quiet personal-site 2>/dev/null; then
    ok "سرویس فعال است"
    UPTIME=$(systemctl show -p ActiveEnterTimestamp personal-site 2>/dev/null | cut -d= -f2)
    info "شروع: $UPTIME"
else
    fail "سرویس غیرفعال است"
    info "راه‌حل: sudo systemctl start personal-site"
    info "لاگ: sudo journalctl -u personal-site -n 30"
fi
echo ""

# ----------------------------------------------------------------------------
# 2. لاگ‌های اخیر سرویس
# ----------------------------------------------------------------------------
echo "2️⃣  لاگ‌های سرویس — فقط خطاهای واقعی (نه اسپم restart)"
# v1.0 rev9: فیلتر خطوط systemd «Scheduled restart» که لاگ را پر می‌کنند
LOGS=$(journalctl -u personal-site --no-pager -n 200 2>/dev/null | grep -aviE "scheduled restart|systemd\[1\]|started personal|stopping|stopped|consuming|unit entered|failed with result" | tail -12)
if [ -n "$LOGS" ]; then
    echo "$LOGS" | sed 's/^/    /'
    # بررسی خطاهای رایج
    if echo "$LOGS" | grep -qi "EADDRINUSE"; then
        fail "پورت ۳۰۰۰ اشغال است — سرویس دیگری روی آن اجرا می‌شود"
        info "راه‌حل: sudo lsof -i :3000  و سپس kill"
    fi
    if echo "$LOGS" | grep -qi "SQLITE_CANTOPEN"; then
        fail "دیتابیس باز نمی‌شود — مشکل دسترسی فایل"
        info "راه‌حل: sudo chown -R ehsansite:ehsansite $PROJECT_ROOT/db"
    fi
    if echo "$LOGS" | grep -qi "Cannot find module"; then
        fail "ماژول گم شده — node_modules ناقص است"
        info "راه‌حل: ZIP را دوباره extract کن"
    fi
    if echo "$LOGS" | grep -qi "openssl\|libcrypto\|libssl"; then
        fail "مشکل openssl — موتور Prisma با نسخه‌ی openssl سازگار نیست"
        info "باید openssl 3.0+ باشد (Ubuntu 22.04+)"
    fi
    if echo "$LOGS" | grep -qi "prisma"; then
        fail "مشکل Prisma — جزئیات در خطوط بالا"
    fi
else
    warn "خطای مشخصی در لاگ نیست"
fi

# نسخه‌های کلیدی — علت‌های رایج کرش
echo ""
info "node:    $(node -v 2>/dev/null || echo 'NOT FOUND')"
info "openssl: $(openssl version 2>/dev/null || echo 'NOT FOUND') — باید 3.0+ باشد"
echo ""

# ----------------------------------------------------------------------------
# 3. Nginx
# ----------------------------------------------------------------------------
echo "3️⃣  Nginx"
if command -v nginx >/dev/null 2>&1; then
    ok "nginx نصب است: $(nginx -v 2>&1)"
    if nginx -t 2>&1 | grep -q "successful"; then
        ok "nginx config معتبر است"
    else
        fail "nginx config نامعتبر است"
        nginx -t 2>&1 | tail -5 | sed 's/^/    /'
    fi
    if systemctl is-active --quiet nginx 2>/dev/null; then
        ok "سرویس nginx فعال است"
    else
        fail "سرویس nginx غیرفعال است"
        info "راه‌حل: sudo systemctl start nginx"
    fi
    # بررسی کانفیگ ehsanmorad
    if [ -f /etc/nginx/sites-available/nginx-ehsanmorad.conf ]; then
        ok "کانفیگ ehsanmorad وجود دارد"
        if [ -L /etc/nginx/sites-enabled/nginx-ehsanmorad.conf ]; then
            ok "symlink در sites-enabled وجود دارد"
        else
            fail "symlink در sites-enabled نیست"
            info "راه‌حل: sudo ln -sf /etc/nginx/sites-available/nginx-ehsanmorad.conf /etc/nginx/sites-enabled/"
        fi
    else
        fail "کانفیگ ehsanmorad وجود ندارد"
        info "راه‌حل: sudo cp $PROJECT_ROOT/nginx-ehsanmorad.conf /etc/nginx/sites-available/"
    fi
else
    fail "nginx نصب نیست"
    info "راه‌حل: sudo apt-get install -y nginx"
fi
echo ""

# ----------------------------------------------------------------------------
# 4. تست اتصال localhost
# ----------------------------------------------------------------------------
echo "4️⃣  تست اتصال localhost"
CODE_3000=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 http://localhost:3000/ 2>/dev/null || echo "000")
if [ "$CODE_3000" = "200" ]; then
    ok "App (localhost:3000): 200 OK"
else
    fail "App (localhost:3000): $CODE_3000"
    info "سرویس اپ روی پورت ۳۰۰۰ پاسخ نمی‌دهد"
fi

CODE_80=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 http://localhost:80/ 2>/dev/null || echo "000")
if [ "$CODE_80" = "200" ] || [ "$CODE_80" = "301" ] || [ "$CODE_80" = "302" ] || [ "$CODE_80" = "308" ]; then
    ok "Nginx (localhost:80): $CODE_80"
else
    fail "Nginx (localhost:80): $CODE_80"
    info "nginx به اپ proxy نمی‌کند یا خودش مشکل دارد"
fi

CODE_443=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 https://localhost/ 2>/dev/null || echo "000")
if [ "$CODE_443" = "200" ] || [ "$CODE_443" = "301" ] || [ "$CODE_443" = "302" ]; then
    ok "HTTPS (localhost:443): $CODE_443"
else
    warn "HTTPS (localhost:443): $CODE_443 — ممکن است گواهی گرفته نشده باشد"
fi
echo ""

# ----------------------------------------------------------------------------
# 5. فایل‌های کلیدی
# ----------------------------------------------------------------------------
echo "5️⃣  فایل‌های کلیدی"
FILES=(
    "$PROJECT_ROOT/.env"
    "$PROJECT_ROOT/db/custom.db"
    "$PROJECT_ROOT/server.js"
    "$PROJECT_ROOT/package.json"
    "$PROJECT_ROOT/prisma/schema.prisma"
    "$PROJECT_ROOT/node_modules/@prisma/client"
    "$PROJECT_ROOT/node_modules/bcryptjs"
    "$PROJECT_ROOT/nginx-ehsanmorad.conf"
    "$PROJECT_ROOT/install.sh"
    "/etc/nginx/sites-available/nginx-ehsanmorad.conf"
    "/etc/systemd/system/personal-site.service"
)
for f in "${FILES[@]}"; do
    if [ -e "$f" ]; then
        PERMS=$(stat -c '%a' "$f" 2>/dev/null || echo "?")
        SIZE=$(stat -c '%s' "$f" 2>/dev/null || echo "?")
        OWNER=$(stat -c '%U:%G' "$f" 2>/dev/null || echo "?")
        ok "$f"
        info "  perms=$PERMS, owner=$OWNER, size=$SIZE"
    else
        fail "$f — MISSING"
    fi
done
echo ""

# ----------------------------------------------------------------------------
# 6. دیتابیس
# ----------------------------------------------------------------------------
echo "6️⃣  دیتابیس SQLite"
DB="$PROJECT_ROOT/db/custom.db"
if [ -f "$DB" ]; then
    ok "فایل دیتابیس وجود دارد"
    TABLES=$(sqlite3 "$DB" "SELECT count(*) FROM sqlite_master WHERE type='table';" 2>/dev/null || echo "0")
    if [ "$TABLES" -lt 20 ]; then
        fail "فقط $TABLES جدول وجود دارد — باید ۲۴ باشد"
        info "راه‌حل: cd $PROJECT_ROOT && sudo python3 scripts/apply_schema.py"
    else
        ok "$TABLES جدول وجود دارد"
    fi
    ADMIN_CHECK=$(sqlite3 "$DB" "SELECT count(*) FROM AccessUser WHERE username='admin';" 2>/dev/null || echo "0")
    if [ "$ADMIN_CHECK" = "1" ]; then
        ok "کاربر admin وجود دارد (ورود: admin/admin)"
    else
        fail "کاربر admin وجود ندارد"
        info "راه‌حل: cd $PROJECT_ROOT && sudo python3 scripts/seed_access_users.py"
    fi
else
    fail "فایل دیتابیس وجود ندارد: $DB"
    info "راه‌حل: cd $PROJECT_ROOT && sudo python3 scripts/apply_schema.py"
fi
echo ""

# ----------------------------------------------------------------------------
# 7. فایروال
# ----------------------------------------------------------------------------
echo "7️⃣  فایروال UFW"
if command -v ufw >/dev/null 2>&1; then
    if ufw status 2>/dev/null | grep -q "active"; then
        ok "فایروال فعال است"
        ufw status 2>/dev/null | grep -E "22|80|443" | sed 's/^/    /'
    else
        warn "فایروال غیرفعال است (توصیه می‌شود فعال شود)"
        info "راه‌حل: sudo ufw allow 22,80,443/tcp && sudo ufw enable"
    fi
else
    warn "ufw نصب نیست"
fi
echo ""

# ----------------------------------------------------------------------------
# 8. DNS و دامنه
# ----------------------------------------------------------------------------
echo "8️⃣  DNS و دامنه"
SERVER_IP=$(curl -s --max-time 5 https://api.ipify.org 2>/dev/null || hostname -I 2>/dev/null | awk '{print $1}')
info "IP سرور: $SERVER_IP"
for domain in ehsanmorad.ir ehsan-morad.ir ehsanmorad.id.ir; do
    DOMAIN_IP=$(getent hosts "$domain" 2>/dev/null | awk '{print $1}' | head -1)
    if [ -z "$DOMAIN_IP" ]; then
        warn "$domain — در DNS نیست"
    elif [ "$DOMAIN_IP" != "$SERVER_IP" ]; then
        warn "$domain → $DOMAIN_IP (نه $SERVER_IP) — DNS را اصلاح کن"
    else
        ok "$domain → $DOMAIN_IP (درست)"
    fi
done
echo ""

# ----------------------------------------------------------------------------
# 9. گواهی SSL
# ----------------------------------------------------------------------------
echo "9️⃣  گواهی SSL"
for domain in ehsanmorad.ir ehsan-morad.ir ehsanmorad.id.ir; do
    if [ -d "/etc/letsencrypt/live/$domain" ]; then
        EXPIRY=$(openssl x509 -enddate -noout -in "/etc/letsencrypt/live/$domain/cert.pem" 2>/dev/null | cut -d= -f2)
        ok "$domain — گواهی دارد (انقضا: $EXPIRY)"
    else
        warn "$domain — گواهی SSL ندارد"
        info "راه‌حل: sudo certbot --nginx -d $domain --redirect"
    fi
done
echo ""

# ----------------------------------------------------------------------------
# 10. خلاصه
# ----------------------------------------------------------------------------
echo "=========================================="
echo "  خلاصه‌ی تشخیص"
echo "=========================================="
echo ""
echo "  اگر مشکلی هست، راه‌حل‌های بالا را دنبال کن."
echo "  اگر همه‌ی چک‌ها ✅ هستند ولی سایت از بیرون باز نمی‌شود:"
echo "    1. DNS را چک کن (بخش 8)"
echo "    2. فایروال خارجی VPS (پنل ارائه‌دهنده) — پورت 80/443 باز باشه"
echo "    3. Cloudflare proxy — اگه نارنجیه، ابر خاکستری کن"
echo ""
echo "  برای تست از بیرون:"
echo "    curl -I https://ehsanmorad.ir/"
echo "    curl -I http://$SERVER_IP/"
echo ""
echo "  برای دیدن لاگ زنده:"
echo "    sudo journalctl -u personal-site -f"
echo "    sudo tail -f /var/log/nginx/ehsanmorad-error.log"
echo ""
