import sqlite3, datetime

DB = '/data/ledger.db'
now = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')

PROJECTS = [
    ("comfyui-pack", "ComfyUI 电商图工作流包", "数字商品", "在售", "#6366f1", 19.0,
     "Payhip 主力 SKU：JSON 工作流 + 中文使用文档，自动交付"),
    ("sdxl-lora", "SDXL LoRA 模型包", "模型资产", "在售", "#ec4899", 12.0,
     "Civitai 引流、Payhip 收单，单模型 12 USD，全家桶 35 USD"),
    ("video-assets", "短视频素材包", "素材资产", "筹备", "#f59e0b", 15.0,
     "4K 空镜/转场/字幕样式，网盘直链交付"),
    ("n8n-templates", "n8n 自动化模板包", "自动化模板", "筹备", "#10b981", 25.0,
     "社媒发布/邮件序列/订单通知，JSON 导入即用"),
    ("prompt-lib", "垂直提示词库", "数字商品", "在售", "#8b5cf6", 9.0,
     "低价引流品，Notion + PDF 双版本"),
]

PRODUCTS = {
    "comfyui-pack": [("电商主图工作流", 19.0), ("场景合成工作流", 19.0),
                     ("白底图批量处理", 19.0), ("模特换装工作流", 24.0),
                     ("详情页长图工作流", 24.0)],
    "sdxl-lora": [("产品摄影质感 LoRA", 12.0), ("胶片颗粒 LoRA", 12.0),
                  ("赛博霓虹 LoRA", 12.0), ("极简留白 LoRA", 12.0),
                  ("LoRA 全家桶 Bundle", 35.0)],
    "video-assets": [("4K 空镜合集", 15.0), ("转场包", 9.0), ("字幕样式包", 9.0)],
    "n8n-templates": [("社媒自动发布模板", 25.0), ("邮件序列模板", 25.0),
                      ("订单通知机器人", 25.0), ("数据同步模板", 25.0)],
    "prompt-lib": [("电商摄影提示词", 9.0), ("人像布光提示词", 9.0),
                   ("建筑空间提示词", 9.0)],
}

conn = sqlite3.connect(DB)
cur = conn.cursor()
for slug, name, cat, status, color, price, note in PROJECTS:
    cur.execute(
        "INSERT OR REPLACE INTO projects(slug,name,cat,status,color,price,note,created_at)"
        " VALUES(?,?,?,?,?,?,?,?)",
        (slug, name, cat, status, color, price, note, now))
    pid = cur.execute("SELECT id FROM projects WHERE slug=?", (slug,)).fetchone()[0]
    cur.execute("DELETE FROM products WHERE project_id=?", (pid,))
    for pname, pprice in PRODUCTS[slug]:
        cur.execute("INSERT INTO products(project_id,name,price,created_at) VALUES(?,?,?,?)",
                    (pid, pname, pprice, now))
    cur.execute("DELETE FROM metrics WHERE project_id=?", (pid,))

cur.execute("INSERT INTO events(ts,kind,project_id,msg,amount) VALUES(?,?,?,?,?)",
            (now, "system", None, "示例数据已清除，真实业务项目结构建立（5 项目 / 19 SKU）", 0))
cur.execute("INSERT OR REPLACE INTO meta(k,v) VALUES('seed','off')")
cur.execute("INSERT OR REPLACE INTO meta(k,v) VALUES('business_mode','real')")
conn.commit()

print("projects:", list(cur.execute("SELECT id,slug,name,status,price FROM projects")))
print("products:", cur.execute("SELECT COUNT(*) FROM products").fetchone()[0])
print("orders:", cur.execute("SELECT COUNT(*) FROM orders").fetchone()[0])
print("meta:", list(cur.execute("SELECT * FROM meta")))
conn.close()
