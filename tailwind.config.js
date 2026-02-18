/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        body: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        surface: {
          0: '#08080a',
          1: '#111114',
          2: '#19191e',
          3: '#222228',
          4: '#2c2c34',
        },
        border: {
          subtle: 'rgba(255,255,255,0.06)',
          DEFAULT: 'rgba(255,255,255,0.1)',
          strong: 'rgba(255,255,255,0.18)',
        },
        accent: {
          DEFAULT: '#e8a44a',
          hover: '#f0b560',
          dim: 'rgba(232,164,74,0.15)',
        },
        text: {
          primary: '#f0f0f2',
          secondary: '#8e8e99',
          tertiary: '#7a7a88',
        },
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
      },
    },
  },
  plugins: [],
}
