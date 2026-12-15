/* ==========================================================================
   Tailwind Config + Minimal Fallback Helpers across All Pages
   ========================================================================== */
globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "brand-green": "#16A34A",
        "brand-mint": "#ECFDF5",
        "brand-red": "#DC2626",
        "brand-amber": "#D97706",
        "light-primary": "#15803D",
        "light-on-primary": "#FFFFFF",
        "light-primary-container": "#DCFCE7",
        "light-on-primary-container": "#14532D",
        "light-secondary": "#374151",
        "light-on-secondary": "#FFFFFF",
        "light-secondary-container": "#F3F4F6",
        "light-on-secondary-container": "#111827",
        "light-tertiary": "#0F766E",
        "light-on-tertiary": "#FFFFFF",
        "light-tertiary-container": "#CCFBF1",
        "light-on-tertiary-container": "#134E4A",
        "light-error": "#DC2626",
        "light-on-error": "#FFFFFF",
        "light-error-container": "#FEE2E2",
        "light-on-error-container": "#991B1B",
        "light-background": "#FFFFFF",
        "light-on-background": "#111827",
        "light-surface": "#FFFFFF",
        "light-surface-dim": "#F3F4F6",
        "light-surface-bright": "#FFFFFF",
        "light-surface-container-lowest": "#FFFFFF",
        "light-surface-container-low": "#F9FAFB",
        "light-surface-container": "#F3F4F6",
        "light-surface-container-high": "#E5E7EB",
        "light-surface-container-highest": "#D1D5DB",
        "light-on-surface": "#111827",
        "light-surface-variant": "#F3F4F6",
        "light-on-surface-variant": "#6A707E",
        "light-outline": "#9CA3AF",
        "light-outline-variant": "#E5E7EB",
        "light-inverse-surface": "#111827",
        "light-inverse-on-surface": "#F9FAFB",
        "light-inverse-primary": "#4ADE80",
        "light-shadow": "#000000",
        "light-scrim": "#000000"
      },
      borderRadius: {
        sm: "8px",
        DEFAULT: "12px",
        md: "12px",
        lg: "16px",
        xl: "20px",
        full: "9999px"
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        section: "48px",
        "page-margin": "16px"
      },
      fontFamily: {
        display: ['"Outfit"', "sans-serif"],
        headline: ['"Outfit"', "sans-serif"],
        title: ['"Hanken Grotesk"', "sans-serif"],
        body: ['"Hanken Grotesk"', "sans-serif"],
        label: ['"Hanken Grotesk"', "sans-serif"],
        mono: ['"Source Code Pro"', "monospace"]
      },
      fontSize: {
        "display-lg": ["48px", { lineHeight: "54px", letterSpacing: "-1px", fontWeight: "700" }],
        "display-lg-mobile": ["32px", { lineHeight: "38px", letterSpacing: "-0.5px", fontWeight: "700" }],
        "headline-lg": ["32px", { lineHeight: "38px", letterSpacing: "-0.5px", fontWeight: "600" }],
        "headline-lg-mobile": ["24px", { lineHeight: "30px", letterSpacing: "-0.25px", fontWeight: "600" }],
        "headline-md": ["22px", { lineHeight: "28px", letterSpacing: "-0.2px", fontWeight: "600" }],
        "title-lg": ["18px", { lineHeight: "24px", letterSpacing: "0px", fontWeight: "600" }],
        "title-md": ["16px", { lineHeight: "22px", letterSpacing: "0px", fontWeight: "600" }],
        "body-lg": ["16px", { lineHeight: "24px", letterSpacing: "0px", fontWeight: "400" }],
        "body-md": ["14px", { lineHeight: "20px", letterSpacing: "0px", fontWeight: "400" }],
        "body-sm": ["13px", { lineHeight: "18px", letterSpacing: "0px", fontWeight: "400" }],
        "label-lg": ["14px", { lineHeight: "20px", letterSpacing: "0px", fontWeight: "600" }],
        "label-md": ["12px", { lineHeight: "16px", letterSpacing: "0.1px", fontWeight: "600" }],
        "label-sm": ["11px", { lineHeight: "14px", letterSpacing: "0.2px", fontWeight: "500" }],
        "mono-sm": ["12px", { lineHeight: "16px", letterSpacing: "0px", fontWeight: "500" }]
      },
      transitionDuration: {
        "pill-slide": "250ms",
        "state-change": "150ms",
        "surface-enter": "200ms"
      },
      transitionTimingFunction: {
        "pill-slide": "cubic-bezier(0.2, 0, 0, 1)",
        "state-change": "ease-out",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)"
      }
    }
  }
};
