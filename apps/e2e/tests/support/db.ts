import { existsSync } from 'node:fs';
import path from 'node:path';
import { resetLocalDatabase } from '../../../api/test/support/database';
import { migrateFresh } from '../../../api/test/support/migrate';

const API_DOTENV = path.resolve(__dirname, '../../../api/.env');

/** Mesmo .env que a API carrega; o ambiente do processo tem prioridade. */
function loadApiEnv(): void {
  if (existsSync(API_DOTENV)) process.loadEnvFile(API_DOTENV);
}

/**
 * Schema do zero (todas as migrações) + seed. Uma vez por execução, no
 * auth.setup.ts, antes de qualquer arquivo de teste.
 */
export async function recreateDatabase(): Promise<void> {
  loadApiEnv();
  migrateFresh();
  await resetDatabase();
}

/**
 * Volta o banco a seed base + fixtures. Chamado em test.beforeAll — nunca por
 * teste individual, porque o domínio é acumulativo (estoque, caixa, fiado) e
 * cada bloco precisa partir de um estado conhecido. Ver "Testes" em
 * docs/arquitetura.md.
 *
 * Usa o mesmo `resetData` da suíte da API: esvazia as tabelas e semeia neste
 * processo, sem refazer migrações nem subir npm/prisma/ts-node a cada bloco.
 * A guarda de banco local também é a mesma.
 */
export async function resetDatabase(): Promise<void> {
  loadApiEnv();
  await resetLocalDatabase();
}
