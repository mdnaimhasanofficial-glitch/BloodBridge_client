/** @type {import('tailwindcss').Config} */
// Design tokens mapped 1:1 from STITCH_DESIGN_SYSTEM.md (docs/source in the
// server repo). Values are plain hex so every token is readable at a glance
// and opacity modifiers (e.g. bg-ink/50) keep working.
module.exports = {
  content: [
    "./src/pages/**/*.{js,jsx,mdx}",
    "./src/components/**/*.{js,jsx,mdx}",
    "./src/app/**/*.{js,jsx,mdx}",
    "./src/lib/**/*.{js,jsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // --- shadcn/ui semantic slots (used by src/components/ui/*) ---
        background: "#FAF7F2", // warm ivory page ground
        foreground: "#252B32", // on-surface text
        card: { DEFAULT: "#FFFFFF", foreground: "#252B32" },
        popover: { DEFAULT: "#FFFFFF", foreground: "#252B32" },
        muted: { DEFAULT: "#F3EFE8", foreground: "#5C6066" },
        accent: { DEFAULT: "#FFEDEC", foreground: "#66031B" },
        destructive: { DEFAULT: "#C53C4C", foreground: "#FFFFFF" },
        border: "#EAE4DD",
        input: "#EAE4DD",
        ring: "#8F2635",

        // --- design tokens: EXACT export names (code.html maps 1:1) ---
        primary: { DEFAULT: "#8F2635", foreground: "#FFFFFF" }, // burgundy
        "on-primary": "#FFFFFF",
        "primary-container": "#FFEDEC",
        "on-primary-container": "#66031B",
        secondary: { DEFAULT: "#F07868", foreground: "#410000" }, // coral
        "on-secondary": "#410000",
        "secondary-container": "#FFEDEA",
        "on-secondary-container": "#630F09",
        tertiary: { DEFAULT: "#176B68", foreground: "#FFFFFF" }, // deep teal
        "on-tertiary": "#FFFFFF",
        "tertiary-container": "#E6F4F3",
        "on-tertiary-container": "#003735",
        surface: "#FFFFFF", // pure white (cards, topbars)
        "on-surface": "#252B32",
        "surface-ivory": "#FAF7F2",
        "surface-container": "#F3EFE8",
        "on-surface-container": "#252B32",
        "secondary-text": "#5C6066",
        outline: "#EAE4DD",
        "outline-strong": "#D5CCC2",
        success: { DEFAULT: "#23845B", foreground: "#FFFFFF" },
        "on-success": "#FFFFFF",
        "success-container": "#E8F5EE",
        "on-success-container": "#134E35",
        warning: { DEFAULT: "#D99A32", foreground: "#252B32" },
        "on-warning": "#252B32",
        "warning-container": "#FDF5E6",
        "on-warning-container": "#6B4708",
        danger: { DEFAULT: "#C53C4C", foreground: "#FFFFFF" },
        "on-danger": "#FFFFFF",
        "danger-container": "#FDECEE",
        "on-danger-container": "#7A1824",
        info: { DEFAULT: "#3978B8", foreground: "#FFFFFF" },
        "on-info": "#FFFFFF",
        "info-container": "#EBF3FA",
        "on-info-container": "#19436E",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        heading: ["var(--font-jakarta)", "Plus Jakarta Sans", "system-ui", "sans-serif"],
        // Design-export aliases so markup like `font-headline` / `font-body` /
        // `font-label` from code.html works as-is (display/headline/title/stat
        // = Jakarta; body/label = Inter — per the export's tailwind config).
        display: ["var(--font-jakarta)", "Plus Jakarta Sans", "system-ui", "sans-serif"],
        headline: ["var(--font-jakarta)", "Plus Jakarta Sans", "system-ui", "sans-serif"],
        title: ["var(--font-jakarta)", "Plus Jakarta Sans", "system-ui", "sans-serif"],
        stat: ["var(--font-jakarta)", "Plus Jakarta Sans", "system-ui", "sans-serif"],
        label: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        body: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
      },
      fontSize: {
        // Design type scale (STITCH_DESIGN_SYSTEM.md) — name = design token
        "display-lg": ["52px", { lineHeight: "60px", letterSpacing: "-1px", fontWeight: "700" }],
        "display-lg-mobile": ["32px", { lineHeight: "40px", letterSpacing: "-0.5px", fontWeight: "700" }],
        "headline-lg": ["36px", { lineHeight: "44px", letterSpacing: "-0.5px", fontWeight: "700" }],
        "headline-lg-mobile": ["28px", { lineHeight: "36px", letterSpacing: "-0.25px", fontWeight: "700" }],
        "headline-md": ["28px", { lineHeight: "36px", letterSpacing: "-0.25px", fontWeight: "600" }],
        "title-lg": ["22px", { lineHeight: "30px", fontWeight: "600" }],
        "title-md": ["18px", { lineHeight: "26px", fontWeight: "600" }],
        "stat-lg": ["40px", { lineHeight: "48px", letterSpacing: "-0.5px", fontWeight: "700" }],
        "stat-lg-mobile": ["28px", { lineHeight: "34px", letterSpacing: "-0.25px", fontWeight: "700" }],
        "body-lg": ["18px", { lineHeight: "28px" }],
        "body-md": ["16px", { lineHeight: "24px" }],
        "body-sm": ["14px", { lineHeight: "20px" }],
        "label-lg": ["14px", { lineHeight: "20px", fontWeight: "600" }],
        "label-md": ["12px", { lineHeight: "16px", letterSpacing: "0.25px", fontWeight: "600" }],
      },
      borderRadius: {
        sm: "6px",
        md: "8px",
        lg: "12px",
        xl: "16px",
        card: "16px",
      },
      spacing: {
        // 8px rhythm (4px half-step)
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        "section-sm": "48px",
        "section-lg": "80px",
      },
      maxWidth: {
        container: "1280px",
      },
      transitionDuration: {
        "state-change": "150ms",
        "surface-enter": "240ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
      },
      keyframes: {
        "surface-enter": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "surface-enter": "surface-enter 240ms cubic-bezier(0.2, 0, 0, 1)",
      },
    },
  },
  plugins: [],
};
