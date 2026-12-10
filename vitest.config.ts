import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    // Source imports use './x.js' specifiers that resolve to './x.ts'.
    extensionAlias: { '.js': ['.ts', '.js'] },
  } as any,
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
  },
});