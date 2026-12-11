#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""项目台账 · 数据大屏  (纯标准库实现，零第三方依赖)"""
import os, json, sqlite3, threading, queue, random, time, mimetypes, urllib.parse, hashlib, hmac
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from datetime import datetime, timedelta, timezone

TZ_CN = timezone(timedelta(hours=8))

BASE = os.path.dirname(os.path.abspath(__file__))
STATIC = os.path.join(BASE, "static")
DB_PATH = os.environ.get("DB_PATH", "/data/ledger.db")
PORT = int(os.environ.get("PORT", "8000"))
CNY = 7.10
ROI_TARGET_CNY = 5000.0
SEED_VER = "4"
DEMO = os.environ.get("DEMO", "1") == "1"
ADMIN_TOKEN = os.environ.get("ADMIN_TOKEN", "")

# ---------------------------------------------------------------- 访问控制
VIEW_TOKEN = os.environ.get("VIEW_TOKEN", "yy930814")
COOKIE_NAME = "ledger_auth"
COOKIE_MAX_AGE = 60 * 60 * 24 * 30  # 30 天
SESSION_VAL = hashlib.sha256(("ledger::" + VIEW_TOKEN).encode("utf-8")).hexdigest()[:40]

os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)

_lock = threading.Lock()
_subs = []
LAST_HIT = {}

# ---------------------------------------------------------------- db
def conn():
    c = sqlite3.connect(DB_PATH, timeout=15)
    c.row_factory = sqlite3.Row
    return c

def q(sql, args=()):
    with conn() as c:
        return [dict(r) for r in c.execute(sql, args).fetchall()]

def x(sql, args=()):
    with _lock, conn() as c:
        cur = c.execute(sql, args)
        c.commit()
        return cur.lastrowid

def init_db():
    with conn() as c:
        c.executescript("""
        CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT);
        CREATE TABLE IF NOT EXISTS projects(
          id INTEGER PRIMARY KEY, slug TEXT UNIQUE, name TEXT, cat TEXT,
          status TEXT, color TEXT, price REAL, note TEXT, created_at TEXT);
        CREATE TABLE IF NOT EXISTS products(
          id INTEGER PRIMARY KEY, project_id INT, name TEXT, price REAL, created_at TEXT);
        CREATE TABLE IF NOT EXISTS orders(
          id INTEGER PRIMARY KEY, ext_id TEXT UNIQUE, project_id INT, product TEXT,
          amount REAL, currency TEXT, platform TEXT, buyer TEXT, country TEXT,
          created_at TEXT);
        CREATE TABLE IF NOT EXISTS metrics(
          project_id INT, d TEXT, revenue REAL, orders INT, views INT, clicks INT,
          PRIMARY KEY(project_id, d));
        CREATE TABLE IF NOT EXISTS events(
          id INTEGER PRIMARY KEY, ts TEXT, kind TEXT, project_id INT, msg TEXT, amount REAL);
        """)
    if not DEMO:
        return
    ver = q("SELECT v FROM meta WHERE k='seed'")
    if ver and ver[0]["v"] in (SEED_VER, "off"):
        return
    with conn() as c:
        for t in ("events", "orders", "metrics", "products", "projects"):
            c.execute("DELETE FROM " + t)
        c.commit()
    seed()
    x("INSERT OR REPLACE INTO meta(k,v) VALUES('seed',?)", (SEED_VER,))

