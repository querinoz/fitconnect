import type { Config } from "tailwindcss";

/**
 * Elite Surface colors are CSS variables holding hex values, so Tailwind cannot split them
 * into channels. `<alpha-value>` + color-mix keeps opacity modifiers working
 * (`bg-eos-voltline/10`, `border-eos-iris/30`); without it those classes compiled to nothing.
 */
const eosColor = (name: string) =>
  `color-mix(in srgb, var(--eos-${name}) calc(<alpha-value> * 100%), transparent)`;

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1.5rem",
        lg: "2rem"
      },
      screens: {
        "2xl": "1280px"
      }
    },
    extend: {
      colors: {
        ink: {
          50: "var(--ink-50)",
          100: "var(--ink-100)",
          300: "var(--ink-300)",
          400: "var(--ink-400)",
          500: "var(--ink-500)",
          600: "var(--ink-600)",
          700: "var(--ink-700)",
          800: "var(--ink-800)",
          900: "var(--ink-900)",
          950: "var(--ink-950)"
        },
        volt: {
          300: "var(--volt-300)",
          400: "var(--volt-400)",
          500: "var(--volt-500)",
          600: "var(--volt-600)",
          dim: "var(--volt-dim)"
        },
        connect: {
          500: "var(--connect-500)",
          dim: "var(--connect-dim)"
        },
        jade: { 500: "var(--jade-500)" },
        cyan: { 500: "var(--cyan-500)", dim: "var(--cyan-dim)" },
        amber: { 400: "var(--amber-400)", dim: "var(--amber-dim)" },
        crimson: { 500: "var(--crimson-500)", dim: "var(--crimson-dim)" },
        emerald: { 500: "var(--emerald-500)", dim: "var(--emerald-dim)" },
        coral: { 500: "var(--coral-500)" },
        glass: {
          lo: "var(--glass-lo)",
          md: "var(--glass-md)",
          hi: "var(--glass-hi)",
          volt: "var(--glass-volt)",
          ink: "var(--glass-ink)",
          wash: "var(--glass-wash)",
          noise: "var(--glass-noise)",
          border: "var(--glass-border)",
          edge: "var(--glass-edge)"
        },
        brand: {
          50: "#e6fff9",
          100: "#b3fff0",
          200: "#80ffe6",
          300: "#4dffd9",
          400: "#00ddb4",
          500: "#00c4a0",
          600: "#00aa8a",
          700: "#008f73",
          800: "#00755d",
          900: "#005a47"
        },
        accent: {
          200: "#d9f99d",
          300: "#bef264",
          400: "#a3e635",
          500: "#84cc16",
          600: "#65a30d",
          700: "#4d7c0f"
        },
        signal: {
          300: "#ff8fa3",
          400: "#ff6480",
          500: "#ff3a5c",
          600: "#e02e4d",
          700: "#b8243e"
        },
        plasma: {
          300: "#d8b4fe",
          400: "#c084fc",
          500: "#a855f7",
          600: "#9333ea",
          700: "#7e22ce"
        },
        surface: {
          low: "#07080b",
          DEFAULT: "#0c0d11",
          high: "#111318",
          higher: "#181a22"
        },
        carbon: {
          0: "var(--ink-900)",
          1: "var(--ink-800)",
          2: "var(--ink-700)",
          3: "var(--ink-600)"
        },
        eos: {
          floor: eosColor("floor"),
          carbon: eosColor("carbon"),
          elevated: eosColor("elevated"),
          surface: eosColor("surface"),
          "surface-container-low": eosColor("surface-container-low"),
          "surface-container": eosColor("surface-container"),
          "surface-container-high": eosColor("surface-container-high"),
          iris: eosColor("iris"),
          "iris-soft": eosColor("iris-soft"),
          voltline: eosColor("voltline"),
          "voltline-dim": eosColor("voltline-dim"),
          connect: eosColor("connect"),
          telemetry: eosColor("telemetry"),
          "telemetry-dim": eosColor("telemetry-dim"),
          performance: eosColor("performance"),
          recovery: eosColor("recovery"),
          alert: eosColor("alert"),
          "on-surface": eosColor("on-surface"),
          "on-surface-muted": eosColor("on-surface-muted"),
          "on-surface-subtle": eosColor("on-surface-subtle"),
          outline: eosColor("outline"),
          mold: eosColor("mold-surface"),
          "neu-muted": eosColor("neu-text-muted"),
          "neu-primary": eosColor("neu-text-primary")
        }
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: [
          "var(--font-display, ui-sans-serif)",
          "system-ui",
          "sans-serif"
        ],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"]
      },
      spacing: {
        "eos-sm": "var(--eos-stack-sm)",
        "eos-md": "var(--eos-stack-md)",
        "eos-lg": "var(--eos-stack-lg)",
        "eos-gutter": "var(--eos-gutter)",
        "eos-bento": "var(--eos-bento-gap)",
        "eos-container": "var(--eos-container-margin)"
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "translateY(0)" }
        },
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" }
        },
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(200,255,0,0.4)" },
          "50%": { boxShadow: "0 0 0 14px rgba(200,255,0,0)" }
        },
        "volt-pulse": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.35" }
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" }
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" }
        },
        "ring-progress": {
          from: { strokeDashoffset: "283" },
          to: { strokeDashoffset: "60" }
        },
        "gradient-pan": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" }
        },
        "kinetic-drift": {
          "0%, 100%": {
            backgroundPosition: "0% 50%, 100% 50%, 50% 0%"
          },
          "33%": {
            backgroundPosition: "60% 30%, 30% 70%, 70% 40%"
          },
          "66%": {
            backgroundPosition: "40% 70%, 70% 30%, 30% 60%"
          }
        },
        "stroke-trace": {
          from: { strokeDashoffset: "1200" },
          to: { strokeDashoffset: "0" }
        },
        "word-stagger": {
          from: { opacity: "0", transform: "translateY(40%) skewY(6deg)" },
          to: { opacity: "1", transform: "translateY(0) skewY(0deg)" }
        },
        "tick-up": {
          from: { transform: "translateY(100%)", opacity: "0" },
          to: { transform: "translateY(0)", opacity: "1" }
        },
        flip: {
          "0%, 100%": { transform: "rotateY(0deg)" },
          "50%": { transform: "rotateY(180deg)" }
        }
      },
      animation: {
        "fade-up": "fade-up 0.6s ease-out forwards",
        shimmer: "shimmer 3s linear infinite",
        "pulse-glow": "pulse-glow 2.4s ease-in-out infinite",
        "volt-pulse": "volt-pulse 1.2s ease-in-out infinite",
        marquee: "marquee 40s linear infinite",
        "marquee-slow": "marquee 60s linear infinite",
        float: "float 6s ease-in-out infinite",
        "ring-progress": "ring-progress 1.6s ease-out forwards",
        "gradient-pan": "gradient-pan 12s ease infinite",
        "kinetic-drift": "kinetic-drift 28s ease-in-out infinite",
        "stroke-trace": "stroke-trace 8s ease-in-out infinite alternate",
        "word-stagger": "word-stagger 1s cubic-bezier(0.16, 1, 0.3, 1) both"
      },
      backgroundImage: {
        "grid-light":
          "linear-gradient(to right, rgba(0,0,0,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.04) 1px, transparent 1px)",
        "grid-dark":
          "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)",
        "noise":
          "url(\"data:image/svg+xml;utf8,<svg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.06 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")",
        "radial-fade":
          "radial-gradient(ellipse at center, rgba(34,211,238,0.18), transparent 60%)",
        "grad-pulse": "var(--grad-pulse)",
        "grad-text": "var(--grad-text)",
        "grad-live": "var(--grad-live)",
        "grad-depth": "var(--grad-depth)"
      },
      borderRadius: {
        glass: "20px",
        "glass-lg": "28px",
        "eos-nested": "var(--eos-radius-nested)",
        "eos-control": "var(--eos-radius-control)",
        "eos-card": "var(--eos-radius-card)",
        "eos-modal": "var(--eos-radius-modal)"
      },
      backdropBlur: {
        glass: "18px",
        "glass-lg": "32px"
      },
      boxShadow: {
        glow: "0 0 30px -5px rgba(200,255,0,0.45)",
        "connect-glow": "0 0 30px -5px rgba(0,221,180,0.4)",
        "glow-warm": "0 0 30px -5px rgba(244,63,94,0.4)",
        "glow-plasma": "0 0 30px -5px rgba(168,85,247,0.5)",
        elevated:
          "0 10px 40px -10px rgba(0,0,0,0.4), 0 4px 12px -2px rgba(34,211,238,0.15)",
        "volt-glow": "0 8px 22px var(--volt-glow)",
        premium: "var(--shadow-premium)",
        focus: "var(--shadow-focus)",
        "glass-edge":
          "inset 0 0 0 1px var(--glass-border), 0 1px 0 var(--glass-edge)",
        "eos-volt": "0 0 15px var(--eos-voltline-glow)",
        "eos-chart": "0 0 20px rgba(60, 215, 255, 0.2)",
        "eos-iris": "0 0 8px var(--eos-iris-glow)",
        "eos-convex": "var(--eos-shadow-convex)",
        "eos-concave": "var(--eos-shadow-concave)"
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
        spring: "cubic-bezier(0.25, 1.5, 0.5, 1)",
        soft: "cubic-bezier(0.16, 1, 0.3, 1)"
      }
    }
  },
  plugins: []
};

export default config;
