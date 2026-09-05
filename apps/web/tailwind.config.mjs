/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: "hsl(var(--card))",
        "card-foreground": "hsl(var(--card-foreground))",
        border: "hsl(var(--border))",
        muted: "hsl(var(--muted))",
        "muted-foreground": "hsl(var(--muted-foreground))",
        critical: {
          DEFAULT: "#ef4444",
          bg: "#450a0a",
          border: "#b91c1c"
        },
        high: {
          DEFAULT: "#f97316",
          bg: "#431407",
          border: "#c2410c"
        },
        medium: {
          DEFAULT: "#eab308",
          bg: "#422006",
          border: "#a16207"
        },
        low: {
          DEFAULT: "#38bdf8",
          bg: "#082f49",
          border: "#0284c7"
        }
      },
    },
  },
  plugins: [],
};
