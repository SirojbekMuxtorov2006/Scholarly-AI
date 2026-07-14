import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: '#f8f9ff',
        primary: '#001e40',
        secondary: '#006876',
        'surface-container': '#e5eeff',
        'surface-container-low': '#eff4ff',
        'surface-container-high': '#dce9ff',
        'surface-container-highest': '#d3e4fe',
        'surface-container-lowest': '#ffffff',
        'on-background': '#0b1c30',
        'on-surface-variant': '#43474f',
        'outline-variant': '#c3c6d1',
        error: '#ba1a1a',
        'secondary-container': '#69e8fe',
        'on-secondary-container': '#006774',
        'primary-container': '#003366',
        'on-primary-container': '#799dd6',
        'error-container': '#ffdad6',
        'on-error-container': '#93000a',
        outline: '#737780',
        background: '#f8f9ff',
      },
      borderRadius: {
        DEFAULT: '0.125rem',
        lg: '0.25rem',
        xl: '0.5rem',
        full: '0.75rem',
      },
      spacing: {
        'margin-mobile': '16px',
        gutter: '24px',
        base: '8px',
        'margin-desktop': '40px',
        'container-max': '1280px',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
};
export default config;
