/** @type {import('tailwindcss').Config} */

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    container: {
      center: true,
    },
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', '"Noto Serif SC"', 'serif'],
        serif: ['"Noto Serif SC"', '"Playfair Display"', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        forest: {
          50: '#f1f8e9',
          100: '#dcedc8',
          200: '#c5e1a5',
          300: '#aed581',
          400: '#9ccc65',
          500: '#7cb342',
          600: '#558b2f',
          700: '#33691e',
          800: '#1b5e20',
          900: '#0d3d14',
        },
        ivory: {
          DEFAULT: '#fafaf5',
          warm: '#f5f2e8',
        },
      },
      boxShadow: {
        card: '0 2px 14px -2px rgba(27, 94, 32, 0.08), 0 4px 30px -12px rgba(27, 94, 32, 0.12)',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        fadeInUp: 'fadeInUp 0.5s ease-out both',
      },
    },
  },
  plugins: [],
};
