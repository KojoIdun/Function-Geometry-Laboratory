import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { catalog } from './catalog.mjs';
import { buildGeometry, geometryStats } from './geometry.mjs';

const phases = [0, .13, .26, .39, .52, .66, .8, .92];
const state = phase => ({phase, level:.5, band:.12, strength:1});
const idText = index => String(index + 1).padStart(3, '0');

function signature(mesh) {
  const hash = createHash('sha256');
  for (const array of [mesh.triangles,mesh.lines]) hash.update(Buffer.from(array.buffer,array.byteOffset,array.byteLength));
  return hash.digest('hex');
}

test('All 500 positions contain distinct constructions with 4D or 5D sources', () => {
  assert.equal(catalog.length, 500);
  assert.deepEqual(catalog.map(item=>item.id), Array.from({length:500},(_,i)=>idText(i)));
  assert.equal(new Set(catalog.map(item=>item.title)).size, 500);
  assert.equal(new Set(catalog.map(item=>item.construction)).size, 500);
  assert.deepEqual([...new Set(catalog.map(item=>item.dimension))].sort(), [4,5]);
  assert.ok(new Set(catalog.map(item=>item.representation)).size >= 5);
  for (const item of catalog) assert.ok(item.field || item.build, item.id);
});

test('Every construction produces a distinct, animated, finite mesh or set of segments', () => {
  const signatures = new Set();
  for (const item of catalog) {
    const sequence = [];
    const phaseSamples = phases.map(phase => buildGeometry(item,state(phase),16));
    let displayable = 0;
    for (const mesh of phaseSamples) {
      assert.equal(mesh.triangles.length % 12,0,item.id);
      assert.equal(mesh.lines.length % 8,0,item.id);
      const points = mesh.triangles.length || mesh.lines.length;
      if (points) displayable++;
      for (const values of [mesh.triangles,mesh.lines,mesh.normals]) assert.ok(values.every(Number.isFinite), item.id);
      assert.ok(mesh.normals.length === 0 || mesh.normals.length === mesh.triangles.length * .75, item.id);
      const stats = geometryStats(mesh);
      assert.equal([...stats.histogram].reduce((sum,a)=>sum+a,0), stats.count, item.id);
      sequence.push(signature(mesh));
    }
    assert.ok(displayable >= 4, `${item.id} visible in only ${displayable} of ${phases.length} frames`);
    assert.ok(new Set(sequence).size >= 4, `${item.id} does not animate`);
    const key = sequence.join(':');
    assert.ok(!signatures.has(key), `${item.id} duplicates another geometry sequence`);
    signatures.add(key);
  }
});

test('Phase wraps geometrically from the final endpoint to the initial endpoint', () => {
  for (const item of catalog) {
    const start = buildGeometry(item,state(0),12);
    const end = buildGeometry(item,state(1),12);
    for (const name of ['triangles','lines']) {
      assert.equal(start[name].length,end[name].length,`${item.id} ${name} endpoint lengths`);
      assert.ok(start[name].every((v,i)=>Math.abs(v-end[name][i])<.001),`${item.id} ${name} endpoint coordinates`);
    }
  }
});
