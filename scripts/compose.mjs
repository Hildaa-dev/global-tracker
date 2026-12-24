import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';

// Keep the deployment's existing sign-in and D1 logic. New routes run inside
// the same protected branch as the original annotation API.
export async function composeWorker(assets) {
  const worker = await readFile('worker/index.mjs', 'utf8');
  const marker = /\/\*\s*BUILD_ASSETS\s*\*\/\s*\{\s*\}/g;
  const route = /if\s*\(\s*url\.pathname\.startsWith\(\s*["']\/api\/ink\/["']\s*\)\s*\)/g;
  const before = worker.split(route)[0].split('export default').at(-1);
  if (
    worker.match(marker)?.length !== 1 ||
    worker.match(route)?.length !== 1 ||
    !(/await\s+(verifyOwner|sessionGate)\s*\(/.test(before) && /\breturn\b/.test(before))
  )
    throw Error('Pola autentikasi Worker tidak sesuai. Build dihentikan.');
  const ai = await build({
    entryPoints: ['server/endpoint.js'],
    write: false,
    bundle: true,
    format: 'iife',
    globalName: 'gtStudio',
    target: 'es2022',
    minify: true,
  });
  return (
    ai.outputFiles[0].text +
    '\n' +
    worker
      .replace(
        route,
        (match) =>
          'if(url.pathname.startsWith("/api/studio/"))return gtStudio.studioEndpoint(request,env);\n ' +
          match,
      )
      .replace(marker, () => JSON.stringify(assets))
  );
}
