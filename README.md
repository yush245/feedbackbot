# Yush Capital — Feedback Channel

Anonymous feedback page for the Yush Capital Discord. Submissions route directly to a Discord channel via webhook — no database, no admin UI, no auth to maintain.

Built with Next.js 14 (App Router) + Tailwind. Deploys to Vercel in about 3 minutes.

---

## How it works

1. Visitor lands on the page, picks a category, writes their feedback
2. Form POSTs to `/api/feedback` (an Edge function)
3. The function validates, rate-limits, then forwards the message to your Discord webhook
4. The feedback shows up in your Discord channel as a formatted embed

No PII is stored. No database is used. IP is touched only for in-memory rate limiting (3 submissions / minute / IP) and never logged.

---

## Setup

### 1. Create a Discord webhook

In your Discord server:
- Open **Server Settings → Integrations → Webhooks**
- Click **New Webhook**, name it something like `Feedback Channel`
- Choose the channel where feedback should land
- Click **Copy Webhook URL** — keep this safe, it's a secret

### 2. Local development

```bash
# install deps
npm install

# create your env file
cp .env.local.example .env.local
# then paste your DISCORD_WEBHOOK_URL into .env.local

# run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and submit a test message — it should appear in your Discord channel within a second.

### 3. Deploy to Vercel

The easiest path:

1. Push this folder to a new GitHub repo:
   ```bash
   git init
   git add .
   git commit -m "feat: feedback channel"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/yush-feedback.git
   git push -u origin main
   ```

2. Go to [vercel.com/new](https://vercel.com/new) and import the repo

3. In the project setup screen, expand **Environment Variables** and add:
   - **Name:** `DISCORD_WEBHOOK_URL`
   - **Value:** your Discord webhook URL from step 1

4. Click **Deploy**

That's it. Vercel will give you a `*.vercel.app` URL. You can attach a custom domain (e.g. `feedback.yushcapital.co`) under **Project Settings → Domains**.

---

## Customization

### Colors
All design tokens live in `tailwind.config.ts` and `app/globals.css`. The current palette is matte black (`#0a0a0a`) with amber-gold accent (`#f5b800`) to match yushcapital.co's trader-terminal aesthetic.

### Categories
Edit `CATEGORIES` in `app/page.tsx` and the matching `CATEGORY_LABELS` / `CATEGORY_COLORS` maps in `app/api/feedback/route.ts`.

### Rate limit
Tune `RATE_LIMIT_WINDOW_MS` and `RATE_LIMIT_MAX` in `app/api/feedback/route.ts`. Note: in-memory limiting is per edge-function instance, so it's a soft limit. For stricter limiting, add Upstash Ratelimit (free tier works).

### Discord message format
The embed structure is in `app/api/feedback/route.ts`. You can customize the title, color, footer, or switch to plain content with `content: "..."` instead of `embeds: [...]`.

---

## Security notes

- The webhook URL is server-side only — it's never sent to the client
- Honeypot field catches naive bots
- Rate limit catches casual spam (3/min/IP)
- For heavier abuse, add [Cloudflare Turnstile](https://www.cloudflare.com/products/turnstile/) or [Vercel's built-in firewall](https://vercel.com/docs/security/vercel-firewall) — both have free tiers
- Anyone with your `*.vercel.app` URL can submit; that's the point. If you want it members-only, gate it behind your Whop login or a passphrase

---

## Files

```
yush-feedback/
├── app/
│   ├── api/feedback/route.ts    # Edge function → Discord webhook
│   ├── globals.css              # Theme tokens + terminal aesthetic
│   ├── layout.tsx               # Fonts + metadata
│   └── page.tsx                 # Feedback form
├── tailwind.config.ts           # Color palette + animations
├── package.json
└── README.md
```
