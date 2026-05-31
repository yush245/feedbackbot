import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#060606",
          elevated: "#0b0b0d",
          deep: "#000000",
        },
        ink: {
          DEFAULT: "#f4f4f5",
          soft: "#8a8a93",
          faint: "#56565d",
          mute: "#2a2a32",
        },
        accent: {
          DEFAULT: "#4ade80",
          deep: "#22c55e",
          glow: "#86efac",
        },
        signal: {
          green: "#4ade80",
          red: "#e93d3d",
        },
        line: {
          DEFAULT: "#1f1f25",
          strong: "#2a2a32",
        },
      },
      fontFamily: {
        mono: ["var(--font-mono)", "monospace"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      animation: {
        "pulse-dot": "pulseDot 2s ease-in-out infinite",
        "rise": "rise 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) both",
        "scan": "scan 8s linear infinite",
      },
      keyframes: {
        pulseDot: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.5", transform: "scale(0.85)" },
        },
        rise: {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100vh)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
