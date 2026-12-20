import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { cream: "#F7F2E8", paper: "#FDFBF6", forest: { DEFAULT: "#1F4D3A", dark: "#143428", soft: "#2F6B52" },
      blush: "#F2D8D2", sage: "#D3E2D2", lilac: "#DDD7EE", ink: "#1D2420" },
    fontFamily: { serif: ["var(--font-serif)", "Georgia", "serif"], sans: ["var(--font-sans)", "system-ui", "sans-serif"] },
    boxShadow: { soft: "0 6px 24px -10px rgba(31,77,58,.25)" },
    keyframes: { marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } } },
    animation: { marquee: "marquee 28s linear infinite" } } },
  plugins: [],
} satisfies Config;
