const TAU = 2 * Math.PI;

const SLICE_TRACKS = [
  [0.48, 0.23, 0, Math.sin],
  [0.51, 0.21, 0, Math.cos],
  [0.46, 0.25, 0.11, Math.sin],
  [0.53, 0.22, 0.17, Math.cos],
  [0.50, 0.26, 0.23, Math.sin],
];

// The slice track is a fraction of the current transformed depth interval.
export function defaultSlice(item, phase) {
  const [center, amplitude, offset, wave] = SLICE_TRACKS[item.visual];
  return center + amplitude * wave(TAU * (phase + offset));
}

export function projectionParameters(item, phase) {
  const angle = TAU * (phase + item.anglePhase);
  const warp = Math.PI * (phase + item.warpPhase);
  let k;
  let c = 0;

  switch (item.transform) {
    case 0:
      k = 0.18 + 0.28 * Math.sin(warp) ** 2;
      break;
    case 1:
      k = 0.36 * Math.sin(2 * warp);
      break;
    case 2:
      k = item.facets ? 0.22 + 0.20 * Math.cos(warp) ** 2 : 0.45 * Math.sin(2 * warp);
      break;
    case 3:
      k = 0.18 + 0.22 * Math.sin(warp) ** 2;
      c = 0.35 * Math.cos(2 * warp);
      break;
    case 4:
      k = 0.24 + 0.19 * Math.cos(warp) ** 2;
      break;
    default:
      throw new RangeError(`Unknown 4D transformation ${item.transform}`);
  }

  return { cosine: Math.cos(angle), sine: Math.sin(angle), k, c };
}

// First retain one orthographic direction in the (s,t) plane. Then apply the
// catalog's 4D map. L is fixed for the source object throughout the loop.
export function projector(item, phase) {
  const { cosine, sine, k, c } = projectionParameters(item, phase);
  const { transform, facets } = item;

  return (x, y, z, s, t, L, out) => {
    const h = (s * cosine + t * sine) / L;
    let scale;
    let w = h;

    switch (transform) {
      case 0:
        scale = 1 + k * h ** 2;
        break;
      case 1:
        scale = Math.exp(k * h);
        break;
      case 2:
        if (facets) {
          scale = 1 + 0.22 * h ** 2;
          w = h + k * h ** 3;
        } else {
          const squaredRadius = x * x + y * y + z * z;
          w = h + k * squaredRadius / (1 + squaredRadius);
          scale = 1 + 0.30 * w ** 2;
        }
        break;
      case 3:
        scale = 1 - k * Math.exp(-((h - c) ** 2));
        break;
      case 4:
        scale = 1 + 0.18 * h ** 2;
        w = h + k * Math.sin(h);
        break;
    }

    out[0] = scale * x;
    out[1] = scale * y;
    out[2] = scale * z;
    out[3] = w;
    return out;
  };
}
