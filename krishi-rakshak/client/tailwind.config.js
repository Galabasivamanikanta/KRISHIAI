/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      screens: {
        xs: '380px',
        '3xl': '1920px',
      },
      colors: {
        krishi: {
          green: '#16a34a',
          'green-dark': '#15803d',
          yellow: '#ca8a04',
          red: '#dc2626',
          cream: '#f0fdf4',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        app: '90rem',
      },
    },
  },
  plugins: [],
};
