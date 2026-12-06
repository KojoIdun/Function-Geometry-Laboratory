import assert from 'node:assert/strict';
import test from 'node:test';
import { catalog } from './catalog.mjs';
import { defaultSlice, projector } from './projection.mjs';
import { deformationCoefficients, getModel, measure } from './scene.mjs';

const tolerance = 0.00005;

test('all catalog objects use their declared spatial group and stable depth normalization', () => {
  for (const item of catalog) {
    const model = getModel(item, 768);
    const detail = getModel(item, 2400);
    const order = Number(item.spatialSymmetry.match(/\((\d+)\)$/)[1]);
    assert.equal(model.orbitSize, order, item.id);
    assert.equal(model.count, Math.floor(768 / order) * order, item.id);
    assert.equal(model.positions.length, model.count * 5, item.id);
    assert.equal(model.weights.length, model.count * 2, item.id);
    assert(model.positions.every(Number.isFinite), item.id);
    assert(model.weights.every(Number.isFinite), item.id);
    assert(model.depthRadius > 0 && Number.isFinite(model.depthRadius), item.id);
    assert.equal(model.depthRadius, detail.depthRadius, item.id);
    assert.equal(model.spatialRadius, detail.spatialRadius, item.id);
    assert.deepEqual(model.weights, detail.weights.subarray(0, model.weights.length), item.id);
  }
});

function axialMembership(family, variant, x, y, z, s, t) {
  const i = Math.floor(variant / 5);
  const j = variant % 5;
  const radius = Math.hypot(x, y);
  const angle = Math.atan2(y, x);
  if (family === 18) {
    const c = Math.cos((6 + 2 * i) * angle);
    const bounds = 0.29 + (0.04 + 0.03 * j) * c;
    const ellipse = ((s + 0.44 * (radius - 0.92)) / (0.49 + 0.11 * c)) ** 2
      + (t / (0.31 + 0.15 * Math.abs(z))) ** 2;
    return 0.62 - tolerance <= radius && radius <= 1.22 + tolerance
      && Math.abs(z) <= bounds + tolerance && ellipse <= 1 + tolerance;
  }

  const depthRadius = Math.hypot(s, t);
  const depthAngle = Math.atan2(t, s);
  if (family === 13) {
    const amplitude = 0.10 + 0.05 * j;
    const spatialCosine = Math.cos((5 + i) * angle);
    const depthCosine = Math.cos((5 + i) * depthAngle);
    return Math.abs(radius - (1 + amplitude * depthCosine)) <= 0.035 + tolerance
      && Math.abs(depthRadius - (1 + amplitude * spatialCosine)) <= 0.035 + tolerance
      && Math.abs(z - 0.45 * spatialCosine * depthCosine) <= 0.05 + tolerance;
  }

  const order = 6 + i;
  const spacing = 2 * Math.PI / order;
  const winding = depthAngle - (2 + j) * angle;
  const distance = Math.abs(winding - spacing * Math.round(winding / spacing));
  return Math.abs(radius - 1) <= 0.03 + tolerance
    && Math.abs(depthRadius - 0.72) <= 0.03 + tolerance
    && distance <= Math.PI / (5 * order) + tolerance
    && Math.abs(Math.abs(z) - (0.42 + 0.14 * Math.cos(order * angle))) <= 0.025 + tolerance;
}

test('the generated axial group orbits remain in the original 5D sets', () => {
  for (const item of catalog) {
    const family = item.familyNumber + 1;
    if (![13, 16, 18].includes(family)) continue;
    const { positions } = getModel(item, 768);
    for (let index = 0; index < positions.length; index += 5) {
      assert(axialMembership(family, item.variant, ...positions.subarray(index, index + 5)), item.id);
    }
  }
});

test('section metrics agree with projecting every stored point', () => {
  for (const item of catalog.filter((entry) => entry.variant === 0)) {
    const model = getModel(item, 768);
    const phase = 0.37;
    const strength = 0.71;
    const stats = measure(model, item, phase, strength, defaultSlice(item, phase), 0.15);
    const [a, b] = deformationCoefficients(item, phase, strength);
    const project = projector(item, phase);
    const projected = new Float64Array(4);
    let minimum = Infinity;
    let maximum = -Infinity;
    let count = 0;

    for (let index = 0; index < model.count; index += 1) {
      const scale = 1 + a * model.weights[2 * index] + b * model.weights[2 * index + 1];
      const point = Float64Array.from(model.positions.subarray(5 * index, 5 * index + 5), (value) => scale * value);
      project(...point, model.depthRadius, projected);
      minimum = Math.min(minimum, projected[3]);
      maximum = Math.max(maximum, projected[3]);
      count += Number(Math.abs(projected[3] - stats.center) <= stats.width);
    }

    assert(Math.abs(stats.minimum - minimum) < tolerance, item.id);
    assert(Math.abs(stats.maximum - maximum) < tolerance, item.id);
    assert.equal(stats.count, count, item.id);
    assert.equal(stats.samples, model.count, item.id);
    assert.equal(stats.histogram.reduce((sum, total) => sum + total, 0), model.count, item.id);
  }
});
