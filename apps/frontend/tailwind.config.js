/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Suds City Auto Brand Colors
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6', // Secondary Blue
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af', // Primary Blue
          900: '#1e3a8a',
        },
        accent: {
          50: '#fefbf3',
          100: '#fef7e4',
          200: '#feebc8',
          300: '#fdd89b',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706', // Mustard Gold
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        },
        silver: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8', // Silver highlights
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'wash-cycle': 'spin 3s linear infinite',
        'credit-pulse': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
} 