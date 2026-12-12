import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },

      keyframes: {
        "fade-in" : {
          '0%': { opacity: '0%' },
          '100%': { opacity: '100%' },
        },
        "fade-out" : {
          '0%': { opacity: '100%' },
          '100%': { opacity: '0%' },
        }
      },
      animation: {
        openmodal: 'fade-in 0.2s ease-in',
        closemodal: ' fade-out 0.2s ease-out',

      } ,
      
      colors: {
        primary: {"50":"#fbf4f5","100":"#f6e7ea","200":"#ecccd3","300":"#dca4af","400":"#c47483","500":"#a8324a","600":"#8c2a38","700":"#6e1e2a","800":"#5b1823","900":"#3f1119","950":"#281519"},
        secondary: {"50":"#f8f4ee","100":"#eee5d3","200":"#dfcba9","300":"#cda877","400":"#bd8c52","500":"#b17a45","600":"#965e38","700":"#784830","800":"#653c2e","900":"#653c2e","950":"#321b16"},
      },
      boxShadow: {
        card: '0 1px 2px rgba(40, 21, 25, 0.04), 0 1px 3px rgba(40, 21, 25, 0.06)',
        raised: '0 4px 12px -2px rgba(40, 21, 25, 0.10), 0 2px 4px -2px rgba(40, 21, 25, 0.06)',
        overlay: '0 20px 40px -12px rgba(40, 21, 25, 0.28)',
      },
      fontFamily :{
        'body': [
          'Inter', 
          'ui-sans-serif', 
          'system-ui', 
          '-apple-system', 
          'system-ui', 
          'Segoe UI', 
          'Roboto', 
          'Helvetica Neue', 
          'Arial', 
          'Noto Sans', 
          'sans-serif', 
          'Apple Color Emoji', 
          'Segoe UI Emoji', 
          'Segoe UI Symbol', 
          'Noto Color Emoji'
        ],
        'sans': [
          'Inter', 
          'ui-sans-serif', 
          'system-ui', 
          '-apple-system', 
          'system-ui', 
          'Segoe UI', 
          'Roboto', 
          'Helvetica Neue', 
          'Arial', 
          'Noto Sans', 
          'sans-serif', 
          'Apple Color Emoji', 
          'Segoe UI Emoji', 
          'Segoe UI Symbol', 
          'Noto Color Emoji'
        ]
      }
    },
  },
  plugins: [],
}
export default config
