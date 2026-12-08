// Vite configuration: enables the React plugin (JSX + Fast Refresh) and fixes the dev server port.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
