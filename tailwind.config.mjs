/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bgPrimary: "#0A0A0A",
        bgSecondary: "#111111",
        bgElevated: "#1A1A1A",
        textPrimary: "#FFFFFF",
        textSecondary: "#A0A0A0",
        textMuted: "#5A5A5A",
        brandRed: "#E8001D",
        brandRedHover: "#B5001A",
        borderColor: "#2A2A2A",
        accentBlue: "#1E6FFF",
        successGreen: "#00C46A",
        warningOrange: "#FF7A00",
        // Legacy aliases (keep for backward compat)
        textBgPrimary: "#2A2A2A",
        textBgPrimaryHv: "#E8001D",
        footerBg: "#0A0A0A",
      },
      fontFamily: {
        inter: ["Inter", "sans-serif"],
        grotesk: ["Space Grotesk", "sans-serif"],
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out",
        "slide-up": "slideUp 0.5s ease-out",
        "pulse-red": "pulseRed 2s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseRed: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(232, 0, 29, 0)" },
          "50%": { boxShadow: "0 0 20px 4px rgba(232, 0, 29, 0.3)" },
        },
      },
    },
  },
  plugins: [],
};
