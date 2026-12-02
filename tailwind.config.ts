
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: "#F5F1E9",
        ink: "#111111",
        paper: "#FBF9F4",
        line: "#D9D3C7",
        mute: "#7A756B",
      },
      fontFamily: {
        display: ["var(--font-display)", "Impact", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        strip: "0 18px 40px -18px rgba(17,17,17,.35)",
      },
    },
  },
  plugins: [],
};

export default config;
