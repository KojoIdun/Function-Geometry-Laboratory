import { catalog } from './catalog.mjs';
import { buildGeometry, geometryStats } from './geometry.mjs';

self.onmessage = ({data}) => {
  const { id, state, quality, key } = data;
  try {
    const geometry = buildGeometry(catalog[Number(id) - 1], state, quality);
    const buffers = new Set(Object.values(geometry).map(array => array.buffer).filter(buffer => buffer.byteLength > 0));
    self.postMessage({ key, geometry, stats: geometryStats(geometry) }, [...buffers]);
  } catch (error) {
    self.postMessage({ key, error: error.message });
  }
};
