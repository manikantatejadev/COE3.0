/**
 * COE3.0 — Rollup fallback setup.
 *
 * Some Windows environments apply an Application Control policy that blocks
 * native `.node` binaries. Rollup 4 ships a native parser; when it cannot be
 * loaded Vite's production build fails. This postinstall hook detects that
 * case and swaps in the official WASM build (@rollup/wasm-node), which is
 * functionally equivalent and needs no native code.
 *
 * On machines where the native binary works, this script does nothing.
 */
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rollupDir = path.join(root, 'node_modules', 'rollup');
const wasmDir = path.join(root, 'node_modules', '@rollup', 'wasm-node');
const backupDir = path.join(root, 'node_modules', '.rollup-native-backup');

if (!existsSync(rollupDir) || !existsSync(wasmDir)) process.exit(0);

let nativeWorks = false;
try {
  require('rollup');
  nativeWorks = true;
} catch {
  nativeWorks = false;
}

if (nativeWorks) process.exit(0);

try {
  rmSync(backupDir, { recursive: true, force: true });
  cpSync(rollupDir, backupDir, { recursive: true });
  rmSync(rollupDir, { recursive: true, force: true });
  cpSync(wasmDir, rollupDir, { recursive: true });

  const pkgPath = path.join(rollupDir, 'package.json');
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  pkg.name = 'rollup';
  writeFileSync(pkgPath, JSON.stringify(pkg, null, 2));

  console.log('[COE3.0] Native Rollup is blocked — switched to the WASM build for builds.');
} catch (error) {
  console.warn('[COE3.0] Could not switch to the Rollup WASM build:', error.message);
}
