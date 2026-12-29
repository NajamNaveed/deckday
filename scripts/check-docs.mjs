import { readFileSync, readdirSync, existsSync } from 'node:fs';
const docs = readdirSync('docs').filter(f => f.endsWith('.md'));
const files = ['AGENTS.md', 'README.md', ...docs.map(f => `docs/${f}`)];
const known = new Set([...readFileSync('docs/01-product.md', 'utf8').matchAll(/^\| (F\d+) \|/gm)].map(m => m[1]));
const errors = [];
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  for (const [id] of text.matchAll(/\bF\d+\b/g)) if (!known.has(id)) errors.push(`${file}: unknown feature ${id}`);
  for (const [, path] of text.matchAll(/`((?:docs|scripts)\/[\w./-]+\.(?:md|mjs))`/g)) if (!existsSync(path)) errors.push(`${file}: missing ${path}`);
}
const index = readFileSync('docs/00-index.md', 'utf8');
for (const f of docs) if (f !== '00-index.md' && !index.includes(f)) errors.push(`index is missing ${f}`);
const roadmap = readFileSync('docs/08-roadmap.md', 'utf8');
for (const id of known) if (!new RegExp(`\\b${id}\\b`).test(roadmap)) errors.push(`${id} has no phase`);
console.log(errors.length ? errors.join('\n') : 'Docs check passed');
process.exit(errors.length ? 1 : 0);
