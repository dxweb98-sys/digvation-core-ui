import { configDefaults, defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import parkedAreas from './parked-areas.json' with { type: 'json' };

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Vendor code in two chunks of its own, cached apart from the app's.
        manualChunks: (id) => {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('/@digvation/ui/')) return 'digvation-ui';
          if (/\/node_modules\/(react|react-dom|scheduler|react-router|@tanstack\/react-query|@tanstack\/query-core)\//.test(id)) return 'react-vendor';
          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup-tests.ts',
    css: true,
    // Parked areas (src/features/PARKED.md) are not tested until their backend unit returns.
    exclude: [...configDefaults.exclude, ...parkedAreas.map((area) => `src/features/${area.folder}/**`)],
  },
});
