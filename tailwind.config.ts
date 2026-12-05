import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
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
export default config;
