export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,html}'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'Cairo', 'system-ui', 'sans-serif']
      },
      colors: {
        brand: {
          green: '#16A34A',
          greenHover: '#15803D',
          greenSoft: '#DCFCE7',
          purple: '#7C3AED',
          purpleHover: '#6D28D9',
          purpleSoft: '#EDE9FE'
        }
      }
    }
  },
  plugins: []
};
