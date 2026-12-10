/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#0D0D0F',
        surface: '#161618',
        'surface-elevated': '#1E1E21',
        'hairline': '#2A2A2E',
        'paper-cream': '#F3EFE6',
      },
      fontFamily: {
        editorial: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px) rotate(var(--tw-rotate, 0deg))' },
          '50%': { transform: 'translateY(-4px) rotate(var(--tw-rotate, 0deg))' },
        },
        slideInUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        popIn: {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        radarSpin: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'float-slow': 'floatSlow 8s ease-in-out infinite',
        'slide-in': 'slideInUp 0.2s ease-out forwards',
        'pop-in': 'popIn 0.22s ease-out forwards',
        'radar-spin': 'radarSpin 4s linear infinite',
      },
    },
  },
  plugins: [],
};
