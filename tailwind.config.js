/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        lexora: {
          navy: {
            DEFAULT: '#0D1B2A',
            50: '#1E3A54',
            100: '#162F47',
            200: '#112438',
            300: '#0D1B2A',
            400: '#091521',
            500: '#060E17',
          },
          gold: {
            DEFAULT: '#C9A84C',
            light: '#E8C96A',
            muted: '#B8943A',
            dark: '#8A6C25',
            pale: '#F0DFA0',
          },
          slate: '#8B9BB4',
          surface: '#131F2E',
          glass: 'rgba(255,255,255,0.04)',
          border: 'rgba(201,168,76,0.15)',
        },
        dark: {
          bg: '#080F18',
          surface: '#0D1B2A',
          elevated: '#132030',
          border: '#1E3A54',
        },
        light: {
          bg: '#F8F6F0',
          surface: '#FFFFFF',
          elevated: '#F2EDE3',
          border: '#E0D5C0',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.65rem', { lineHeight: '1rem' }],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-gold': 'linear-gradient(135deg, #C9A84C 0%, #E8C96A 50%, #C9A84C 100%)',
        'gradient-navy': 'linear-gradient(135deg, #0D1B2A 0%, #162F47 100%)',
        'gradient-hero': 'linear-gradient(135deg, #060E17 0%, #0D1B2A 40%, #162F47 100%)',
        'gradient-card': 'linear-gradient(135deg, rgba(13,27,42,0.9) 0%, rgba(22,47,71,0.7) 100%)',
      },
      boxShadow: {
        'gold': '0 0 20px rgba(201,168,76,0.15)',
        'gold-lg': '0 0 40px rgba(201,168,76,0.2)',
        'navy': '0 4px 24px rgba(6,14,23,0.6)',
        'glass': '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)',
        'elevated': '0 20px 60px rgba(0,0,0,0.4)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'fade-up': 'fadeUp 0.6s ease-out',
        'slide-in-right': 'slideInRight 0.4s ease-out',
        'pulse-gold': 'pulseGold 2s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        pulseGold: {
          '0%, 100%': { boxShadow: '0 0 10px rgba(201,168,76,0.1)' },
          '50%': { boxShadow: '0 0 30px rgba(201,168,76,0.3)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },
  },
  plugins: [],
}
