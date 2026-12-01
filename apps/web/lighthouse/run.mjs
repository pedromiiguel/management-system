// Roda o Lighthouse localmente em todas as telas de apps/web/lighthouserc.json.
// Chamado pelo hook de pre-push (.githooks/pre-push) e por `npm run lighthouse`.
//
// Precisa da API rodando em localhost:3000 (`npm run dev:api`), porque as telas
// logadas entram pelo proxy /api do `vite preview`. O login usa o admin do seed
// (admin / admin123); para outro usuário, defina LHCI_LOGIN e LHCI_PASSWORD.
// O Lighthouse só faz login e leituras: não altera o banco.
import { spawnSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const webDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const API_URL = 'http://localhost:3000/api/auth/me';

const run = (command, args) =>
  spawnSync(command, args, { cwd: webDir, stdio: 'inherit', shell: process.platform === 'win32' })
    .status ?? 1;

function fail(message) {
  console.error(`\n✖ Lighthouse: ${message}`);
  console.error('  Para pular uma vez: SKIP_LIGHTHOUSE=1 git push (ou git push --no-verify).\n');
  process.exit(1);
}

// Chrome do sistema: CHROME_PATH tem prioridade; senão, os caminhos de costume.
function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const {
    LOCALAPPDATA = '',
    PROGRAMFILES = '',
    'PROGRAMFILES(X86)': PROGRAMFILES_X86 = '',
  } = process.env;
  const candidates = {
    win32: [PROGRAMFILES, PROGRAMFILES_X86, LOCALAPPDATA].map((base) =>
      join(base, 'Google', 'Chrome', 'Application', 'chrome.exe'),
    ),
    darwin: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'],
    linux: ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'],
  }[process.platform];
  return candidates?.find((path) => path && existsSync(path));
}

const apiStatus = await fetch(API_URL)
  .then((res) => res.status)
  .catch(() => null);
if (apiStatus !== 401) {
  fail(`a API não respondeu em ${API_URL}. Suba com \`npm run dev:api\` e tente de novo.`);
}

const chrome = findChrome();
if (!chrome) fail('não achei o Chrome. Defina CHROME_PATH com o caminho do executável.');

console.log('\n▶ Lighthouse: build de produção do web');
if (run('npm', ['run', 'build']) !== 0) fail('o build do web falhou.');

rmSync(join(webDir, 'lighthouse-report'), { recursive: true, force: true });
rmSync(join(webDir, '.lighthouseci'), { recursive: true, force: true });

console.log('\n▶ Lighthouse: medindo as telas (páginas e limites em lighthouserc.json)');
const status = run('npx', [
  '--yes',
  '@lhci/cli@0.14.0',
  'autorun',
  `--collect.chromePath=${chrome}`,
]);

if (existsSync(join(webDir, 'lighthouse-report', 'manifest.json'))) {
  console.log('');
  run('node', ['lighthouse/summary.mjs', 'lighthouse-report']);
  console.log('\nRelatórios HTML em apps/web/lighthouse-report/');
}

if (status !== 0) fail('alguma tela ficou abaixo do limite (veja acima).');
console.log('\n✔ Lighthouse ok\n');
