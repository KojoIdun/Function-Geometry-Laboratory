import * as symmetry from "./models/symmetry.mjs";
import * as transport from "./models/transport.mjs";
import * as spectral from "./models/spectral.mjs";
import * as algebra from "./models/algebra.mjs";
import * as fields from "./models/fields.mjs";
import * as geometry from "./models/geometry.mjs";

const modules = [symmetry, spectral, fields, geometry, algebra, transport];
export const studies = modules.flatMap(module =>
  module.studies.map(study => ({...study, essay: module.essay})));
export const studyById = new Map(studies.map(study => [study.id, study]));
export const familyNames = [...new Set(studies.map(study => study.family))];
