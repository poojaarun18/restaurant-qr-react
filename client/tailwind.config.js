/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#FCFAFA',
        charcoal: '#FFFFFF',
        ember: {
          400: '#B91C1C',
          500: '#7F1D1D',
          600: '#6B1414',
          700: '#450A0A',
        },
      },
      keyframes: {
        'new-order-pulse': {
          '0%, 100%': {
            boxShadow: '0 0 0 0 rgba(249, 115, 22, 0.7)',
            borderColor: 'rgb(249 115 22)',
          },
          '50%': {
            boxShadow: '0 0 0 10px rgba(249, 115, 22, 0)',
            borderColor: 'rgb(251 146 60)',
          },
        },
      },
      animation: {
        'new-order': 'new-order-pulse 1.2s ease-in-out 4',
      },
    },
  },
  plugins: [],
};
