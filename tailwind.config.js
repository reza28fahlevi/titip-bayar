/**
 * Konfigurasi Tailwind — mengikuti "TitipBayar Material Design System"
 * (rancangan-tampilan/titipbayar_design_system.md).
 *
 * Warna didefinisikan sebagai CSS variable (lihat src/index.css) sehingga
 * satu kelas (mis. `bg-primary`) otomatis berganti nilai saat mode gelap aktif.
 */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

const colorNames = [
  'primary', 'on-primary', 'primary-container', 'on-primary-container',
  'secondary', 'on-secondary', 'secondary-container', 'on-secondary-container',
  'tertiary', 'on-tertiary', 'tertiary-container', 'on-tertiary-container',
  'error', 'on-error', 'error-container', 'on-error-container',
  'success', 'on-success', 'success-container', 'on-success-container',
  'warning', 'on-warning', 'warning-container', 'on-warning-container',
  'background', 'on-background',
  'surface', 'surface-dim', 'surface-bright',
  'surface-container-lowest', 'surface-container-low', 'surface-container',
  'surface-container-high', 'surface-container-highest',
  'on-surface', 'surface-variant', 'on-surface-variant',
  'outline', 'outline-variant',
  'inverse-surface', 'inverse-on-surface', 'inverse-primary',
];

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: Object.fromEntries(colorNames.map((n) => [n, token(n)])),
      borderRadius: {
        sm: '6px',
        DEFAULT: '8px',
        md: '14px',
        lg: '20px',
        xl: '28px',
        full: '9999px',
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '16px',
        'gutter-lg': '24px',
        'gutter-xl': '32px',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        headline: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        title: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        body: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        label: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"Red Hat Mono"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        'display-lg': ['38px', { lineHeight: '46px', letterSpacing: '-1px', fontWeight: '800' }],
        'display-lg-mobile': ['30px', { lineHeight: '38px', letterSpacing: '-0.75px', fontWeight: '800' }],
        'headline-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.5px', fontWeight: '800' }],
        'headline-md': ['22px', { lineHeight: '28px', letterSpacing: '-0.4px', fontWeight: '700' }],
        'title-lg': ['18px', { lineHeight: '24px', letterSpacing: '-0.2px', fontWeight: '700' }],
        'title-md': ['16px', { lineHeight: '22px', fontWeight: '600' }],
        'body-lg': ['16px', { lineHeight: '24px', fontWeight: '400' }],
        'body-md': ['14px', { lineHeight: '20px', fontWeight: '400' }],
        'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0.1px', fontWeight: '600' }],
        'label-md': ['12px', { lineHeight: '16px', letterSpacing: '0.2px', fontWeight: '600' }],
        'label-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.3px', fontWeight: '500' }],
        'mono-md': ['13px', { lineHeight: '18px', fontWeight: '500' }],
      },
      boxShadow: {
        soft: '0 1px 2px rgb(15 23 42 / 0.04), 0 8px 24px -12px rgb(15 23 42 / 0.10)',
        lift: '0 2px 4px rgb(15 23 42 / 0.04), 0 16px 32px -12px rgb(15 23 42 / 0.18)',
        float: '0 8px 32px -8px rgb(15 23 42 / 0.20)',
        brand: '0 8px 20px -6px rgb(var(--glow) / 0.55)',
        'brand-lg': '0 20px 40px -12px rgb(var(--glow) / 0.55)',
      },
      transitionDuration: {
        'state-change': '120ms',
        'surface-enter': '250ms',
        'surface-exit': '150ms',
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
        'surface-exit': 'cubic-bezier(0.3, 0, 1, 1)',
      },
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'sheet-up': { from: { transform: 'translateY(100%)' }, to: { transform: 'translateY(0)' } },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.96)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'toast-in': {
          from: { opacity: '0', transform: 'translateY(-8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'check-pop': {
          '0%': { transform: 'scale(0.4)', opacity: '0' },
          '60%': { transform: 'scale(1.12)', opacity: '1' },
          '100%': { transform: 'scale(1)' },
        },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        'page-in': {
          from: { opacity: '0', transform: 'translateY(14px) scale(0.995)', filter: 'blur(4px)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)', filter: 'blur(0)' },
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(0.6)' },
          '70%': { opacity: '1', transform: 'scale(1.08)' },
          '100%': { transform: 'scale(1)' },
        },
        'slide-in-right': {
          from: { opacity: '0', transform: 'translateX(28px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        'slide-in-left': {
          from: { opacity: '0', transform: 'translateX(-28px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        wave: {
          '0%, 60%, 100%': { transform: 'rotate(0deg)' },
          '10%, 30%': { transform: 'rotate(16deg)' },
          '20%': { transform: 'rotate(-8deg)' },
          '40%': { transform: 'rotate(-4deg)' },
          '50%': { transform: 'rotate(10deg)' },
        },
        blob: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '33%': { transform: 'translate(24px, -18px) scale(1.1)' },
          '66%': { transform: 'translate(-16px, 12px) scale(0.95)' },
        },
        ripple: {
          from: { transform: 'scale(0)', opacity: '0.35' },
          to: { transform: 'scale(1)', opacity: '0' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%, 60%': { transform: 'translateX(-6px)' },
          '40%, 80%': { transform: 'translateX(6px)' },
        },
        'spin-in': {
          from: { opacity: '0', transform: 'rotate(-120deg) scale(0.5)' },
          to: { opacity: '1', transform: 'rotate(0) scale(1)' },
        },
        'bounce-soft': {
          '0%, 100%': { transform: 'translateY(0)' },
          '40%': { transform: 'translateY(-5px)' },
          '70%': { transform: 'translateY(1px)' },
        },
        'ping-soft': {
          '0%': { transform: 'scale(1)', opacity: '0.7' },
          '80%, 100%': { transform: 'scale(2.4)', opacity: '0' },
        },
      },
      animation: {
        'fade-in': 'fade-in 250ms cubic-bezier(0.2, 0, 0, 1)',
        'slide-up': 'slide-up 300ms cubic-bezier(0.2, 0, 0, 1) backwards',
        'sheet-up': 'sheet-up 250ms cubic-bezier(0.2, 0, 0, 1)',
        'scale-in': 'scale-in 200ms cubic-bezier(0.2, 0, 0, 1)',
        'toast-in': 'toast-in 250ms cubic-bezier(0.2, 0, 0, 1)',
        'check-pop': 'check-pop 450ms cubic-bezier(0.2, 0, 0, 1)',
        float: 'float 6s ease-in-out infinite',
        'page-in': 'page-in 420ms cubic-bezier(0.2, 0, 0, 1) backwards',
        'pop-in': 'pop-in 380ms cubic-bezier(0.34, 1.56, 0.64, 1) backwards',
        'slide-in-right': 'slide-in-right 380ms cubic-bezier(0.2, 0, 0, 1) backwards',
        'slide-in-left': 'slide-in-left 380ms cubic-bezier(0.2, 0, 0, 1) backwards',
        wave: 'wave 2.4s ease-in-out 0.4s 2 both',
        blob: 'blob 12s ease-in-out infinite',
        ripple: 'ripple 600ms ease-out forwards',
        shake: 'shake 360ms ease-in-out',
        'spin-in': 'spin-in 420ms cubic-bezier(0.34, 1.56, 0.64, 1)',
        'bounce-soft': 'bounce-soft 500ms ease-out',
        'ping-soft': 'ping-soft 1.6s cubic-bezier(0, 0, 0.2, 1) infinite',
      },
    },
  },
  plugins: [],
};
