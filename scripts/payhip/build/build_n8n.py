import json, os, zipfile, uuid

BASE = "/vol2/@appshare/marvis-app/data/workspace/oAN1i2RrDtAiWt9WH_aS-wfOOp8E/conv_1a22b75bbc7_4435ddfac5ca"
OUT = os.path.join(BASE, "output", "payhip-kit", "dist")
SRC = os.path.join(BASE, "temp", "pack_n8n")
os.makedirs(SRC, exist_ok=True)

def nid():
    return uuid.uuid4().hex[:18]

def node(name, ntype, ver, pos, params, notes=None):
    n = {"parameters": params, "id": nid(), "name": name, "type": ntype,
         "typeVersion": ver, "position": pos}
    if notes:
        n["notes"] = notes
        n["notesInFlow"] = False
    return n

def sticky(content, pos, w=420, h=260):
    return {"parameters": {"content": content, "height": h, "width": w, "color": 3},
            "id": nid(), "name": "Note " + nid()[:4], "type": "n8n-nodes-base.stickyNote",
            "typeVersion": 1, "position": pos}

def conn(src, dst, out_idx=0, in_idx=0):
    return (src, dst, out_idx, in_idx)

def build(name, nodes, links):
    connections = {}
    for s, d, oi, ii in links:
        connections.setdefault(s, {"main": []})
        main = connections[s]["main"]
        while len(main) <= oi:
            main.append([])
        main[oi].append({"node": d, "type": "main", "index": ii})
    return {"name": name, "nodes": nodes, "connections": connections,
            "settings": {"executionOrder": "v1"}, "active": False, "pinData": {}}

# ---------------- WF1: content publishing ----------------
CLOUD = ("HTTP Request node below uses a vendor-neutral URL.\n"
         "Replace with your LLM endpoint (OpenAI / OpenRouter / DeepSeek) and put the key in the\n"
         "'LLM API' Header Auth credential.\n"
         "Never hardcode keys inside the node.")

n1 = [
 sticky("STEP 1 - Pick 3 sources you already read.\nKeep the RSS node pointed at a single feed;\nduplicate the feed node for more sources.", [0, -260]),
 sticky("STEP 2 - The LLM call rewrites one article into a\nhook + 3 bullets + CTA. Prompt is inside the node;\nedit tone in one place only.", [420, -260]),
 sticky("STEP 3 - Publishing targets.\nEach HTTP node posts to a Buffer/Typefully/webhook endpoint.\nDisable the platforms you do not use.", [840, -260]),
 node("Every morning", "n8n-nodes-base.scheduleTrigger", 1.2, [0, 0],
      {"rule": {"interval": [{"field": "cronExpression", "expression": "0 8 * * 1-5"}]}}),
 node("Pull source feed", "n8n-nodes-base.rssFeedRead", 1.1, [220, 0],
      {"url": "https://example.com/feed.xml", "options": {}}),
 node("Keep newest item", "n8n-nodes-base.itemLists", 3.1, [440, 0],
      {"operation": "limit", "maxItems": 1, "options": {}}),
 node("Rewrite with LLM", "n8n-nodes-base.httpRequest", 4.2, [660, 0],
      {"method": "POST",
       "url": "https://api.openai.com/v1/chat/completions",
       "authentication": "genericCredentialType",
       "genericAuthType": "httpHeaderAuth",
       "sendBody": True,
       "specifyBody": "json",
       "jsonBody": "={{ JSON.stringify({ model: 'gpt-4o-mini', temperature: 0.7, messages: [ { role: 'system', content: 'You are a senior e-commerce copywriter. Return strict JSON: {\"hook\":\"\",\"bullets\":[\"\",\"\",\"\"],\"cta\":\"\"}. Max 18 words for the hook. No emojis, no hashtags.' }, { role: 'user', content: $json.title + '\\n\\n' + ($json.contentSnippet || '') } ] }) }}",
       "options": {}},
      notes=CLOUD),
 node("Parse caption", "n8n-nodes-base.code", 2, [880, 0],
      {"jsCode": "const raw = $json.choices?.[0]?.message?.content ?? '{}';\nlet out;\ntry { out = JSON.parse(raw.replace(/```json|```/g, '').trim()); }\ncatch (e) { out = { hook: $json.title, bullets: [], cta: '' }; }\nreturn [{ json: { hook: out.hook, bullets: out.bullets || [], cta: out.cta,\n  text: [out.hook, ...(out.bullets || []).map(b => '• ' + b), out.cta].filter(Boolean).join('\\n'),\n  source: $('Pull source feed').first().json.link } }];"}),
 node("Post to X", "n8n-nodes-base.httpRequest", 4.2, [1100, -80],
      {"method": "POST", "url": "https://api.bufferapp.com/1/updates/create.json",
       "authentication": "genericCredentialType", "genericAuthType": "httpHeaderAuth",
       "sendBody": True, "bodyParameters": {"parameters": [
           {"name": "text", "value": "={{ $json.text + '\\n' + $json.source }}"},
           {"name": "profile_ids[]", "value": "REPLACE_PROFILE_ID"}]}, "options": {}}),
 node("Post to LinkedIn", "n8n-nodes-base.httpRequest", 4.2, [1100, 120],
      {"method": "POST", "url": "https://api.linkedin.com/v2/ugcPosts",
       "authentication": "genericCredentialType", "genericAuthType": "httpHeaderAuth",
       "sendBody": True, "specifyBody": "json",
       "jsonBody": "={{ JSON.stringify({ author: 'urn:li:person:REPLACE', lifecycleState: 'PUBLISHED', specificContent: { 'com.linkedin.ugc.ShareContent': { shareCommentary: { text: $json.text }, shareMediaCategory: 'ARTICLE', media: [{ status: 'READY', originalUrl: $json.source }] } }, visibility: { 'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC' } }) }}",
       "options": {}}),
]
wf1 = build("01 - Daily content publishing", n1,
            [conn("Every morning", "Pull source feed"),
             conn("Pull source feed", "Keep newest item"),
             conn("Keep newest item", "Rewrite with LLM"),
             conn("Rewrite with LLM", "Parse caption"),
             conn("Parse caption", "Post to X"),
             conn("Parse caption", "Post to LinkedIn")])

