/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        electric: {
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7C3AED',
        },
        ember: {
          400: '#FB923C',
          500: '#F97316',
          600: '#EA580C',
        },
      },
      boxShadow: {
        glow: '0 14px 34px -10px rgba(124, 58, 237, 0.35)',
        'glow-orange': '0 14px 32px -10px rgba(249, 115, 22, 0.32)',
        glass: '0 18px 42px -18px rgba(15, 23, 42, 0.12)',
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #7C3AED 0%, #EC4899 50%, #F97316 100%)',
        'accent-gradient': 'linear-gradient(135deg, #8B5CF6 0%, #F97316 100%)',
      },
    },
  },
  plugins: [],
};
