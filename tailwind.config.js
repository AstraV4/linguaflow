/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: 'rgb(var(--bg) / <alpha-value>)',
        fg: 'rgb(var(--fg) / <alpha-value>)',
        muted: 'rgb(var(--muted) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)',
        card: 'rgb(var(--card) / <alpha-value>)',
        indigo: { DEFAULT: '#6366F1', 400: '#818CF8', 500: '#6366F1', 600: '#4F46E5' },
        cyan: { DEFAULT: '#06B6D4', 300: '#67E8F9', 400: '#22D3EE', 500: '#06B6D4', 600: '#0891B2' },
        emerald: { DEFAULT: '#10B981', 400: '#34D399', 500: '#10B981', 600: '#059669' },
        rose: { 400: '#FB7185', 500: '#F43F5E' },
        amber: { 400: '#FBBF24', 500: '#F59E0B' },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
