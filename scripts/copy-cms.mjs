// Copies the Decap CMS bundle (installed via npm) into public/admin/cms so /admin/ works without an external CDN.
import { cpSync, rmSync, mkdirSync, readdirSync } from 'node:fs';

const from = new URL('../node_modules/decap-cms/dist/', import.meta.url);
const to = new URL('../public/admin/cms/', import.meta.url);
rmSync(to, { recursive: true, force: true });
mkdirSync(to, { recursive: true });
for (const f of readdirSync(from)) if (f.endsWith('.js')) cpSync(new URL(f, from), new URL(f, to));
console.log('copied Decap CMS to public/admin/cms');
