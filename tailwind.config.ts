import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        hospital: {
          primary: '#1C5C52',       // Primary Brand
          cta: '#2F8F83',           // Primary CTA
          ctaHover: '#16665D',      // CTA Hover
          dark: '#17212F',          // Dark Heading & Luxury Navy
          body: '#475569',          // Body Text
          muted: '#64748B',         // Muted Text
          page: '#F8FAFC',          // Page Background
          surface: '#FFFFFF',       // Clean White Surface
          softBlue: '#EAF4F6',      // Soft Medical Blue
          softTeal: '#E7F4F2',      // Soft Medical Teal
          border: '#D8E3E7',        // Subtle Borders
          gold: '#D4A017',          // Premium Gold Accent (NABH / Trust)
          topBar: '#14534B',        // Top Bar
        },
        brand: {
          gold: '#fab758',
          goldDark: '#e59e38',
          coral: '#f78b77',
          red: '#e2626b',
          blue: '#54a8c7',
          indigo: '#747ed1',
          deepIndigo: '#605dba',
          mint: '#7cb798',
          darkNavy: '#0f172a',
          navyCard: '#1e293b',
          lightBg: '#f8fafc',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', 'serif'],
        mayo: [
          '"Mayo Clinic Sans"',
          'mayo-sans',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
        mayoSerif: ['"Mayo Clinic Serif Display"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}
export default config
