/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        hacker: {
          green: '#00ff00',
          dark: '#0a0a0a',
          light: '#1a1a1a'
        }
      }
    },
  },
  plugins: [],
} 