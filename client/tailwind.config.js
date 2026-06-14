/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        lavender: { DEFAULT: '#A78BFA', light: '#C4B5FD', dark: '#7C3AED' },
        softpink: { DEFAULT: '#F9A8D4', light: '#FBD0E7', dark: '#EC4899' },
        moonpurple: { DEFAULT: '#C4B5FD', light: '#DDD6FE', dark: '#8B5CF6' },
        luna: {
          bg: '#FFF7FB',
          text: '#374151',
          card: '#FFFFFF',
          border: '#F3E8FF',
        }
      },
      fontFamily: {
        display: ['Georgia', 'serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: { '2xl': '1rem', '3xl': '1.5rem', '4xl': '2rem' },
      boxShadow: {
        'soft': '0 2px 20px rgba(167, 139, 250, 0.12)',
        'glow': '0 4px 30px rgba(167, 139, 250, 0.25)',
        'card': '0 1px 12px rgba(167, 139, 250, 0.08)',
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 2s ease-in-out infinite',
      },
      keyframes: {
        float: { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } },
        'pulse-soft': { '0%, 100%': { opacity: 1 }, '50%': { opacity: 0.7 } },
      }
    },
  },
  plugins: [],
};
