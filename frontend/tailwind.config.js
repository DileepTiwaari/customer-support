/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#071016',
        panel: 'rgba(12, 24, 34, 0.74)',
        cyan: '#40e0d0',
        lime: '#b7ff6a',
        coral: '#ff7a59',
        gold: '#f6c85f',
      },
      boxShadow: {
        glow: '0 0 28px rgba(64, 224, 208, 0.22)',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
