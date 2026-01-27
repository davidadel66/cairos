/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fef7ee',
          100: '#feedd6',
          200: '#fbd7ad',
          300: '#f8b979',
          400: '#f49143',
          500: '#f1741e',
          600: '#e25914',
          700: '#bb4213',
          800: '#953517',
          900: '#782e16',
        },
      },
    },
  },
  plugins: [],
}
