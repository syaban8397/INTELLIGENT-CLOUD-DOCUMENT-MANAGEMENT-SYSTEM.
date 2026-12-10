/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        ink: {
          700: '#1e293b',
          800: '#111a2e',
          900: '#0b1120',
          950: '#070b14',
        },
        brass: {
          100: '#f3e9d2',
          200: '#ead9ae',
          300: '#e7c98a',
          400: '#d4af6a',
          500: '#c6a15b',
          600: '#a9853f',
          700: '#86682e',
        },
        paper: '#faf8f4',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['var(--font-fraunces)', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(16,24,40,0.04), 0 8px 24px -12px rgba(16,24,40,0.12)',
        lift: '0 2px 4px rgba(16,24,40,0.06), 0 16px 40px -16px rgba(16,24,40,0.18)',
        panel: '0 24px 60px -24px rgba(7,11,20,0.45)',
      },
    },
  },
  plugins: [],
};

export default config;