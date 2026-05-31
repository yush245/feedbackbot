import { NextRequest, NextResponse } from "next/server";

export const runtime = "edge";

// Simple in-memory rate limit (per edge instance - good enough for casual abuse)
const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute
const RATE_LIMIT_MAX = 3; // 3 submissions per minute per IP
const ipBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const bucket = ipBuckets.get(ip) || [];
  const recent = bucket.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    ipBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipBuckets.set(ip, recent);
  return false;
}

const CATEGORY_LABELS: Record<string, string> = {
  general: "General",
  praise: "What's Working",
  critique: "What's Not",
  idea: "Suggestion",
  session: "Live Sessions",
  education: "LAF Model / Education",
};

const CATEGORY_COLORS: Record<string, number> = {
  general: 0xa8a39a,
  praise: 0x00d97e,
  critique: 0xff4d4d,
  idea: 0xf5b800,
  session: 0xf5b800,
  education: 0xf5b800,
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { category, message, honeypot } = body;

    // Honeypot - bots fill hidden fields, humans don't
    if (honeypot && honeypot.trim().length > 0) {
      // Pretend it worked so the bot moves on
      return NextResponse.json({ ok: true });
    }

    // Validation
    if (typeof message !== "string" || !message.trim()) {
      return NextResponse.json({ error: "Message required." }, { status: 400 });
    }
    if (message.length > 2000) {
      return NextResponse.json({ error: "Message too long." }, { status: 400 });
    }
    if (typeof category !== "string" || !(category in CATEGORY_LABELS)) {
      return NextResponse.json({ error: "Invalid category." }, { status: 400 });
    }

    // Rate limit by IP (best-effort - never logged or stored beyond memory)
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Slow down. Try again in a minute." },
        { status: 429 }
      );
    }

    // Webhook URL from env
    const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
    if (!webhookUrl) {
      console.error("DISCORD_WEBHOOK_URL not configured");
      return NextResponse.json(
        { error: "Server not configured. Contact admin." },
        { status: 500 }
      );
    }

    // Format as a Discord embed
    const embed = {
      title: `// ${CATEGORY_LABELS[category].toUpperCase()}`,
      description: message.trim(),
      color: CATEGORY_COLORS[category] ?? 0xf5b800,
      footer: {
        text: "yush capital // anonymous feedback channel",
      },
      timestamp: new Date().toISOString(),
    };

    const discordRes = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "Feedback Channel",
        embeds: [embed],
      }),
    });

    if (!discordRes.ok) {
      console.error("Discord webhook failed:", discordRes.status, await discordRes.text());
      return NextResponse.json(
        { error: "Failed to deliver. Try again shortly." },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Feedback API error:", err);
    return NextResponse.json({ error: "Server error." }, { status: 500 });
  }
}
