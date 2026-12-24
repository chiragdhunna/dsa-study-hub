import { readFileSync, writeFileSync } from 'node:fs';

// Keep the browser worker self-hosted, with no Wasm or eval CSP exceptions.
const license = readFileSync('licenses/sql.js-MIT.txt', 'utf8');
const engine = readFileSync('node_modules/sql.js/dist/sql-asm.js', 'utf8');
writeFileSync('public/interview/sql-asm.js', '/*!\n' + license + '\n*/\n' + engine);
