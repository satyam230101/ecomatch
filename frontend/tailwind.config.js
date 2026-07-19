/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class", // enables dark mode via class strategy
  content: [
    "./src/**/*.{js,ts,jsx,tsx}", // scan all your source files
    "./components/**/*.{js,ts,jsx,tsx}", // scan components folder
    "./app/**/*.{js,ts,jsx,tsx}", // scan app router files
  ],
  theme: {
    extend: {
      colors: {
        // optional: custom colors for EcoMatch branding
        ecoGreen: "#10b981",
        ecoTeal: "#14b8a6",
      },
    },
  },
  plugins: [],
};
