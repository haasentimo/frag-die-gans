// node test.mjs
import assert from 'node:assert';
import { feldBei, grenzeBei, zielRotation, bereinige, umbrechen } from './rad.js';
import { existsSync, readFileSync } from 'node:fs';
import { RAEDER, GESCHENKE, GESCHENK_RAD } from './inhalt.js';

for (let n = 2; n <= 21; n++)
  for (let i = 0; i < n; i++)
    for (const von of [0, 123.4, 359.9, 7200.5])
      for (const z of [0, 0.5, 0.999]) {
        const ziel = zielRotation(von, i, n, z);
        assert.equal(feldBei(ziel, n), i);
        assert(ziel - von >= 1800 && ziel - von < 2160);
      }
assert.equal(grenzeBei(0, 8, 90), 2);
assert.equal(grenzeBei(90, 8, 90), 0);
assert.equal(grenzeBei(91, 8, 90), 0);
assert.deepEqual(bereinige([' a ', '', '  ', 'b']), ['a', 'b']);
assert.equal(bereinige(Array(30).fill('x')).length, 20);
assert.deepEqual(umbrechen('Tag in der Therme', 14, 3), ['Tag in der', 'Therme']);
assert.deepEqual(umbrechen('eins zwei drei', 5, 2), ['eins', 'zwei…']);
for (const r of [...RAEDER, GESCHENK_RAD]) assert(r.felder.length >= 2 && r.felder.length <= 20, r.name);
for (const g of GESCHENKE) assert(existsSync(g.bild) && readFileSync('sw.js', 'utf8').includes(g.bild), g.bild);
console.log('ok');
