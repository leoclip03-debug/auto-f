/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        night: {
          950: '#08080d',
          900: '#0e0e16',
          850: '#14141f',
          800: '#1b1b29',
          700: '#262638',
          600: '#34344a',
        },
        neon: {
          purple: '#a855f7',
          violet: '#c084fc',
          blue: '#3b82f6',
          cyan: '#22d3ee',
          pink: '#ec4899',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'neon-sm': '0 0 12px rgba(168, 85, 247, 0.35)',
        neon: '0 0 24px rgba(168, 85, 247, 0.45)',
        'neon-blue': '0 0 24px rgba(59, 130, 246, 0.45)',
      },
    },
  },
  plugins: [],
};
