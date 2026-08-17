export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#1E3A8A', light: '#3B82F6', dark: '#152a63' },
        risk: {
          low: '#16A34A',
          moderate: '#CA8A04',
          suspicious: '#EA580C',
          high: '#DC2626',
          critical: '#7F1D1D',
        },
      },
    },
  },
  plugins: [],
};