SEED = [
    ("comfyui-pack", "ComfyUI 电商图工作流包", "数字商品", "#22d3ee", 19, 1.00,
     ["电商主图工作流", "场景合成工作流", "白底图批处理", "模特换装流", "详情页分屏"]),
    ("sdxl-lora", "SDXL LoRA 模型包", "模型资产", "#a78bfa", 12, 0.80,
     ["产品摄影 LoRA", "胶片质感 LoRA", "赛博霓虹 LoRA", "极简留白 LoRA"]),
    ("video-assets", "短视频素材包", "素材", "#f472b6", 15, 0.55,
     ["4K 空镜合集", "转场包", "字幕样式包"]),
    ("n8n-templates", "n8n 自动化模板包", "模板", "#34d399", 25, 0.70,
     ["社媒自动发布", "邮件序列", "订单通知", "数据同步"]),
    ("prompt-lib", "垂直提示词库", "数字商品", "#fbbf24", 9, 0.90,
     ["电商摄影提示词", "人像提示词", "建筑提示词"]),
]
PLATFORMS = [("Payhip", 0.62), ("Gumroad", 0.30), ("Civitai", 0.08)]
COUNTRIES = ["US", "DE", "GB", "CA", "AU", "FR", "NL", "JP", "SG", "BR"]
FLAGS = {"US": "🇺🇸", "DE": "🇩🇪", "GB": "🇬🇧", "CA": "🇨🇦", "AU": "🇦🇺",
         "FR": "🇫🇷", "NL": "🇳🇱", "JP": "🇯🇵", "SG": "🇸🇬", "BR": "🇧🇷"}

def seed():
    rnd = random.Random(42)
    today = tznow().date()
    DAYS = 45
    _c = conn()
    _c.execute("BEGIN")
    def x(sql, args=()):
        return _c.execute(sql, args).lastrowid
    for slug, name, cat, color, price, weight, prods in SEED:
        pid = x("INSERT INTO projects(slug,name,cat,status,color,price,note,created_at) VALUES(?,?,?,?,?,?,?,?)",
                (slug, name, cat, "active", color, price, "", (today - timedelta(days=DAYS)).isoformat()))
        for p in prods:
            x("INSERT INTO products(project_id,name,price,created_at) VALUES(?,?,?,?)",
              (pid, p, price, today.isoformat()))
        # 45 天指标 + 订单
        for idx, back in enumerate(range(DAYS - 1, -1, -1)):
            d = today - timedelta(days=back)
            growth = 0.55 + 1.35 * idx / (DAYS - 1)
            lam = weight * 0.12 * growth
            if back <= 2:
                lam *= 2.4
            n = 0
            p_acc = lam / (1 + lam)
            while rnd.random() < p_acc and n < 6:
                n += 1
            if back <= 2 and n == 0:
                n = 1
            views = 0
            clicks = 0
            rev = 0.0
            for _ in range(n):
                r = rnd.random()
                acc = 0.0
                plat = "Payhip"
                for pn, pw in PLATFORMS:
                    acc += pw
                    if r <= acc:
                        plat = pn
                        break
                prod = rnd.choice(prods)
                country = rnd.choice(COUNTRIES)
                amt = round(price * (1.0 if rnd.random() > 0.15 else 0.75), 2)
                ts = datetime(d.year, d.month, d.day,
                              rnd.randint(0, 23), rnd.randint(0, 59), rnd.randint(0, 59))
                x("INSERT OR IGNORE INTO orders(ext_id,project_id,product,amount,currency,platform,buyer,country,created_at) VALUES(?,?,?,?,?,?,?,?,?)",
                  (f"seed-{pid}-{d.isoformat()}-{rnd.randint(1,99999)}", pid, prod, amt, "USD",
                   plat, "c***" + str(rnd.randint(10, 99)) + "@mail.com", country, ts.isoformat(sep=" ")))
                rev += amt
            views = int(n * rnd.uniform(38, 95)) + rnd.randint(20, 60)
            clicks = int(n * rnd.uniform(3.2, 7.5)) + rnd.randint(2, 9)
            x("INSERT OR REPLACE INTO metrics(project_id,d,revenue,orders,views,clicks) VALUES(?,?,?,?,?,?)",
              (pid, d.isoformat(), round(rev, 2), n, views, clicks))
    _c.commit()
    # 事件流
    rows = q("SELECT o.*, p.name AS pname, p.color FROM orders o JOIN projects p ON p.id=o.project_id ORDER BY o.created_at DESC LIMIT 24")
    for r in rows:
        x("INSERT INTO events(ts,kind,project_id,msg,amount) VALUES(?,?,?,?,?)",
          (r["created_at"], "order", r["project_id"],
           f"{r['product']} · {r['platform']} · {r['country']}", r["amount"]))
    _c.commit()
    _c.close()

