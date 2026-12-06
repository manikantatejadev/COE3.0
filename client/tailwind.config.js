/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        brand: {
          50: 'rgb(var(--brand-50) / <alpha-value>)',
          100: 'rgb(var(--brand-100) / <alpha-value>)',
          200: 'rgb(var(--brand-200) / <alpha-value>)',
          300: 'rgb(var(--brand-300) / <alpha-value>)',
          400: 'rgb(var(--brand-400) / <alpha-value>)',
          500: 'rgb(var(--brand-500) / <alpha-value>)',
          600: 'rgb(var(--brand-600) / <alpha-value>)',
          700: 'rgb(var(--brand-700) / <alpha-value>)',
          800: 'rgb(var(--brand-800) / <alpha-value>)',
          900: 'rgb(var(--brand-900) / <alpha-value>)',
          950: 'rgb(var(--brand-950) / <alpha-value>)',
        },
        accent: {
          50: '#ecfdfb',
          100: '#d0faf5',
          200: '#a6f4ea',
          300: '#6be7dc',
          400: '#2fd1c7',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
        },
        ink: {
          50: '#f7f8fb',
          100: '#eef0f6',
          200: '#dde1ec',
          300: '#c2c9da',
          400: '#909bb5',
          500: '#6b7694',
          600: '#525c78',
          700: '#414a62',
          800: '#2b3247',
          900: '#1b2033',
          950: '#0b0f1c',
        },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(16, 24, 40, 0.04), 0 14px 34px -16px rgba(16, 24, 40, 0.16)',
        lift: '0 2px 6px rgba(16, 24, 40, 0.05), 0 30px 60px -24px rgba(76, 46, 190, 0.28)',
        glow: '0 0 0 1px rgb(var(--brand-500) / 0.25), 0 10px 36px -8px rgb(var(--brand-500) / 0.35)',
        card: '0 1px 2px rgba(16, 24, 40, 0.05), 0 26px 50px -30px rgba(16, 24, 40, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
        'glow-lg': '0 0 0 1px rgb(var(--brand-500) / 0.3), 0 22px 60px -16px rgb(var(--brand-500) / 0.5)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        gradientMove: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
        auroraDrift: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) scale(1)' },
          '50%': { transform: 'translate3d(2%, -3%, 0) scale(1.09)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        shine: {
          '0%': { transform: 'translateX(-120%)' },
          '60%, 100%': { transform: 'translateX(220%)' },
        },
      },
      animation: {
        fadeUp: 'fadeUp 0.5s cubic-bezier(0.22, 1, 0.36, 1) both',
        fadeIn: 'fadeIn 0.3s ease-out both',
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'floatSlow 8s ease-in-out infinite',
        shimmer: 'shimmer 1.6s infinite',
        pulseSoft: 'pulseSoft 2.4s ease-in-out infinite',
        scaleIn: 'scaleIn 0.22s cubic-bezier(0.22, 1, 0.36, 1) both',
        'gradient-move': 'gradientMove 6s linear infinite',
        aurora: 'auroraDrift 26s ease-in-out infinite',
        shine: 'shine 3.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
