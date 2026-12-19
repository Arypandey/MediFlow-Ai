import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#142D4E', dark: '#0F223A' },
        blue: { DEFAULT: '#2563EB', light: '#DBEAFE' },
        teal: { DEFAULT: '#14B8A6', light: '#CCFBF1' },
        background: '#F5F7FB',
        card: '#FFFFFF',
        border: '#E5EAF0',
        primaryText: '#172033',
        secondaryText: '#64748B',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '12px',
        btn: '8px',
      },
    },
  },
  plugins: [],
};

export default config;
