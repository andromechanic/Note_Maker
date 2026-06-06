import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  darkMode: ["class", '[data-theme="night"]'],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        serif: ["var(--font-source-serif)", "Source Serif 4", "Georgia", "serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "SFMono-Regular", "monospace"]
      },
      boxShadow: {
        glow: "0 0 38px rgba(56, 189, 248, 0.26)",
        paper: "0 18px 60px rgba(30, 41, 59, 0.10)"
      }
    }
  },
  plugins: [require("@tailwindcss/typography")]
};

export default config;
