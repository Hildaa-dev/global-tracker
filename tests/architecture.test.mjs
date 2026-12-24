import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { build } from 'esbuild';

// Inspect the same imports that the production bundler resolves, including aliases.
const { metafile } = await build({
  entryPoints: ['src/main.js'],
  write: false,
  bundle: true,
  format: 'esm',
  loader: { '.mp3': 'dataurl', '.webm': 'dataurl', '.mp4': 'dataurl' },
  metafile: true,
});
const graph = metafile.inputs;

test('All source modules are connected to the application and follow MVC imports', () => {
  const allowed = {
    models: ['models', 'data'],
    views: ['views', 'models'],
    controllers: ['controllers', 'views', 'models', 'public'],
  };
  for (const relative of readdirSync('src', { recursive: true })) {
    if (!relative.endsWith('.js') || relative === 'main.js') continue;
    const file = 'src/' + relative.replaceAll('\\', '/');
    const layer = file.split('/')[1];
    assert.ok(graph[file], 'Unreachable module ' + file);
    for (const { path } of graph[file].imports) {
      const dependency = path.replace(/^src\//, '').split('/')[0];
      assert.ok(allowed[layer]?.includes(dependency), file + ' must not import ' + path);
    }
  }
});

test('Module dependencies have no cycles', () => {
  const completed = new Set();
  function visit(file, stack) {
    if (completed.has(file)) return;
    assert.ok(!stack.includes(file), [...stack, file].join(' -> '));
    for (const entry of graph[file].imports) {
      if (!entry.external) visit(entry.path, [...stack, file]);
    }
    completed.add(file);
  }
  visit('src/main.js', []);
});

test('DOM bindings, templates and persistence stay in their layers', () => {
  const forbidden = {
    models: /\b(?:document|window)\s*\.|\.addEventListener\s*\(/,
    views: /\.addEventListener\s*\(|\b(?:localStorage|sessionStorage)\b|\bfetch\s*\(/,
    controllers:
      /<(?:button|input|section|div|p|form|label|table)\b|\b(?:localStorage|sessionStorage)\b|\bfetch\s*\(/,
  };
  for (const file of Object.keys(graph)) {
    if (!file.endsWith('.js') || file === 'src/main.js') continue;
    assert.doesNotMatch(readFileSync(file, 'utf8'), forbidden[file.split('/')[1]], file);
  }
});
