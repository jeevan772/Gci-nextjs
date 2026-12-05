/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        gci: {
          primary: '#155EEF',
          navy: '#111827',
          bg: '#F8FAFC',
          surface: '#FFFFFF',
          success: '#16A34A',
          warning: '#F59E0B',
          error: '#DC2626',
        },
      },
    },
  },
  plugins: [],
};
