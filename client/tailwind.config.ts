import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: "#111827",
        panel: "#192132",
        accent: {
          DEFAULT: "#7c3aed",
          strong: "#a855f7",
        },
      },
      boxShadow: {
        glow: "0 12px 30px rgba(124,58,237,0.35)",
        card: "0 10px 40px rgba(0,0,0,0.35), 0 1px 0 rgba(255,255,255,0.04) inset",
      },
      keyframes: {
        pulseDot: {
          "0%,100%": { opacity: "0.4", transform: "translateY(0)" },
          "50%": { opacity: "1", transform: "translateY(-2px)" },
        },
        spin: {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
      },
      animation: {
        pulseDot: "pulseDot 1s ease-in-out infinite",
        spin: "spin 1s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