# ---------------------------------------------------------------- calc
def tznow():
    return datetime.now(TZ_CN).replace(tzinfo=None)

def overview():
    today = tznow().date()
    d0 = today.isoformat()
    month = today.strftime("%Y-%m")
    k_today = q("SELECT COALESCE(SUM(amount),0) r, COUNT(*) n FROM orders WHERE substr(created_at,1,10)=?", (d0,))[0]
    k_month = q("SELECT COALESCE(SUM(amount),0) r, COUNT(*) n FROM orders WHERE substr(created_at,1,7)=?", (month,))[0]
    k_all = q("SELECT COALESCE(SUM(amount),0) r, COUNT(*) n FROM orders")[0]
    raw = q("""SELECT d, ROUND(SUM(revenue),2) revenue, SUM(orders) orders FROM metrics
               WHERE d>=? GROUP BY d""", ((today - timedelta(days=29)).isoformat(),))
    by_d = {r["d"]: r for r in raw}
    series = []
    for i in range(29, -1, -1):
        d = (today - timedelta(days=i)).isoformat()
        r = by_d.get(d) or {}
        series.append({"d": d, "revenue": float(r.get("revenue") or 0), "orders": int(r.get("orders") or 0)})
    projs = q("""SELECT p.slug,p.name,p.color,p.status,p.cat,
                   COALESCE(SUM(CASE WHEN substr(o.created_at,1,7)=? THEN o.amount END),0) m_rev,
                   COALESCE(SUM(CASE WHEN substr(o.created_at,1,7)=? THEN 1 END),0) m_ord,
                   COALESCE(SUM(o.amount),0) t_rev, COUNT(o.id) t_ord
                 FROM projects p LEFT JOIN orders o ON o.project_id=p.id
                 GROUP BY p.id ORDER BY m_rev DESC""", (month, month))
    channels = q("SELECT platform name, ROUND(SUM(amount),2) revenue, COUNT(*) orders FROM orders GROUP BY platform ORDER BY revenue DESC")
    events = q("""SELECT e.*, p.name pname, p.color FROM events e
                  LEFT JOIN projects p ON p.id=e.project_id ORDER BY e.id DESC LIMIT 20""")
    total_cny = k_all["r"] * CNY
    return {
        "demo": DEMO,
        "updated": tznow().strftime("%H:%M:%S"),
        "kpi": {
            "today_revenue": round(k_today["r"], 2), "today_orders": k_today["n"],
            "month_revenue": round(k_month["r"], 2), "month_orders": k_month["n"],
            "total_revenue": round(k_all["r"], 2), "total_orders": k_all["n"],
            "aov": round(k_all["r"] / k_all["n"], 2) if k_all["n"] else 0,
            "roi_cny": round(total_cny, 0), "roi_target": ROI_TARGET_CNY,
            "roi_pct": round(min(total_cny / ROI_TARGET_CNY * 100, 100), 1),
        },
        "series": series, "projects": projs, "channels": channels, "events": events,
    }

