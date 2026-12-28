/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#121211",
        fg: "#e7e4dd",
        dim: "#8f8b82",
        faint: "#34322e",
        amber: "#f0a83c",
        ok: "#8fcf6a",
      },
      fontFamily: { sans: ['"IBM Plex Sans"', "system-ui", "sans-serif"], mono: ['"IBM Plex Mono"', "ui-monospace", "monospace"] },
    },
  },
  plugins: [],
};
