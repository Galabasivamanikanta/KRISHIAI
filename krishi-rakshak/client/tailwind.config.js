/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        krishiGreen: '#16a34a',
        krishiYellow: '#ca8a04',
        krishiRed: '#dc2626'
      },
      fontSize: {
        base: '18px'
      }
    }
  },
  plugins: []
};
