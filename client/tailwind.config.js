/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#F5EFE6',
        charcoal: '#EDE4D6',
        ember: {
          400: '#D9A441',
          500: '#6E1D1B',
          600: '#5A1614',
          700: '#2C1D14',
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
