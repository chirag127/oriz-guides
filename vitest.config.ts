import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    exclude: ['node_modules/**', 'hubs/**', 'site/.next/**', 'site/out/**'],
    environment: 'node',
  },
});
