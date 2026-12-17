// Publishes the programme registry as open data (CC BY 4.0).
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PROGRAMMES } from '../src/registry.js';
import { ROOT } from './load.js';

const out = { schema: 'gaskiya-programmes/1', license: 'CC-BY-4.0', programmes: PROGRAMMES };
writeFileSync(join(ROOT, 'data/official-programmes.json'), JSON.stringify(out, null, 2) + '\n');
console.log(`Wrote ${PROGRAMMES.length} programmes to data/official-programmes.json`);
