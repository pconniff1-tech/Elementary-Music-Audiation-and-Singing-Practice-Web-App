/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        music: {
          50: '#f8f9fb',
          100: '#f0f3f8',
          200: '#dbe4f0',
          300: '#bdd0e3',
          400: '#9bb5d1',
          500: '#7a9abc',
          600: '#5f7fa5',
          700: '#4a6283',
          800: '#374a62',
          900: '#273347',
        },
      },
      fontSize: {
        'xs': '14px',
        'sm': '16px',
        'base': '18px',
        'lg': '20px',
        'xl': '24px',
        '2xl': '32px',
        '3xl': '40px',
      },
      minHeight: {
        'touch': '48px',
      },
      minWidth: {
        'touch': '48px',
      },
    },
  },
  plugins: [],
}
