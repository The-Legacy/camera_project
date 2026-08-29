/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'media',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: { DEFAULT: '#f5f4f2', dark: '#121214' },
        surface: { DEFAULT: '#ffffff', dark: '#1a1a1d' },
        sunken: { DEFAULT: '#eceae6', dark: '#0d0d0f' },
        border: { DEFAULT: '#ddd9d3', dark: '#2a2a2e' },
        ink: { DEFAULT: '#1c1b19', dark: '#ece9e4' },
        muted: { DEFAULT: '#6f6b64', dark: '#a3a099' },
        faint: { DEFAULT: '#9d988f', dark: '#6b685f' },
        accent: { DEFAULT: '#c46a3f', dark: '#e08a56' },
        danger: { DEFAULT: '#b3452f', dark: '#e0705a' },
        star: { DEFAULT: '#d99a3e', dark: '#e0ab52' },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Inter', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '10px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(0, 0, 0, 0.06), 0 8px 24px rgba(0, 0, 0, 0.06)',
        'card-dark': '0 1px 2px rgba(0, 0, 0, 0.3), 0 8px 24px rgba(0, 0, 0, 0.35)',
      },
    },
  },
  plugins: [],
};