def project_detail(slug):
    p = q("SELECT * FROM projects WHERE slug=?", (slug,))
    if not p:
        return None
    p = p[0]
    pid = p["id"]
    today = tznow().date()
    month = today.strftime("%Y-%m")
    k = q("""SELECT COALESCE(SUM(amount),0) r, COUNT(*) n FROM orders
             WHERE project_id=? AND substr(created_at,1,7)=?""", (pid, month))[0]
    kt = q("SELECT COALESCE(SUM(amount),0) r, COUNT(*) n FROM orders WHERE project_id=? AND substr(created_at,1,10)=?",
           (pid, today.isoformat()))[0]
    kall = q("SELECT COALESCE(SUM(amount),0) r, COUNT(*) n FROM orders WHERE project_id=?", (pid,))[0]
    s14 = q("SELECT d, revenue, orders, views, clicks FROM metrics WHERE project_id=? ORDER BY d DESC LIMIT 14", (pid,))
    s14 = sorted(s14, key=lambda i: i["d"])
    funnel = q("SELECT COALESCE(SUM(views),0) v, COALESCE(SUM(clicks),0) c, COALESCE(SUM(orders),0) o FROM metrics WHERE project_id=?", (pid,))[0]
    prods = q("""SELECT o.product name, COUNT(*) n, ROUND(SUM(o.amount),2) revenue
                 FROM orders o WHERE o.project_id=? GROUP BY o.product ORDER BY revenue DESC""", (pid,))
    plats = q("SELECT platform, COUNT(*) n, ROUND(SUM(amount),2) revenue FROM orders WHERE project_id=? GROUP BY platform ORDER BY revenue DESC", (pid,))
    recent = q("""SELECT product, amount, currency, platform, country, buyer, created_at
                  FROM orders WHERE project_id=? ORDER BY created_at DESC LIMIT 10""", (pid,))
    # 数据地图：中心 + 平台 + 商品
    nodes = [{"id": "core", "label": p["name"], "type": "core", "value": round(kall["r"], 2), "x": 460, "y": 240}]
    links = []
    n_plat = max(len(plats), 1)
    for i, pl in enumerate(plats):
        ang = -1.35 + i * (2.7 / max(n_plat - 1, 1)) if n_plat > 1 else 0
        px = 460 + int(300 * (1 if i % 2 == 0 else -1) * abs(ang) / 1.35) if n_plat > 1 else 460
        py = 240 + int(150 * ang)
        nid = "plat-" + pl["platform"]
        nodes.append({"id": nid, "label": pl["platform"], "type": "platform",
                      "value": pl["revenue"], "x": px, "y": py})
        links.append({"source": "core", "target": nid, "value": pl["revenue"]})
    for i, pr in enumerate(prods[:6]):
        ang = 3.14159 * (0.15 + i * 0.75 / max(len(prods[:6]) - 1, 1))
        nx = 460 + int(360 * (1 if i % 2 == 0 else -1) * 0.55 * (0.4 + i / 10))
        ny = 240 + int(190 * (i - 2.5) / 2.5)
        nid = "prod-%d" % i
        nodes.append({"id": nid, "label": pr["name"], "type": "product",
                      "value": pr["revenue"], "x": nx, "y": ny})
        if plats:
            links.append({"source": "plat-" + plats[i % len(plats)]["platform"], "target": nid, "value": pr["revenue"]})
    return {
        "project": p,
        "kpi": {
            "month_revenue": round(k["r"], 2), "month_orders": k["n"],
            "today_revenue": round(kt["r"], 2), "today_orders": kt["n"],
            "total_revenue": round(kall["r"], 2), "total_orders": kall["n"],
            "aov": round(kall["r"] / kall["n"], 2) if kall["n"] else 0,
            "conv": round(funnel["o"] / funnel["c"] * 100, 2) if funnel["c"] else 0,
        },
        "series14": s14,
        "funnel": {"views": funnel["v"], "clicks": funnel["c"], "orders": funnel["o"]},
        "products": prods, "platforms": plats, "orders": recent,
        "map": {"nodes": nodes, "links": links},
    }

# ---------------------------------------------------------------- sse
def broadcast(payload):
    dead = []
    for qq in _subs:
        try:
            qq.put_nowait(payload)
        except Exception:
            dead.append(qq)
    for d in dead:
        try:
            _subs.remove(d)
        except ValueError:
            pass

def _pick(data, *keys):
    for k in keys:
        v = data.get(k)
        if v not in (None, "", [], {}):
            return v
    return None


