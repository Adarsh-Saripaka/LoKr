/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      backgroundImage: {
        'enclave-radial': 'radial-gradient(circle at 50% 50%, #0d111a 0%, #040507 100%)',
      },
    },
  },
  plugins: [],
};