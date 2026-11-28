/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        petroleum: {
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#bae6fd',
          500: '#0284c7',
          600: '#0265d2',
          700: '#1d4ed8',
          800: '#1e3a8a',
          900: '#0f172a',
          950: '#090d16',
        },
        safety: {
          50: '#fff7ed',
          100: '#ffedd5',
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
          950: '#431407',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
