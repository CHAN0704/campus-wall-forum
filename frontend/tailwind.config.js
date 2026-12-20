/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50:'#f5f0ff',
          100:'#ede0ff',
          200:'#d9b8ff',
          300:'#c08bff',
          400:'#A855F7',
          500:'#7B3FF2',
          600:'#6b2fd4',
          700:'#5a24b6',
          800:'#3d1a5c',
          900:'#1e0a30'
        },
        neon: {
          purple: '#7B3FF2',
          light: '#A855F7',
        },
        accent: '#f5d020',
      },
      fontFamily: { sans: ['PingFang SC', 'Microsoft YaHei', 'sans-serif'] },
      boxShadow: {
        'neon': '0 4px 16px rgba(123, 63, 242, 0.3)',
        'neon-lg': '0 8px 24px rgba(168, 85, 247, 0.5)',
      }
    }
  },
  plugins: []
}
