"use client";

import { useState, useEffect } from "react";

const CATEGORIES = [
  { id: "general", label: "General" },
  { id: "praise", label: "What's Working" },
  { id: "critique", label: "What's Not" },
  { id: "idea", label: "Suggestion" },
  { id: "session", label: "Live Sessions" },
  { id: "education", label: "LAF Model / Education" },
] as const;

type Category = typeof CATEGORIES[number]["id"];

export default function Page() {
  const [category, setCategory] = useState<Category>("general");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState(""); // bot trap
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [timestamp, setTimestamp] = useState("");

  useEffect(() => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const hh = String(now.getHours()).padStart(2, "0");
    const mi = String(now.getMinutes()).padStart(2, "0");
    setTimestamp(`${yyyy}.${mm}.${dd} · ${hh}:${mi}`);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) return;

    setStatus("sending");
    setErrorMsg("");

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, message: trimmed, honeypot }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Submission failed.");
      }

      setStatus("sent");
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  function reset() {
    setMessage("");
    setCategory("general");
    setStatus("idle");
    setErrorMsg("");
  }

  return (
    <main className="min-h-screen relative">
      {/* Subtle grid background */}
      <div className="fixed inset-0 grid-bg opacity-40 pointer-events-none" />

      {/* Status bar */}
      <div className="relative border-b border-line">
        <div className="max-w-4xl mx-auto px-6 md:px-10 py-3 flex items-center justify-between text-[11px] mono uppercase tracking-[0.16em]">
          <div className="flex items-center gap-2 text-ink-soft">
            <span className="text-ink-mute hidden sm:inline">Anonymous</span>
          </div>
          <div className="text-ink-faint">{timestamp || "—"}</div>
        </div>
      </div>

      <div className="relative max-w-4xl mx-auto px-6 md:px-10 py-12 md:py-20">
        {/* Masthead */}
        <header className="flex items-center justify-between mb-16 md:mb-24 animate-rise">
          <div className="mono text-[13px] font-semibold tracking-[0.18em] uppercase">
            <span className="text-accent">●</span> YUSH CAPITAL
          </div>
          <div className="marker hidden md:block">FEEDBACK CHANNEL</div>
        </header>

        {/* Hero */}
        <section className="mb-14 animate-rise" style={{ animationDelay: "0.05s" }}>
          <div className="marker-accent mb-6 flex items-center gap-3">
            <span className="w-6 h-px bg-accent" />
            SUBMIT FEEDBACK
          </div>

          <h1 className="font-sans font-medium text-[42px] sm:text-[56px] md:text-[72px] leading-[0.95] tracking-[-0.03em] mb-6">
            Tell YUSH what you<br />
            <span className="text-accent italic font-light">actually</span> think.
          </h1>

          <p className="font-sans text-ink-soft text-[17px] md:text-[19px] leading-[1.55] max-w-[560px]">
            Anonymous feedback for Yush Capital Discord. What's working, what's broken,
            what you want to see next. Routed straight to YUSH. No names attached.
          </p>
        </section>

        {/* Form / Sent state */}
        {status !== "sent" ? (
          <form
            onSubmit={handleSubmit}
            className="animate-rise"
            style={{ animationDelay: "0.1s" }}
          >
            {/* Category */}
            <div className="mb-10">
              <label className="marker block mb-4">CATEGORY</label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => {
                  const active = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`mono text-[12px] uppercase tracking-[0.1em] px-4 py-2.5 border transition-all duration-150 ${
                        active
                          ? "bg-accent text-bg border-accent"
                          : "bg-transparent text-ink-soft border-line-strong hover:border-ink hover:text-ink"
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Message */}
            <div className="mb-8">
              <label htmlFor="message" className="marker mb-4 flex items-center justify-between">
                <span>MESSAGE</span>
                <span className={message.length > 1800 ? "text-accent" : ""}>
                  {message.length} / 2000
                </span>
              </label>
              <textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value.slice(0, 2000))}
                placeholder="Be specific. What setup, what session, what should change?"
                required
                rows={6}
                className="w-full bg-bg-elevated border border-line-strong px-5 py-4 font-sans text-[16px] md:text-[17px] leading-[1.55] text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none focus:ring-0 resize-y min-h-[180px] transition-colors"
              />
            </div>

            {/* Honeypot - hidden field for bots */}
            <div className="absolute -left-[9999px] -top-[9999px]" aria-hidden="true">
              <label>
                Don&apos;t fill this out if you&apos;re human:
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </label>
            </div>

            {/* Privacy + submit */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pt-2">
              <div className="max-w-[340px]">
                <div className="marker mb-2">PRIVACY</div>
                <p className="font-sans text-[13px] text-ink-soft leading-[1.55]">
                  No name. No email.
                </p>
              </div>

              <button
                type="submit"
                disabled={status === "sending" || !message.trim()}
                className="mono text-[12px] font-semibold tracking-[0.12em] uppercase bg-accent hover:bg-accent-glow text-bg px-8 py-4 transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap relative group"
              >
                <span className="flex items-center gap-2">
                  {status === "sending" ? "sending..." : "Send Feedback"}
                  {status !== "sending" && <span aria-hidden>→</span>}
                </span>
              </button>
            </div>

            {/* Error */}
            {status === "error" && (
              <div className="mt-6 border border-signal-red/40 bg-signal-red/5 px-4 py-3 mono text-[12px] uppercase tracking-[0.08em] text-signal-red">
                ERR · {errorMsg}
              </div>
            )}
          </form>
        ) : (
          <section className="animate-rise border-l-2 border-accent pl-6 md:pl-8 py-6">
            <div className="marker-accent mb-4">Send</div>
            <h2 className="font-sans font-medium text-[40px] md:text-[52px] leading-[0.98] tracking-[-0.025em] mb-5">
              Received.
            </h2>
            <p className="font-sans text-ink-soft text-[17px] leading-[1.55] max-w-[480px] mb-8">
              Your feedback is in the channel. Real eyes will read it. Whether it changes anything
              depends on whether it&apos;s sharp — so thank you for being honest.
            </p>
            <button
              onClick={reset}
              className="mono text-[12px] uppercase tracking-[0.12em] text-accent hover:text-accent-glow border-b border-accent hover:border-accent-glow pb-1 transition-colors"
            >
              Send another →
            </button>
          </section>
        )}

        {/* Footer / Trust strip */}
        <footer className="mt-24 md:mt-32 pt-8 border-t border-line flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="marker">
            © {new Date().getFullYear()} YUSH CAPITAL
          </div>
        </footer>
      </div>
    </main>
  );
}
