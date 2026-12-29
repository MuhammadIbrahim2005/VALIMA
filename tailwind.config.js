/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"EB Garamond"', 'serif'],
        script: ['"Alex Brush"', 'cursive'],
      },
      animation: {
        breathe: 'breathe 5s ease-in-out infinite alternate',
        fall: 'fall linear forwards',
      },
      keyframes: {
        breathe: {
          to: { transform: 'scale(1.04)' },
        },
        fall: {
          to: { transform: 'translate(70px, 110vh) rotate(480deg)' },
        },
      },
    },
  },
  plugins: [],
}
