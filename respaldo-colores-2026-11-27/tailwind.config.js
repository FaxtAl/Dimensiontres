/* ─────────────────────────────────────────────────────────
   tailwind.config.js — Configuración de Tailwind | Dimensión Tres
   Incluir DESPUÉS del CDN de Tailwind:
     <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
     <script src="tailwind.config.js"></script>
   ───────────────────────────────────────────────────────── */

tailwind.config = {
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "on-surface": "#ffffff",
        "inverse-surface": "#fcf9f8",
        "primary-fixed-dim": "#0a64c8",
        "surface-bright": "#2c2c2c",
        "secondary": "#8aa4ff",
        "on-tertiary-fixed-variant": "#a0764d",
        "on-error": "#490006",
        "secondary-fixed-dim": "#eaaeff",
        "surface-container-highest": "#262626",
        "on-error-container": "#ffa8a3",
        "on-tertiary": "#605f5e",
        "on-secondary-fixed": "#58007a",
        "surface-variant": "#262626",
        "on-primary-fixed": "#ffffff",
        "on-surface-variant": "#adaaaa",
        "inverse-primary": "#006a71",
        "on-secondary-container": "#fff5fc",
        "secondary-dim": "#5b6cff",
        "outline-variant": "#484847",
        "inverse-on-surface": "#565555",
        "surface-container": "#1a1919",
        "surface-tint": "#4da3ff",
        "outline": "#767575",
        "surface": "#0e0e0e",
        "primary-dim": "#0a64c8",
        "surface-container-low": "#131313",
        "primary-fixed": "#0a64c8",
        "surface-container-lowest": "#000000",
        "error": "#ff716c",
        "on-background": "#ffffff",
        "secondary-container": "#3a3fb0",
        "primary": "#4da3ff",
        "surface-container-high": "#201f1f",
        "on-secondary": "#390050",
        "background": "#0e0e0e",
        "primary-container": "#0a64c8",
        "on-primary": "#ffffff",
        "on-primary-fixed-variant": "#005e64",
      },
      fontFamily: {
        "headline": ["Space Grotesk"],
        "body": ["Manrope"],
        "label": ["Manrope"],
      },
      borderRadius: {
        "DEFAULT": "0.125rem",
        "lg": "0.25rem",
        "xl": "0.5rem",
        "full": "0.75rem",
      },
    },
  },
};
