/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
      },
      colors: {
        bg: {
          primary:   '#0a0a14',
          secondary: '#0d0d1e',
          card:      '#111126',
          hover:     '#151530',
        },
        border: {
          DEFAULT: 'rgba(255,255,255,0.07)',
          subtle:  'rgba(255,255,255,0.04)',
          active:  'rgba(99,102,241,0.45)',
        },
        ink: {
          primary:   '#dde6f5',
          secondary: '#64748b',
          muted:     '#374151',
          faint:     '#1e293b',
        },
        indigo: {
          400: '#818cf8',
          500: '#6366f1',
          900: 'rgba(99,102,241,0.1)',
        },
      },
      keyframes: {
        pulse2: {
          '0%,100%': { transform: 'scale(1)', opacity: '1' },
          '50%':     { transform: 'scale(1.18)', opacity: '0.8' },
        },
        heartbeat: {
          '0%,100%': { opacity: '1' },
          '50%':     { opacity: '0.3' },
        },
      },
      animation: {
        pulse2:    'pulse2 2s ease-in-out infinite',
        heartbeat: 'heartbeat 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
