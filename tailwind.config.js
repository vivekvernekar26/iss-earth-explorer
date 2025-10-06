/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'nasa-blue': '#0B3D91',
        'nasa-red': '#FC3D21',
        'space-dark': '#0a0e27',
        'space-darker': '#050814',
      },
      fontFamily: {
        'nasa': ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
