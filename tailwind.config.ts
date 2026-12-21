import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        maroon: {
          DEFAULT: "#7A1F2B",
          dark: "#5C1620",
          light: "#9A3442",
        },
        gold: {
          DEFAULT: "#E0A526",
          dark: "#8A5A0B", // Step 16 AA: 5.5:1 on cream (was #B9821A, 3.1:1)
          light: "#F2C14E",
        },
        cream: "#FBF6EE",
        charcoal: "#1F1B1A",
        sage: "#47624F", // Step 16 AA: 6.2:1 on cream, white-on-sage 6.7:1 (was #5E7F6B, 4.1/4.5:1)
        background: "#FBF6EE",
        foreground: "#1F1B1A",
        primary: {
          DEFAULT: "#7A1F2B",
          foreground: "#FBF6EE",
        },
        accent: {
          DEFAULT: "#E0A526",
          foreground: "#1F1B1A",
        },
        border: "#E8DDD0",
        input: "#E8DDD0",
        ring: "#E0A526",
      },
      borderRadius: {
        lg: "12px",
        md: "12px",
        sm: "8px",
      },
      fontFamily: {
        heading: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 2px 16px rgba(31, 27, 26, 0.08)",
        lift: "0 10px 30px rgba(31, 27, 26, 0.14)",
      },
    },
  },
  plugins: [],
};

export default config;
