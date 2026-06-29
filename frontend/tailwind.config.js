/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        darkBg: '#1E1A16',
        darkCard: 'rgba(38, 32, 29, 0.70)',
        lightBg: '#FDFBF7',
        lightCard: 'rgba(255, 253, 250, 0.85)',
        indigo: {
          50: '#FAF6F0',
          100: '#F4EAE1',
          200: '#E7D2C1',
          300: '#D8B89F',
          400: '#C99E7D',
          500: '#B27B5C',
          600: '#9C6644',
          700: '#7F5234',
          800: '#623F27',
          900: '#462B1A',
        }
      }
    },
  },
  plugins: [],
}
