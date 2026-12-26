/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./pages/**/*.{js,ts,jsx,tsx}", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        surface: "var(--surface)",
        well: "var(--well)",
        line: "var(--line)",
        ink: "var(--ink)",
        muted: "var(--muted)",
        accent: "var(--accent)",
        "accent-ink": "var(--accent-ink)",
        danger: "var(--danger)",
      },
      borderRadius: { panel: "var(--radius)" },
      fontSize: {
        lead: ["clamp(1.0625rem, 1rem + 0.35vw, 1.25rem)", "1.6"],
        head: ["clamp(1.625rem, 1.3rem + 1.2vw, 2.25rem)", "1.2"],
      },
      screens: {
        // the projects slider is only pinned when there is room and motion is welcome
        pin: {
          raw: "(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)",
        },
      },
    },
  },
  plugins: [],
};
