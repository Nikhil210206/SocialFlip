/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "rgb(255 255 255 / <alpha-value>)",
        ink: "rgb(26 26 26 / <alpha-value>)",
        accent: "rgb(70 50 224 / <alpha-value>)", // The ground colour of the drawings.
      },
      fontFamily: {
        sign: ['"League Gothic"', '"Arial Narrow"', "sans-serif"],
        brand: ['"Rethink Sans"', "system-ui", "sans-serif"],
      },
      transitionTimingFunction: {
        house: "cubic-bezier(.23,1,.32,1)",
        ui: "cubic-bezier(.32,.72,0,1)",
      },
    },
  },
  plugins: [],
}
