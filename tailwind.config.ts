import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
    './store/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-jakarta)', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['var(--font-fraunces)', 'Georgia', 'Cambria', 'serif'],
      },
      colors: {
        brand: {
          DEFAULT: '#0D5249',
          hover: '#093E37',
          deep: '#07302B',
        },
        mint: {
          DEFAULT: '#D5EFEA',
          track: '#EDF5F3',
          fill: '#7AC7B8',
        },
        canvas: '#F6F9F8',
        surface: '#FFFFFF',
        line: '#E3ECEA',
        ink: {
          DEFAULT: '#112220',
          muted: '#566B67',
        },
        amberwarm: {
          DEFAULT: '#E0A83B',
          soft: '#FEF6E4',
          text: '#9E6E10',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(17, 34, 32, 0.04)',
        'card-hover': '0 10px 28px -10px rgba(13, 82, 73, 0.14), 0 2px 6px rgba(17, 34, 32, 0.04)',
      },
    },
  },
  plugins: [],
};

export default config;
