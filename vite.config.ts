import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type PluginOption} from 'vite';

export default defineConfig(async ({ command, isPreview }) => {
  const plugins: PluginOption[] = [react(), tailwindcss()];
  if (command === 'serve' && !isPreview) {
    const { localLeaderboard } = await import('./localLeaderboard.ts');
    plugins.push(localLeaderboard());
  }
  return {
    base: '/power-shovel-game/',
    plugins,
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
