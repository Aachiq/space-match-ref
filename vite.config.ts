// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import basicSsl from '@vitejs/plugin-basic-ssl';

export default defineConfig({
  plugins: [react()],

  optimizeDeps: { exclude: ['lucide-react'] },

  server: {
    host: '0.0.0.0',
    headers: {
      'Permissions-Policy':
        'xr-spatial-tracking=(self "https://staging.marahb.ae")', // ✅ fixed
    },
  },

  preview: {
    headers: {
      'Permissions-Policy':
        'xr-spatial-tracking=(self "https://staging.marahb.ae")', // ✅ same here
    },
  },
});