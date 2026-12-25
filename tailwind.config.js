/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void: {
          950: '#06080F',
          900: '#0B1020',
          850: '#10172B',
        },
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Noto Sans SC"',
          '"Microsoft YaHei"',
          'system-ui',
          'sans-serif',
        ],
        mono: [
          'ui-monospace',
          'SFMono-Regular',
          '"SF Mono"',
          'Menlo',
          'Monaco',
          'Consolas',
          '"Liberation Mono"',
          'monospace',
        ],
      },
      boxShadow: {
        glass:
          'inset 0 1px 0 rgba(255, 255, 255, 0.11), 0 20px 50px -24px rgba(0, 0, 0, 0.78)',
        'glass-sm':
          'inset 0 1px 0 rgba(255, 255, 255, 0.09), 0 10px 28px -16px rgba(0, 0, 0, 0.65)',
      },
    },
  },
  plugins: [],
};
