import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      exclude: [
        'node_modules/',
        'src/main.ts',
        'src/app/app.ts',
        '**/*.spec.ts',
        '**/*.test.ts',
        '**/node_modules/**'
      ],
      reportsDirectory: './coverage'
    }
  }
});
