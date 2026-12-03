import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Sampled straight from the church logo.
        ink: "#1C2B3A", // dark neutral — body text, dark surfaces
        cloud: "#F7F7F7", // light neutral — page background
        brand: {
          red: "#EE3B41", // cross / Savior
          blue: "#2867AE", // cup / Healer
          gold: "#F2A646", // dove / Baptizer
          goldDark: "#B45309", // WCAG AA accessible gold for text on light backgrounds
          magenta: "#CD4695", // crown / King
          // Same idea as goldDark: the logo magenta only reaches 4.28:1 with
          // white text, so filled badges use this darker shade (5.6:1).
          magentaDark: "#B03A80",
        },
        // Primary accent drives CTAs, eyebrows, and active states. Deliberately
        // a shade darker than the logo red (#EE3B41): white text on the logo red
        // measures 3.93:1 and red text on white the same, both below WCAG AA
        // (4.5:1). #D22F35 measures 5.0:1 in both directions, so the accent can
        // be used for both fill and text without an accessibility caveat.
        // `brand.red` stays the logo red for non-text surfaces (ribbons, bands).
        accent: {
          DEFAULT: "#D22F35",
          dark: "#A9242A",
        },
        band: {
          slate: "#2b3948", // dark slate panel
          brick: "#b1402f", // brick red
          orange: "#e0503a", // red-orange (== accent)
          amber: "#e7a33e", // amber
        },
      },
      fontFamily: {
        // Noto carries Yoruba's ẹ ọ ṣ and tone marks correctly, so it stays the
        // base of every stack as the Yoruba-glyph fallback.
        serif: ["var(--font-noto-serif)", "Georgia", "serif"],
        sans: ["var(--font-noto-sans)", "system-ui", "sans-serif"],
        // Poppins heads the display stack (headings), Playfair the accent stack
        // (italic eyebrows/meta), both falling back to Noto for Yoruba glyphs.
        display: [
          "var(--font-poppins)",
          "var(--font-noto-sans)",
          "system-ui",
          "sans-serif",
        ],
        accent: [
          "var(--font-playfair)",
          "var(--font-noto-serif)",
          "Georgia",
          "serif",
        ],
      },
    },
  },
  plugins: [],
};
export default config;
