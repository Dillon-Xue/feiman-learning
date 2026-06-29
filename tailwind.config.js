/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f5e8',
          100: '#dce8c8',
          200: '#c2d4a0',
          300: '#a3bf78',
          400: '#89a85a',
          500: '#6b9344',
          600: '#507534',
          700: '#3d5a28',
          800: '#2d5016',
          900: '#1f3a10',
        },
        accent: {
          50: '#fdf8f0',
          100: '#f9ecc1',
          200: '#f3da8e',
          300: '#eac55b',
          400: '#e0b33a',
          500: '#d4a574',
          600: '#c4915a',
          700: '#a87542',
          800: '#8b5d32',
          900: '#704a26',
        },
        softblue: '#7eb8da',
        softpink: '#e8c4c4',
        paper: '#faf8f5',
      },
      fontFamily: {
        display: ['Crimson Pro', 'Georgia', 'serif'],
        body: ['Source Sans Pro', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Mono', 'monospace'],
      },
      boxShadow: {
        soft: '0 4px 20px rgba(45, 80, 22, 0.08)',
        medium: '0 8px 30px rgba(45, 80, 22, 0.12)',
        card: '0 2px 12px rgba(0, 0, 0, 0.06)',
      },
    },
  },
  plugins: [],
}