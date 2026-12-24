import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir, readdir, unlink } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const result = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  loader: { '.mp3': 'dataurl' },
  write: false,
  format: 'esm',
  target: 'es2022',
  minify: true,
  legalComments: 'inline',
});
const bundle = result.outputFiles[0].text;
const fingerprint = createHash('sha256').update(bundle).digest('hex').slice(0, 12);
const script = 'app-' + fingerprint + '.js';
const assets = { [script]: { type: 'text/javascript; charset=utf-8', body: bundle } };
const html = await readFile('public/index.html', 'utf8');
if (!html.includes('src="/app.js"')) throw Error('Missing app entry in public/index.html');
assets['index.html'] = {
  type: 'text/html; charset=utf-8',
  body: html.replace('src="/app.js"', 'src="/' + script + '"'),
};
for (const name of await readdir('src/styles')) {
  if (name.endsWith('.css'))
    assets[name] = {
      type: 'text/css; charset=utf-8',
      body: await readFile('src/styles/' + name, 'utf8'),
    };
}
const marker = /\/\*\s*BUILD_ASSETS\s*\*\/\s*\{\s*\}/g;
const worker = await readFile('worker/index.mjs', 'utf8');
if (worker.match(marker)?.length !== 1) throw Error('Worker asset marker missing or ambiguous');
const source = worker.replace(marker, () => JSON.stringify(assets));
await mkdir('dist/server', { recursive: true });
await writeFile('dist/server/index.js', source);
console.log('Built', script, Object.keys(assets).length, 'assets');
// Local browser tests use only this directory and never contact the deployed account.
await mkdir('dist/client', { recursive: true });
for (const [name, asset] of Object.entries(assets))
  await writeFile('dist/client/' + name, asset.body);

// Only prune obsolete bundles produced by this builder.
for (const name of await readdir('dist/client')) {
  if (/^app-[a-f0-9]{12}\.js$/.test(name) && name !== script) {
    await unlink('dist/client/' + name);
  }
}
