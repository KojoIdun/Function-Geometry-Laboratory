import { buildGeometry, geometryStats, sliceDepth } from './geometry.mjs';

const models = new Map();
const cachedModels = 56;

export function getModel(item, samples) {
  const quality = samples >= 18000 ? 36 : samples >= 8000 ? 26 : samples > 1600 ? 13 : 11;
  const key = `${item.id}:${quality}`;
  const model = models.get(key) ?? { key, quality, geometry: null, revision: 0, stats: null };
  models.delete(key);
  models.set(key, model);
  if (models.size > cachedModels) models.delete(models.keys().next().value);
  return model;
}

export function measure(model, item, phase, strength, level = .5, band = .12) {
  const stats = model.stats ?? { minimum:0, maximum:0, count:0, histogram:[] };
  return { ...stats, phase, strength, level, band, center: sliceDepth(level), width: band };
}

function accept(model, geometry, stats) {
  model.geometry = geometry;
  model.stats = stats;
  model.revision++;
}

export function getImmediateGeometry(model, item, state) {
  const geometry = buildGeometry(item, state, model.quality);
  accept(model, geometry, geometryStats(geometry));
}

const pending = new Map();
const lanes = [];
let workerUnavailable = false;

function takeNext(lane) {
  const now = performance.now();
  let work;
  for (const [key, request] of pending) {
    if (now - request.requested > 360) {
      pending.delete(key);
      request.model.signature = undefined;
      continue;
    }
    if (!work || request.priority > work.priority || (request.priority === work.priority && request.requested < work.requested)) work = request;
  }
  if (!work) return;
  pending.delete(work.model.key);
  lane.work = work;
  work.model.processing = true;
  lane.thread.postMessage({ key:work.model.key, id:work.item.id, state:work.state, quality:work.quality });
}

function makeLane() {
  const lane = { thread: new Worker(new URL('./worker.mjs', import.meta.url), { type:'module' }), work:null };
  lane.thread.onmessage = ({data}) => {
    const { model } = lane.work;
    model.processing = false;
    if (data.geometry) accept(model, data.geometry, data.stats);
    else model.error = data.error;
    lane.work = null;
    takeNext(lane);
  };
  lane.thread.onerror = () => {
    for (const active of lanes) {
      if (active.work) {
        active.work.model.processing = false;
        active.work.model.signature = undefined;
      }
      active.thread.terminate();
    }
    for (const request of pending.values()) request.model.signature = undefined;
    lanes.length = 0;
    pending.clear();
    workerUnavailable = true;
  };
  return lane;
}

export function requestGeometry(model, item, state, focus) {
  const now = performance.now();
  const signature = `${state.phase.toFixed(4)}:${state.level.toFixed(3)}:${state.band.toFixed(3)}:${state.strength.toFixed(3)}`;
  const interval = focus ? 16 : 95;
  if (model.signature === signature || model.processing ||
      (model.requested !== undefined && now - model.requested < interval)) return;
  if (workerUnavailable || typeof Worker === 'undefined') {
    if (now - (model.requested ?? -Infinity) < (focus ? 45 : 220)) return;
    model.requested = now;
    model.signature = signature;
    getImmediateGeometry(model, item, state);
    return;
  }
  if (!lanes.length) {
    try {
      lanes.push(makeLane(), makeLane());
    } catch {
      workerUnavailable = true;
      return;
    }
  }
  const request = { model, item, state, requested:now, quality:model.quality, priority:focus ? 2 : model.geometry ? 0 : 1 };
  model.requested = now;
  model.signature = signature;
  pending.set(model.key, request);
  for (const lane of lanes) if (!lane.work) takeNext(lane);
}