def validate_order(data):
    """校验 Payhip/人工回调负载，返回 (ok, reason, norm)"""
    prod = _pick(data, "product_name", "product", "item_name", "product_key", "product_title")
    if not prod:
        return False, "missing product", {}
    raw_amt = _pick(data, "price", "amount", "total", "total_price", "subtotal")
    try:
        amount = float(str(raw_amt).replace(",", "").replace("$", "").strip())
    except Exception:
        return False, "missing or invalid amount", {}
    if amount <= 0:
        return False, "amount must be positive", {}
    ext = _pick(data, "transaction_id", "payment_id", "order_id", "id", "ext_id")
    if not ext:
        return False, "missing transaction id", {}
    return True, "ok", {"product": str(prod)[:120], "amount": amount, "ext": str(ext)[:80]}


def record_order(data, platform="Payhip", strict=False):
    """记录一笔订单，返回 (ok, msg)"""
    if strict:
        ok, reason, norm = validate_order(data)
        if not ok:
            print(f"[webhook] reject: {reason}", flush=True)
            return False, reason
    ext = str(data.get("transaction_id") or data.get("payment_id") or data.get("order_id")
              or data.get("id") or data.get("ext_id") or "")
    if not ext:
        ext = "wh-" + str(int(time.time() * 1000))
    prod = str(data.get("product_name") or data.get("product") or data.get("item_name") or "未命名商品")
    try:
        amount = float(str(data.get("price") or data.get("amount") or 0).replace(",", "").replace("$", ""))
    except Exception:
        amount = 0.0
    cur = str(data.get("currency") or "USD").upper()
    buyer = str(data.get("email") or data.get("buyer") or "anonymous")
    buyer = buyer[:2] + "***" + buyer[buyer.find("@"):] if "@" in buyer else buyer[:4] + "***"
    country = str(data.get("country") or data.get("buyer_country") or "--")
    slug = str(data.get("project") or "")
    projs = q("SELECT id,slug,name FROM projects")
    pid = None
    for p in projs:
        if slug and p["slug"] == slug:
            pid = p["id"]
        elif not slug and (p["name"] in prod or p["slug"] in prod.lower()):
            pid = p["id"]
    if pid is None:
        # 二级匹配：按商品(SKU)名称归属项目
        pl = prod.lower()
        for r in q("""SELECT pr.name pname, p.id pid FROM products pr
                        JOIN projects p ON p.id=pr.project_id"""):
            if r["pname"] and (r["pname"].lower() in pl or pl in r["pname"].lower()):
                pid = r["pid"]
                break
    if pid is None:
        # 三级匹配：业务关键词兜底
        kw = [("comfyui", "comfyui-pack"), ("lora", "sdxl-lora"),
              ("空镜", "video-assets"), ("转场", "video-assets"), ("字幕", "video-assets"),
              ("n8n", "n8n-templates"), ("自动化", "n8n-templates"),
              ("提示词", "prompt-lib"), ("prompt", "prompt-lib")]
        pl = prod.lower()
        for k, sg in kw:
            if k in pl:
                hit = q("SELECT id FROM projects WHERE slug=?", (sg,))
                if hit:
                    pid = hit[0]["id"]
                    break
    if pid is None:
        pid = projs[0]["id"] if projs else None
    if pid is None:
        return False, "no project"
    if q("SELECT id FROM orders WHERE ext_id=?", (ext,)):
        return True, "duplicate"
    ts = tznow()
    x("INSERT OR IGNORE INTO orders(ext_id,project_id,product,amount,currency,platform,buyer,country,created_at) VALUES(?,?,?,?,?,?,?,?,?)",
      (ext, pid, prod, amount, cur, platform, buyer, country, ts.isoformat(sep=" ")))
    d = ts.date().isoformat()
    x("""INSERT INTO metrics(project_id,d,revenue,orders,views,clicks) VALUES(?,?,?,1,0,0)
         ON CONFLICT(project_id,d) DO UPDATE SET revenue=revenue+excluded.revenue, orders=orders+1""",
      (pid, d, amount))
    pname = [p for p in projs if p["id"] == pid][0]["name"]
    msg = f"{prod} · {platform} · {country}"
    eid = x("INSERT INTO events(ts,kind,project_id,msg,amount) VALUES(?,?,?,?,?)",
            (ts.isoformat(sep=" "), "order", pid, msg, amount))
    broadcast({"type": "order", "id": eid, "ts": ts.strftime("%H:%M:%S"), "project": pname,
               "msg": msg, "amount": amount, "currency": cur})
    return True, "ok"

