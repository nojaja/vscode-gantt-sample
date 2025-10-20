/**
 * E2E テストランナー
 *
 * 簡易版: @vscode/test-cli と @vscode/test-electron を利用するエントリ
 */
import { runTests } from '@vscode/test-electron';
import path from 'path';

async function main() {
  const cwd = process.cwd();
  const extensionDevelopmentPath = path.resolve(cwd);
  // Point to the compiled JS spec file that mocha will run inside the extension host
  const extensionTestsPath = path.resolve(cwd, 'test', 'e2e', 'runner.cjs');

  try {
    await runTests({ extensionDevelopmentPath, extensionTestsPath });
  } catch (err) {
    console.error('E2E テストでエラー', err);
    process.exit(1);
  }
}

// ESM で直接実行された場合に main を呼ぶ
if (process.argv[1] && process.argv[1].endsWith('runTest.ts')) {
  main();
}
