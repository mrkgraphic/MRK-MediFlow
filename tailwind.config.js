/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // MRK MediFlow brand palette derived from MediFlow_Logo.svg
        brand: {
          950: '#03231a', // deepest green
          900: '#063d2c', // dark green (logo M, wordmark)
          800: '#06452f', // primary dark green (wordmark)
          700: '#087c49', // mid green
          600: '#0b8247',
          500: '#148c42',
          400: '#26a92e',
          300: '#2eaa32', // bright green accent
          200: '#38bd32',
          100: '#5be04c',
          50: '#eaf7ea',
        },
        gold: {
          900: '#b87800',
          800: '#c98a00',
          700: '#d99b00',
          600: '#e9a900', // primary gold
          500: '#f0bb33',
          400: '#f7cf5f',
          300: '#ffe68b',
          200: '#fff0b8',
          100: '#fff8dd',
        },
        ink: {
          900: '#0e2a1f',
          700: '#123b2b',
          500: '#2c4a3c',
          400: '#5a7168',
          300: '#7c918a',
          200: '#a9b8b3',
          100: '#dce5e7',
        },
        surface: {
          DEFAULT: '#ffffff',
          subtle: '#f5f9f6',
          soft: '#eef4f0',
          border: '#e2ebe6',
          dark: '#0e2a1f',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
        display: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(6,61,44,0.04), 0 4px 16px rgba(6,61,44,0.06)',
        'card-hover':
          '0 2px 4px rgba(6,61,44,0.06), 0 10px 28px rgba(6,61,44,0.12)',
        brand: '0 8px 24px rgba(8,124,73,0.28)',
        gold: '0 8px 24px rgba(233,169,0,0.28)',
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.125rem',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(24px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.45' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.18s ease-out',
        slideInRight: 'slideInRight 0.22s ease-out',
        pulseSoft: 'pulseSoft 1.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
