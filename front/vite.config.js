/**
 * Configuration Vite
 * 
 * Vite : outil de build léger et rapide pour React.
 * Le plugin React permet d'utiliser la syntaxe JSX.
 */

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
