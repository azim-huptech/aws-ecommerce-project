/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          leaf: '#2E7D32',
          leafLight: '#58A618',
          sky: '#0095D9',
          mist: '#F7FAF8',
          ink: '#1F2937',
          body: '#4B5563',
          line: '#E5E7EB'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