# ---------------------------------------------------------------- http
MIME = {".html": "text/html; charset=utf-8", ".js": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".ico": "image/x-icon",
        ".json": "application/json; charset=utf-8", ".png": "image/png"}

class H(BaseHTTPRequestHandler):
    server_version = "Ledger/1.2"
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *a):
        pass

    def _send(self, code, body, ctype="application/json; charset=utf-8", extra=None):
        if isinstance(body, (dict, list)):
            body = json.dumps(body, ensure_ascii=False).encode()
        elif isinstance(body, str):
            body = body.encode()
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Cache-Control", "no-store")
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        try:
            self.wfile.write(body)
        except Exception:
            pass

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET,POST,OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Content-Length", "0")
        self.end_headers()

    # ------------------------------------------------------------ 鉴权
    def _cookie(self, name):
        raw = self.headers.get("Cookie") or ""
        for part in raw.split(";"):
            k, _, v = part.strip().partition("=")
            if k == name:
                return v.strip()
        return ""

    def _authed(self):
        v = self._cookie(COOKIE_NAME)
        return bool(v) and hmac.compare_digest(v, SESSION_VAL)

    def _need_auth(self):
        return self._send(401, {"error": "unauthorized", "login": "/login"})

    def _redirect(self, loc, extra=None):
        return self._send(302, b"", "text/plain; charset=utf-8",
                          dict({"Location": loc}, **(extra or {})))

    def do_GET(self):
        u = urllib.parse.urlsplit(self.path)
        path = urllib.parse.unquote(u.path)
        try:
            if path in ("/", "/index.html"):
                if not self._authed():
                    return self._redirect("/login")
                return self._file(os.path.join(STATIC, "index.html"))
            if path == "/login":
                if self._authed():
                    return self._redirect("/")
                return self._file(os.path.join(STATIC, "login.html"))
            if path in ("/favicon.ico", "/favicon.svg", "/favicon-32.png",
                        "/apple-touch-icon.png", "/icon-256.png"):
                return self._file(os.path.join(STATIC, os.path.basename(path)))
            if path.startswith("/static/"):
                fn = os.path.basename(path)
                return self._file(os.path.join(STATIC, fn))
            if path == "/healthz":
                return self._send(200, {"ok": True, "ts": tznow().isoformat()})
            if path.startswith("/api/") and not self._authed():
                return self._need_auth()
            if path == "/api/overview":
                return self._send(200, overview())
            if path == "/api/hooks/last":
                return self._send(200, LAST_HIT or {"ok": None, "msg": "no webhook hit yet"})
            if path == "/api/projects":
                rows = q("SELECT slug,name,cat,status,color FROM projects ORDER BY id")
                return self._send(200, {"projects": rows})
            if path.startswith("/api/project/"):
                slug = path.split("/api/project/")[-1].strip("/")
                d = project_detail(slug)
                return self._send(200, d) if d else self._send(404, {"error": "not found"})
            if path == "/api/stream":
                return self._sse()
            return self._send(404, {"error": "not found"})
        except Exception as e:
            return self._send(500, {"error": str(e)})

    def _file(self, fp):
        if not os.path.isfile(fp):
            return self._send(404, "not found", "text/plain; charset=utf-8")
        ext = os.path.splitext(fp)[1]
        with open(fp, "rb") as f:
            return self._send(200, f.read(), MIME.get(ext, "application/octet-stream"))

    def _sse(self):
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream; charset=utf-8")
        self.send_header("Cache-Control", "no-cache")
        self.send_header("Connection", "keep-alive")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        qq = queue.Queue(maxsize=50)
        _subs.append(qq)
        try:
            self.wfile.write(b": connected\n\n")
            self.wfile.flush()
            last = time.time()
            while True:
                try:
                    item = qq.get(timeout=10)
                    self.wfile.write(("data: " + json.dumps(item, ensure_ascii=False) + "\n\n").encode())
                    self.wfile.flush()
                except queue.Empty:
                    self.wfile.write(b": ping\n\n")
                    self.wfile.flush()
                if time.time() - last > 3600:
                    break
        except Exception:
            pass
        finally:
            try:
                _subs.remove(qq)
            except ValueError:
                pass

    def do_POST(self):
        u = urllib.parse.urlsplit(self.path)
        path = u.path
        try:
            ln = int(self.headers.get("Content-Length") or 0)
            raw = self.rfile.read(ln) if ln else b""
            data = {}
            ctype = (self.headers.get("Content-Type") or "").lower()
            if "json" in ctype:
                try:
                    data = json.loads(raw.decode("utf-8") or "{}")
                except Exception:
                    data = {}
            else:
                data = {k: v[0] for k, v in urllib.parse.parse_qs(raw.decode("utf-8", "ignore")).items()}
            if path == "/api/login":
                tok = str(data.get("token") or "").strip()
                if VIEW_TOKEN and tok and hmac.compare_digest(tok, VIEW_TOKEN):
                    ck = (f"{COOKIE_NAME}={SESSION_VAL}; Path=/; HttpOnly; "
                          f"SameSite=Lax; Max-Age={COOKIE_MAX_AGE}")
                    return self._send(200, {"ok": True}, extra={"Set-Cookie": ck})
                time.sleep(0.5)
                return self._send(401, {"ok": False, "msg": "令牌不正确"})
            if path == "/api/logout":
                ck = (f"{COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0")
                return self._send(200, {"ok": True}, extra={"Set-Cookie": ck})
            if path == "/webhook/payhip":
                ok, msg = record_order(data, "Payhip", strict=True)
                LAST_HIT.clear()
                LAST_HIT.update({
                    "ts": tznow().isoformat(sep=" "),
                    "ok": ok, "msg": msg,
                    "keys": sorted(list(data.keys()))[:20],
                    "sample": {"product": data.get("product_name") or data.get("product") or data.get("item_name"),
                               "price": data.get("price") or data.get("amount"),
                               "has_id": bool(data.get("transaction_id") or data.get("payment_id")
                                              or data.get("order_id") or data.get("id"))},
                })
                print(f"[webhook] {'accept' if ok else 'reject'} {msg}", flush=True)
                return self._send(200 if ok else 400, {"ok": ok, "msg": msg})
            if path == "/api/admin/reset":
                if not self._authed():
                    return self._need_auth()
                tok = data.get("token") or self.headers.get("X-Admin-Token") or ""
                if not ADMIN_TOKEN or tok != ADMIN_TOKEN:
                    return self._send(403, {"ok": False, "msg": "forbidden"})
                for t in ("events", "orders", "metrics", "products", "projects"):
                    x("DELETE FROM " + t)
                x("INSERT OR REPLACE INTO meta(k,v) VALUES('seed','off')")
                broadcast({"kind": "reset", "project_id": None, "msg": "演示数据已清空", "amount": 0,
                           "ts": tznow().isoformat(sep=" ")})
                return self._send(200, {"ok": True, "msg": "cleared"})
            if path == "/api/orders":
                if not self._authed():
                    return self._need_auth()
                ok, msg = record_order(data, str(data.get("platform") or "Manual"))
                return self._send(200 if ok else 400, {"ok": ok, "msg": msg})
            return self._send(404, {"error": "not found"})
        except Exception as e:
            return self._send(500, {"error": str(e)})


def main():
    init_db()
    srv = ThreadingHTTPServer(("0.0.0.0", PORT), H)
    srv.daemon_threads = True
    print(f"[ledger] listening on 0.0.0.0:{PORT} db={DB_PATH}", flush=True)
    srv.serve_forever()

if __name__ == "__main__":
    main()
