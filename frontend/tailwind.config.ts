import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        sky: {
          50:  "#f0f8ff",
          100: "#e0f1fe",
          200: "#b9e4fd",
          300: "#7ccefb",
          400: "#38b6f8",
          500: "#0e9de8",
          600: "#027cc2",
          700: "#03629d",
        },
        coral: {
          50:  "#fff4f1",
          100: "#ffe4dc",
          200: "#ffcbbe",
          300: "#ff9f8a",
          400: "#ff6f52",
          500: "#f24a28",
          600: "#d93010",
        },
        stone: {
          50:  "#fafaf9",
          100: "#f4f3f1",
          200: "#e8e6e3",
          300: "#d1cec9",
          400: "#9e9991",
          500: "#6b6560",
          600: "#44403b",
          700: "#292522",
          800: "#1a1714",
          900: "#0f0d0b",
        },
      },
      fontFamily: {
        sans: ["'DM Sans'", "system-ui", "sans-serif"],
        mono: ["'DM Mono'", "monospace"],
      },
      boxShadow: {
        "card": "0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)",
        "card-hover": "0 2px 8px rgba(0,0,0,0.08), 0 8px 32px rgba(0,0,0,0.06)",
        "coral": "0 4px 20px rgba(242,74,40,0.22)",
        "sky": "0 4px 20px rgba(14,157,232,0.18)",
      },
      borderRadius: {
        "2xl": "16px",
        "3xl": "24px",
      },
    },
  },
  plugins: [],
};

export default config;
