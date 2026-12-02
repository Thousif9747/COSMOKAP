import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In production the browser calls the public /api/* rewrite, which Vercel routes
// to the backend service. For `vercel dev`, use the bound internal backend URL
// when available; plain `npm run dev` falls back to the local Express port.
const backend = process.env.BACKEND_URL || 'http://localhost:4000';

export default defineConfig({
  plugins: [react()],
  server: { host: true, port: 5173, proxy: { '/api': backend } },
  preview: { host: true, port: 5173 },
});