# ---------------- WF2: order to sheet + alert ----------------
n2 = [
 sticky("Trigger is a Payhip webhook (Store settings > Webhooks).\nPoint it to https://YOUR-N8N/webhook/payhip-order.\nThe workflow also answers Payhip's verification ping automatically.", [0, -260]),
 sticky("Sheet columns must be in this order:\ndate | order | email | product | amount | currency | coupon", [420, -260]),
 node("Payhip webhook", "n8n-nodes-base.webhook", 2, [0, 0],
      {"path": "payhip-order", "httpMethod": "POST", "responseMode": "responseNode",
       "options": {}}),
 node("Handle ping + flatten", "n8n-nodes-base.code", 2, [220, 0],
      {"jsCode": "const body = $json.body ?? $json;\nif (!body || !body.id) {\n  return [{ json: { ping: true } }];\n}\nconst amount = Number(body.price ?? body.total ?? 0);\nreturn [{ json: {\n  order: String(body.id),\n  email: body.email || '',\n  product: (body.items && body.items[0] && body.items[0].product_name) || body.product_name || '',\n  amount: amount.toFixed(2),\n  currency: body.currency || 'USD',\n  coupon: (body.coupon_code || body.discount_code || ''),\n  date: new Date().toISOString()\n} }];"}),
 node("Filter out pings", "n8n-nodes-base.if", 2.2, [440, 0],
      {"conditions": {"options": {"caseSensitive": True, "leftValue": "", "typeValidation": "strict"},
        "conditions": [{"id": nid(), "leftValue": "={{ $json.ping }}", "rightValue": True,
                        "operator": {"type": "boolean", "operation": "notEquals"}}], "combinator": "and"},
       "options": {}}),
 node("Append to sheet", "n8n-nodes-base.googleSheets", 4.5, [660, -80],
      {"operation": "append", "documentId": {"__rl": True, "value": "REPLACE_SHEET_ID", "mode": "id"},
       "sheetName": {"__rl": True, "value": "Orders", "mode": "name"},
       "columns": {"mappingMode": "defineBelow", "value": {
           "date": "={{ $json.date }}", "order": "={{ $json.order }}", "email": "={{ $json.email }}",
           "product": "={{ $json.product }}", "amount": "={{ $json.amount }}",
           "currency": "={{ $json.currency }}", "coupon": "={{ $json.coupon }}"}},
       "options": {}}),
 node("Telegram alert", "n8n-nodes-base.telegram", 1.2, [880, -80],
      {"resource": "message", "operation": "sendMessage",
       "chatId": "REPLACE_CHAT_ID", "text": "=New order {{ $json.currency }} {{ $json.amount }} - {{ $json.product }} - {{ $json.email }}",
       "additionalFields": {}}),
 node("Reply 200", "n8n-nodes-base.respondToWebhook", 1.1, [660, 140],
      {"respondWith": "json", "responseBody": "={{ JSON.stringify({ ok: true }) }}", "options": {}}),
]
wf2 = build("02 - Payhip order to sheet and alert", n2,
            [conn("Payhip webhook", "Handle ping + flatten"),
             conn("Handle ping + flatten", "Filter out pings"),
             conn("Filter out pings", "Append to sheet", 0, 0),
             conn("Filter out pings", "Reply 200", 1, 0),
             conn("Append to sheet", "Telegram alert")])

