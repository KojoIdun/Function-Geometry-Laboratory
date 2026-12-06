import assert from 'node:assert/strict';
import test from 'node:test';
import { catalog } from './catalog.mjs';
import { defaultSlice, projector } from './projection.mjs';
import { deformationCoefficients, getModel, measure } from './scene.mjs';
import './scene.test.mjs';

const tolerance = 2e-10;

function approximately(actual, expected, label) {
  assert(Math.abs(actual - expected) <= tolerance, `${label} (${actual} versus ${expected})`);
}

test('the catalog contains 20 families of 25 distinct source definitions', () => {
  assert.equal(catalog.length, 500);
  assert.equal(new Set(catalog.map((item) => item.definition)).size, 500);
  assert.equal(catalog.filter((item) => item.mode === 'section').length, 400);
  assert.equal(catalog.filter((item) => item.mode === 'projection').length, 100);
  const familySizes = new Map();

  for (const [index, item] of catalog.entries()) {
    assert.equal(item.id, String(index + 1).padStart(3, '0'));
    assert.equal(item.familyNumber, Math.floor(index / 25));
    assert.equal(item.variant, index % 25);
    assert(item.prompt.includes(item.definition), item.id);
    assert(item.prompt.includes(item.sourceSymmetry), item.id);
    assert(item.prompt.includes(item.spatialSymmetry), item.id);
    assert(item.prompt.includes(`${item.duration}-second seamless loop`), item.id);
    const [first, second, third] = item.keyframes;
    assert(0 <= first && first < second && second < third && third < 1, item.id);
    familySizes.set(item.family, (familySizes.get(item.family) ?? 0) + 1);
  }

  assert.equal(familySizes.size, 20);
  assert([...familySizes.values()].every((count) => count === 25));
});

test('the orthographic projection retains the rotating depth direction', () => {
  const item = catalog[0];
  const out = new Float64Array(4);
  projector(item, 0)(0, 0, 0, 1, 0, 2, out);
  assert.deepEqual([...out], [0, 0, 0, 0.5]);
  projector(item, 0)(0, 0, 0, 0, 1, 2, out);
  assert.deepEqual([...out], [0, 0, 0, 0]);
  projector(item, 0.25)(0, 0, 0, 0, 1, 2, out);
  assert.deepEqual([...out], [0, 0, 0, 0.5]);
});

test('published map variants agree with independently calculated fixtures', () => {
  const sample = [1, -0.5, 0.25, 0.6, -0.7, 1.2];
  const phase = 0.37;
  const fixtures = [
    [0, 1.2449544977619316, -0.767505252293501],
    [1, 0.90811261350328, -0.7273118393563551],
    [2, 1.0909281295287365, -0.701348590345711],
    [3, 0.6194998315342318, -0.5000000000000001],
    [4, 1.0181339288688989, -0.40305606856422116],
    [50, 1.1239929039028225, -0.6428916546946886],
  ];
  const out = new Float64Array(4);

  for (const [index, scale, depth] of fixtures) {
    const item = catalog[index];
    projector(item, phase)(...sample, out);
    const expected = [scale, -0.5 * scale, 0.25 * scale, depth];
    for (const [coordinate, value] of expected.entries()) {
      approximately(out[coordinate], value, `${item.id} coordinate ${coordinate + 1}`);
    }
  }
});

test('all 500 model loops close and their 5D deformation varies across samples', () => {
  const phase = 0.31;
  const strength = 1;
  const start = new Float64Array(4);
  const end = new Float64Array(4);
  const middle = new Float64Array(4);

  for (const item of catalog) {
    const { positions, weights, count, orbitSize, depthRadius } = getModel(item, 1536);
    const atStart = projector(item, 0);
    const atEnd = projector(item, 1);
    const atMiddle = projector(item, phase);
    const [a, b] = deformationCoefficients(item, phase, strength);
    let minimumScale = Infinity;
    let maximumScale = -Infinity;

    for (let index = 0; index < count; index += orbitSize) {
      const [x, y, z, s, t] = positions.subarray(5 * index, 5 * index + 5);
      const scale = 1 + a * weights[2 * index] + b * weights[2 * index + 1];
      minimumScale = Math.min(minimumScale, scale);
      maximumScale = Math.max(maximumScale, scale);
      atStart(x, y, z, s, t, depthRadius, start);
      atEnd(x, y, z, s, t, depthRadius, end);
      atMiddle(x * scale, y * scale, z * scale, s * scale, t * scale, depthRadius, middle);
      assert(middle.every(Number.isFinite), item.id);
      for (let coordinate = 0; coordinate < 4; coordinate += 1) {
        approximately(end[coordinate], start[coordinate], `${item.id} loop coordinate ${coordinate + 1}`);
      }
    }

    assert(maximumScale - minimumScale > tolerance, `${item.id} nonuniform deformation`);
    approximately(defaultSlice(item, 1), defaultSlice(item, 0), `${item.id} slice loop`);
    for (const endpoint of [0, 1]) {
      assert(deformationCoefficients(item, endpoint, strength).every((value) => value < tolerance), item.id);
    }
    assert.deepEqual(deformationCoefficients(item, phase, 0), [0, 0], item.id);

    const level = defaultSlice(item, phase);
    const model = getModel(item, 1536);
    const stats = measure(model, item, phase, strength, level, 0.12);
    assert(Number.isFinite(stats.center) && stats.minimum <= stats.center && stats.center <= stats.maximum, item.id);
    assert(stats.count >= 0 && stats.count <= count, item.id);
    assert.equal(stats.histogram.reduce((total, bin) => total + bin, 0), count, item.id);
  }
});
