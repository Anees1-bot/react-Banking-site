/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#00A859', // HBL Green-ish
        secondary: '#000000',
        accent: '#FDB913', // Example gold/yellow
      }
    },
  },
  plugins: [],
}
