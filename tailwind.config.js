/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: {
          50: '#FFFDF9',
          100: '#FAF5EC',
          200: '#F2E8D8',
          300: '#E5D5BC',
          400: '#D4BE9B',
        },
        champagne: {
          100: '#F8EED8',
          200: '#EED9AE',
          300: '#DFBE7E',
          400: '#C9A256',
          500: '#B08738',
          600: '#8C6723',
        },
        espresso: {
          700: '#4A3928',
          800: '#2E2217',
          900: '#1A130D',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        luxury: '0 20px 60px -15px rgba(26, 19, 13, 0.25), 0 0 0 1px rgba(201, 162, 86, 0.25)',
        gold: '0 8px 32px rgba(201, 162, 86, 0.28)',
      },
    },
  },
  plugins: [],
};
