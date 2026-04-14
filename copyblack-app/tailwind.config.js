/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cb: {
          bg: '#06060A',
          surface: '#0F0F14',
          elevated: '#1A1A22',
          border: 'rgba(201,168,76,0.12)',
          'border-hi': 'rgba(201,168,76,0.25)',
          gold: '#C9A84C',
          'gold-dim': '#A08828',
          cream: '#F0EBE0',
          muted: 'rgba(240,235,220,0.4)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['"DM Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
