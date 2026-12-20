import { defineConfig } from '@vscode/test-cli';

// Set VSCODE_PATH to test against an installed VS Code instead of downloading one.
const { VSCODE_PATH } = process.env;

export default defineConfig({
  files: 'test/**/*.test.js',
  mocha: { timeout: 30_000 },
  ...(VSCODE_PATH && { useInstallation: { fromPath: VSCODE_PATH } }),
});
