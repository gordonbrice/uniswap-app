/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Uniswap-inspired color palette
        'uni-pink': '#FC72FF',
        'uni-pink-dark': '#D6009A',
        'uni-bg': '#0D0E0F',
        'uni-surface': '#131415',
        'uni-surface2': '#1B1C1E',
        'uni-border': '#2C2D30',
        'uni-border2': '#3D3E40',
        'uni-text': '#F5F6FC',
        'uni-text2': '#9B9EA9',
        'uni-text3': '#6B6F7B',
        'uni-green': '#40B66B',
        'uni-red': '#FF5F52',
        'uni-yellow': '#F5A623',
        'uni-blue': '#4DA1FF',
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      borderRadius: {
        'xl2': '1rem',
        'xl3': '1.5rem',
        'xl4': '2rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-in-out',
        'slide-up': 'slideUp 0.25s ease-out',
        'spin-slow': 'spin 2s linear infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}
