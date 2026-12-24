import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

const repoRoot = path.resolve(__dirname, '../..');
const WEB_PORT = 5173;
const API_PORT = 3000;

// E2E_BUILD=1 testa o build de produção (`npm run build` antes) em vez dos servidores de
// dev: sem dois watchers e sem compilar a web a cada página. É o que o CI usa.
const useBuild = process.env.E2E_BUILD === '1';
const API_COMMAND = useBuild ? 'npm run start --workspace apps/api' : 'npm run dev:api';
const WEB_COMMAND = useBuild
  ? `npm run preview --workspace apps/web -- --port ${WEB_PORT} --strictPort`
  : 'npm run dev:web';

export const AUTH_FILE = path.join(__dirname, '.auth/operador.json');

// Suíte E2E — Playwright, apenas Chromium. Roda sob demanda e no CI
// (.github/workflows/e2e.yml). Ver docs/adr/0001-e2e-antes-da-refatoracao-do-front.md.
export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['html', { open: 'never' }], ['list']],
  timeout: 30_000,
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    // No CI o trace já traz a sequência de telas; gravar vídeo de todo teste só gasta CPU.
    video: process.env.CI ? 'off' : 'retain-on-failure',
  },
  projects: [
    {
      name: 'setup',
      testMatch: /setup\/.*\.setup\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: AUTH_FILE },
      testMatch: /tests\/.*\.spec\.ts/,
      dependencies: ['setup'],
    },
  ],
  // Por padrão, servidores de dev (Vite + Nest em watch) — reaproveitados quando já
  // estiverem no ar, para não pagar boot a cada rodada durante a refatoração.
  webServer: [
    {
      command: API_COMMAND,
      cwd: repoRoot,
      port: API_PORT,
      reuseExistingServer: true,
      timeout: 60_000,
    },
    {
      command: WEB_COMMAND,
      cwd: repoRoot,
      port: WEB_PORT,
      reuseExistingServer: true,
      timeout: 60_000,
    },
  ],
});
