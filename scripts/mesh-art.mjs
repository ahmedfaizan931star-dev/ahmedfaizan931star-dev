import {writeFileSync} from 'node:fs';
import {mesh} from '../mesh.js';
const p=mesh(640,620).map(f=>`<path fill="${f.color}" stroke="${f.color}" d="M${f.xy.map(n=>n.toFixed(1)).join(' ')}Z"/>`).join('');
writeFileSync(new URL('../public/assets/mesh.svg',import.meta.url),`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="620" viewBox="0 0 640 620"><g stroke-width=".55" stroke-linejoin="round">${p}</g></svg>`);
