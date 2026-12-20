/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 950: '#07142a', 900: '#0b1b33', 800: '#12294a', 700: '#1c3a63' },
        teal: { DEFAULT: '#14b8a6', dark: '#0f8f81' },
        ember: { DEFAULT: '#f97316', dark: '#c2570c' },
        paper: '#f5f7fa',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
