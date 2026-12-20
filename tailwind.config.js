/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: { 950: '#0b0e11', 900: '#10151a', 800: '#161c23', 700: '#1e262f', 600: '#2a343f' },
        cy: { 300: '#7ee8fa', 400: '#38d9f5', 500: '#12bfe0' },
        em: { 400: '#34e0a1', 500: '#10c98a' },
        warn: '#f5b83d',
        danger: '#ff5c6c',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      keyframes: {
        scan: { '0%': { transform: 'translateY(-100%)' }, '100%': { transform: 'translateY(100%)' } },
        pulseRing: { '0%': { transform: 'scale(.9)', opacity: '.6' }, '100%': { transform: 'scale(1.5)', opacity: '0' } },
      },
      animation: { scan: 'scan 2.2s linear infinite', pulseRing: 'pulseRing 2.4s ease-out infinite' },
    },
  },
  plugins: [],
}
