import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        slate: {
          deep: "#0F172A",
          midnight: "#1E293B",
        },
        emerald: {
          accent: "#10B981",
        },
        violet: {
          glow: "#6366F1",
        },
        gold: {
          risk: "#F59E0B",
        },
        risk: {
          critical: "#EF4444",
          high: "#F97316",
          medium: "#F59E0B",
          low: "#22C55E",
        },
        border: "rgba(148, 163, 184, 0.12)",
        ring: "#6366F1",
        background: "#0F172A",
        foreground: "#E2E8F0",
        card: "rgba(30, 41, 59, 0.6)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-outfit)", "system-ui", "sans-serif"],
      },
      backdropBlur: {
        xs: "2px",
      },
      boxShadow: {
        glow: "0 0 40px rgba(99, 102, 241, 0.15)",
        "glow-emerald": "0 0 40px rgba(16, 185, 129, 0.15)",
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.25rem",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