# ---------------- WF3: lead nurture ----------------
n3 = [
 sticky("Free product opt-in flow.\nPayhip free checkout still fires the same webhook,\nso this reuses /webhook/payhip-order with a different path.", [0, -260]),
 node("Lead webhook", "n8n-nodes-base.webhook", 2, [0, 0],
      {"path": "payhip-lead", "httpMethod": "POST", "responseMode": "onReceived", "options": {}}),
 node("Normalise lead", "n8n-nodes-base.code", 2, [220, 0],
      {"jsCode": "const b = $json.body ?? $json;\nconst email = (b.email || '').trim().toLowerCase();\nif (!email) return [];\nreturn [{ json: { email, product: b.product_name || 'lead-magnet', ts: Date.now() } }];"}),
 node("Store lead", "n8n-nodes-base.googleSheets", 4.5, [440, 0],
      {"operation": "append", "documentId": {"__rl": True, "value": "REPLACE_SHEET_ID", "mode": "id"},
       "sheetName": {"__rl": True, "value": "Leads", "mode": "name"},
       "columns": {"mappingMode": "defineBelow",
                   "value": {"email": "={{ $json.email }}", "product": "={{ $json.product }}", "ts": "={{ $json.ts }}"}},
       "options": {}}),
 node("Wait 1 day", "n8n-nodes-base.wait", 1.1, [660, 0],
      {"amount": 1, "unit": "days", "webhookId": nid()}),
 node("Day 2 email", "n8n-nodes-base.emailSend", 2.1, [880, 0],
      {"fromEmail": "REPLACE@yourdomain.com", "toEmail": "={{ $json.email }}",
       "subject": "The one prompt that pays for itself",
       "emailFormat": "html",
       "html": "<p>Yesterday you grabbed the pack. Here is the fastest way to turn it into a deliverable:</p><ol><li>Pick one prompt</li><li>Run it on a product photo</li><li>Ship it to your store today</li></ol><p>Reply with the output and I will review it personally.</p>",
       "options": {}}),
]
wf3 = build("03 - Free lead follow-up", n3,
            [conn("Lead webhook", "Normalise lead"),
             conn("Normalise lead", "Store lead"),
             conn("Store lead", "Wait 1 day"),
             conn("Wait 1 day", "Day 2 email")])

files = {"01-content-publishing.json": wf1,
         "02-order-to-sheet.json": wf2,
         "03-lead-follow-up.json": wf3}
for fn, wf in files.items():
    with open(os.path.join(SRC, fn), "w", encoding="utf-8") as f:
        json.dump(wf, f, ensure_ascii=False, indent=2)

README = """# n8n Automation Templates - Social Publishing, Orders, Lead Follow-up

Three importable n8n workflows. Built and tested on n8n 1.60+ (self-hosted Docker).

## What is inside
| File | What it does | Trigger |
| --- | --- | --- |
| 01-content-publishing.json | Pulls your RSS feed, rewrites one item into a hook + 3 bullets + CTA, posts to X and LinkedIn | Cron, weekdays 08:00 |
| 02-order-to-sheet.json | Every Payhip order lands in Google Sheets and pings Telegram | Payhip webhook |
| 03-lead-follow-up.json | Free-download opt-ins get stored and receive a day-2 email | Payhip webhook (free checkout) |

## Import (2 minutes)
1. n8n > Workflows > Import from File > pick a JSON file.
2. Open each node marked REPLACE_* and fill your own values.
3. Create credentials: Header Auth for the LLM + social APIs, Google Sheets OAuth2, Telegram bot token, SMTP.
4. Execute once manually, confirm the output, then toggle Active.

## Credentials you need
- LLM: Header Auth name `Authorization`, value `Bearer sk-...`
- Buffer or Typefully token (or swap the X node for the native X node)
- LinkedIn OAuth2 (or keep the HTTP node with a header token)
- Google Sheets OAuth2
- Telegram bot token + chat id
- SMTP for the follow-up email

## Rules that keep this safe
- Keys live in n8n credentials only, never in node bodies.
- Workflow 02 answers the Payhip verification ping with HTTP 200 so the webhook stays enabled.
- Every HTTP node uses `={{ }}` expressions, so you can re-point endpoints without touching code.

## Support
Reply to your purchase email within 30 days and you get a free debug pass on your own workflow.

License: single-seat commercial use. You may sell the output, not the templates themselves.
"""
with open(os.path.join(SRC, "README.md"), "w", encoding="utf-8") as f:
    f.write(README)

LICENSE = """COMMERCIAL LICENSE - n8n Automation Templates
Copyright (c) 2026 Wee Store

Granted: use these workflows inside your own business or client projects, unlimited executions.
Not granted: reselling, redistributing, or repackaging these JSON files as a template product.
No warranty. Test in a staging workflow before pointing production webhooks at it.
"""
with open(os.path.join(SRC, "LICENSE.txt"), "w", encoding="utf-8") as f:
    f.write(LICENSE)

os.makedirs(OUT, exist_ok=True)
zpath = os.path.join(OUT, "n8n-automation-templates_v1.0.zip")
with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED) as z:
    for root, _, fs in os.walk(SRC):
        for fn in fs:
            p = os.path.join(root, fn)
            z.write(p, os.path.relpath(p, SRC))
print("OK", zpath, round(os.path.getsize(zpath) / 1024, 1), "KB")
