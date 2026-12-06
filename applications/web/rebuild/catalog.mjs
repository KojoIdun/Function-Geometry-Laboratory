import { objects as fieldsA } from './fields-a.mjs';
import { objects as fieldsB } from './fields-b.mjs';
import { objects as surfaces } from './surfaces.mjs';
import { objects as complexes } from './complexes.mjs';
import { objects as fibers } from './fibers.mjs';

const representationNames = {
  field: 'Implicit isosurface',
  surface: 'Parametric surface and grid',
  mesh: 'Polyhedral section mesh',
  complex: 'Incidence complex',
  ribbons: 'Ruled ribbons',
  fibers: 'Fiber and tube mesh',
};

export const catalog = [...fieldsA, ...fieldsB, ...surfaces, ...complexes, ...fibers]
  .map((item, index) => {
    if (Number(item.id) !== index + 1) throw new RangeError(`Unexpected construction ID: ${item.id}`);
    return {
      ...item,
      id: String(index + 1).padStart(3, '0'),
      definition: item.construction,
      sourceSymmetry: item.symmetry ?? item.sourceSymmetry ?? 'See construction',
      spatialSymmetry: representationNames[item.representation],
      duration: item.duration ?? 9,
      mode: item.field ? 'section' : 'projection',
      keyframes: item.keyframes ?? [0.03, 0.26, 0.49],
    };
  });

export function defaultSlice(item, phase) {
  return item.field ? 0.5 + 0.14 * Math.sin(Math.PI * 2 * phase) : 0.5;
}
