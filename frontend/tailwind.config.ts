import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './context/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef4ff',
          100: '#dce8ff',
          200: '#bfd4ff',
          300: '#93b6ff',
          400: '#5e8eff',
          500: '#356df8',
          600: '#155eef',
          700: '#134bc7',
          800: '#133a99',
          900: '#102f68',
          950: '#0a1f47',
        },
        brandblue: {
          50: '#eef4ff',
          100: '#dce8ff',
          200: '#bfd4ff',
          300: '#93b6ff',
          400: '#5e8eff',
          500: '#356df8',
          600: '#155eef',
          700: '#114ec9',
          800: '#102f68',
          900: '#0b224d',
        },
        accent: {
          DEFAULT: 'var(--color-accent, #155eef)',
          hover: 'var(--color-accent-hover, #114ec9)',
          light: 'var(--color-accent-light, #eef4ff)',
        },
        brand: {
          primary: 'var(--color-primary, #102f68)',
          secondary: 'var(--color-secondary, #155eef)',
        },
      },
      fontFamily: {
        sans: ['Roboto', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
