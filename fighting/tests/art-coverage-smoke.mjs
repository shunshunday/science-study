import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const fighters = read('../src/catalog/fighters.js');
const sprite = read('../src/render/fighter-sprite.js');
const renderer = read('../src/render/renderer.js');
const physics = read('../src/core/physics.js');
const stages = read('../src/catalog/stages.js');
const css = read('../styles.css');

const seed = fighters.match(/const seed = \[([\s\S]*?)\n\];\nconst moveSets/);
assert.ok(seed, 'fighter seed catalog must exist');
const ids = [...seed[1].matchAll(/^\s*\[\s*\n\s*"([a-z0-9-]+)",/gm)].map((m) => m[1]);
assert.equal(ids.length, 78, 'expected the 78-entry fighter catalog');
assert.equal(new Set(ids).size, ids.length, 'fighter IDs must be unique');

function functionBody(source, name, nextName) {
  const start = source.indexOf('function ' + name + '(');
  assert.notEqual(start, -1, 'missing function ' + name);
  const end = source.indexOf('\nfunction ' + nextName + '(', start + 10);
  assert.notEqual(end, -1, 'missing function boundary after ' + name);
  return source.slice(start, end);
}
const bodyIdentity = functionBody(sprite, 'drawBodyIdentity', 'drawGear');
const faceIdentity = functionBody(sprite, 'drawFaceIdentity', 'drawSignatureDetails');
const hasIdentity = (source, id) => source.includes("'" + id + "'") || source.includes('"' + id + '"');
for (const id of ids) {
  assert.ok(hasIdentity(bodyIdentity, id), 'missing body identity drawing: ' + id);
  assert.ok(hasIdentity(faceIdentity, id), 'missing face identity drawing: ' + id);
}

const stageNames = stages.match(/const names=\[([\s\S]*?)\n\];/);
assert.ok(stageNames, 'stage name catalog must exist');
const names = [...stageNames[1].matchAll(/^\s*"([^"]+)",?$/gm)].map((m) => m[1]);
assert.equal(names.length, 78, 'expected 78 stage entries');
assert.equal(new Set(names).size, names.length, 'stage names must be unique');

const layouts = stages.match(/const layouts=\[([\s\S]*?)\n\];\nconst specialLayouts/);
assert.ok(layouts, 'platform layout catalog must exist');
const layoutCount = [...layouts[1].matchAll(/^\s*\[\{x:/gm)].length;
assert.equal(layoutCount, 24, 'expected 24 reusable platform formations');
for (const match of stages.matchAll(/layouts\[(\d+)\]/g)) {
  assert.ok(Number(match[1]) < layoutCount, 'stage references invalid layout index ' + match[1]);
}

const signatureShots = [
  'kamehameha', 'galick-gun', 'big-bang-attack', 'final-flash',
  'spirit-bomb', 'gaster-blaster', 'bone-rush', 'dark-curse'
];
for (const kind of signatureShots) {
  assert.ok(physics.includes("'" + kind + "'"), 'physics missing signature projectile ' + kind);
  assert.ok(renderer.includes("p.kind==='" + kind + "'"), 'renderer missing signature projectile ' + kind);
}

for (const theme of ['nature', 'castle', 'city', 'space', 'forge', 'water', 'dream']) {
  assert.ok(renderer.includes("kind==='" + theme + "'"), 'platform material theme missing: ' + theme);
}
const braces = (css.match(/{/g) || []).length - (css.match(/}/g) || []).length;
assert.equal(braces, 0, 'stylesheet braces must balance');

console.log('Art coverage passed: 78 fighters have body+face rules; 78 stages; 24 layouts; signature projectiles and themed platforms are wired.');
