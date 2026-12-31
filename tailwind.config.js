/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Warning-panel yellow, as on the front of UK trains.
        signal: '#ffd500',
        ink: '#14130f',
        soft: '#55534b',
        rule: '#d8d6cd',
        wash: '#f3f2ec',
        late: '#8a4b00',
        stop: '#b3261e',
        go: '#0b6339',
      },
      fontFamily: {
        sans: ['Archivo', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
