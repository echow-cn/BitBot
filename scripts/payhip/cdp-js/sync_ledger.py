import sqlite3, datetime, shutil, os
db='/data/ledger.db'
bak='/data/ledger.db.bak-'+datetime.datetime.now().strftime('%Y%m%d-%H%M%S')
shutil.copy2(db,bak)
c=sqlite3.connect(db); cur=c.cursor()
upd=[
 ("comfyui-pack","在售",19.0,"Payhip joFw8（US$19）：3 个工作流 JSON + 24 条配方，v2 详情页已上线 https://payhip.com/b/joFw8"),
 ("sdxl-lora","在售",12.0,"Payhip ay7KG（US$12）：配置文件 + 4 个触发词 + 40 条测试提示 https://payhip.com/b/ay7KG"),
 ("video-assets","在售",15.0,"Payhip oMmHk（US$15）：4 个无缝循环 4K MP4 + 预览图 https://payhip.com/b/oMmHk"),
 ("n8n-templates","在售",25.0,"Payhip AXECD（US$25）：3 个可导入 n8n JSON 工作流 https://payhip.com/b/AXECD"),
 ("prompt-lib","在售",9.0,"Payhip UxyYv（US$9）：160 条提示词 v1.1；免费引流品 JzTcD（US$0，20 条）https://payhip.com/b/UxyYv"),
]
for slug,st,pr,note in upd:
    cur.execute("update projects set status=?,price=?,note=? where slug=?",(st,pr,note,slug))
pid={}
for i,s in cur.execute("select id,slug from projects"): pid[s]=i
cur.execute("delete from products")
rows=[
 (pid['comfyui-pack'],'ComfyUI E-commerce Image Workflow Pack — 3 Graphs (joFw8)',19.0),
 (pid['sdxl-lora'],'SDXL Product & Mood LoRA Recipe Pack (ay7KG)',12.0),
 (pid['video-assets'],'4K Short-Video Loops — 4 Seamless Backgrounds (oMmHk)',15.0),
 (pid['n8n-templates'],'n8n Automation Templates — 3 Workflows (AXECD)',25.0),
 (pid['prompt-lib'],'Vertical Prompt Library — 160 Prompts v1.1 (UxyYv)',9.0),
 (pid['prompt-lib'],'Free Sampler — 20 Commercial Prompts (JzTcD)',0.0),
]
for r in rows:
    cur.execute("insert into products(project_id,name,price,created_at) values(?,?,?,datetime('now','localtime'))",r)
cur.execute("insert into events(ts,kind,project_id,msg,amount) values(datetime('now','localtime'),'system',NULL,?,0)",(
 "SKU/价格全量同步：6 个 Payhip SKU 对齐（含免费 Sampler JzTcD）；n8n、短视频素材包状态由筹备改为在售",))
c.commit()
print('BAK',os.path.basename(bak))
for r in cur.execute("select id,slug,name,status,price from projects"): print(r)
for r in cur.execute("select id,project_id,name,price from products"): print(r)
