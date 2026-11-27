// Copies the brdocs source into js/brdocs so the page can import it without a build step.
// usage: npm run sync -- ../brdocs
import { copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const from = resolve(process.argv[2] ?? '../brdocs', 'src');
const to = resolve('js/brdocs');
mkdirSync(to, { recursive: true });
for (const f of readdirSync(from).filter((n) => n.endsWith('.js'))) {
  copyFileSync(join(from, f), join(to, f));
  console.log('copied', f);
}
