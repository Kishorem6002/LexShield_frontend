/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    screens: {
      xs:   '320px',
      sm:   '375px',
      mp:   '480px',
      md:   '640px',
      lg:   '768px',
      xl:   '1024px',
      '2xl':'1280px',
      '3xl':'1536px',
    },
    extend: {
      colors: {
        primary:     '#7353F6',
        lavender:    '#A88BFF',
        palePurple:  '#EBE4FF',
        skyBlue:     '#5CC9F5',
        graphite:    '#2C2C2C',
        neutralDark: '#231F20',
        lightGray:   '#EBEBEB',
      },
      fontFamily: {
        heading: ['Bebas Neue', 'sans-serif'],
        body:    ['Montserrat', 'sans-serif'],
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #7353F6, #00C0FF)',
      },
      fontSize: {
        'fluid-xs':  'clamp(0.65rem, 1.5vw, 0.75rem)',
        'fluid-sm':  'clamp(0.75rem, 2vw,  0.875rem)',
        'fluid-base':'clamp(0.875rem,2.5vw, 1rem)',
        'fluid-lg':  'clamp(1rem,    3vw,  1.125rem)',
        'fluid-xl':  'clamp(1.125rem,3.5vw,1.25rem)',
        'fluid-2xl': 'clamp(1.25rem, 4vw,  1.5rem)',
        'fluid-3xl': 'clamp(1.5rem,  5vw,  1.875rem)',
        'fluid-4xl': 'clamp(1.75rem, 6vw,  2.25rem)',
        'fluid-5xl': 'clamp(2rem,    7vw,  3rem)',
      },
      spacing: {
        'safe': 'env(safe-area-inset-bottom)',
      },
      maxWidth: {
        'feed':    '680px',
        'content': '900px',
        'wide':    '1200px',
      },
      minHeight: {
        'touch': '44px',
      },
      minWidth: {
        'touch': '44px',
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};
