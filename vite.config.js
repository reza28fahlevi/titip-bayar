import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' agar hasil build bisa dibuka dari subfolder (GitHub Pages / Netlify)
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    rollupOptions: {
      output: {
        // Pisahkan library besar ke chunk sendiri agar cache browser lebih efisien
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          charts: ['chart.js', 'react-chartjs-2'],
          qrcode: ['qrcode.react'],
        },
      },
    },
  },
});
