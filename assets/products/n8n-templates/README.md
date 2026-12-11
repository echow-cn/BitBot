# n8n Automation Templates - Social Publishing, Orders, Lead Follow-up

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
