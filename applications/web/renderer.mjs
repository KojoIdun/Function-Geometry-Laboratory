import { projectionParameters, projector } from "./projection.mjs";
import { deformationCoefficients } from "./scene.mjs";

const CAMERA_ANGLES = [
  [0.58, 0.31],
  [-0.52, 0.37],
  [0.74, -0.29],
  [-0.43, -0.40],
  [0.33, 0.55],
];

const COLOR_ANCHORS = [
  [0.43, 0.34, 1.0],
  [0.31, 0.83, 1.0],
  [1.0, 0.63, 0.43],
];
const DEPTH_COLOR_RANGE = 1.8;
const CACHE_LIMIT = 24;
const SOFTWARE_SAMPLE_LIMIT = 16_000;

const VERTEX_SOURCE = `#version 300 es
precision highp float;

layout(location = 0) in vec3 a_spatial;
layout(location = 1) in vec2 a_hidden;
layout(location = 2) in vec2 a_invariants;

uniform vec2 u_deformation;
uniform vec2 u_projectionAxis;
uniform vec2 u_projectionTerms;
uniform vec2 u_viewport;
uniform vec2 u_origin;
uniform vec2 u_depthBand;
uniform mat3 u_camera;
uniform float u_zoom;
uniform float u_depthRadius;
uniform float u_spatialRadius;
uniform float u_pointSize;
uniform float u_opacity;
uniform int u_transform;
uniform bool u_facets;
uniform bool u_section;

out float v_depth;
out float v_light;
out float v_opacity;

void main() {
  float deformation = 1.0 + dot(u_deformation, a_invariants);
  vec3 u = a_spatial * deformation;
  float h = dot(a_hidden, u_projectionAxis) * deformation / u_depthRadius;
  float k = u_projectionTerms.x;
  float w = h;
  float scale = 1.0;

  if (u_transform == 0) {
    scale += k * h * h;
  } else if (u_transform == 1) {
    scale = exp(k * h);
  } else if (u_transform == 2) {
    if (u_facets) {
      scale += 0.22 * h * h;
      w += k * h * h * h;
    } else {
      float normSquared = dot(u, u);
      w += k * normSquared / (1.0 + normSquared);
      scale += 0.30 * w * w;
    }
  } else if (u_transform == 3) {
    float distance = h - u_projectionTerms.y;
    scale -= k * exp(-distance * distance);
  } else if (u_transform == 4) {
    scale += 0.18 * h * h;
    w += k * sin(h);
  }

  float opacity = u_opacity;
  if (u_section) {
    float distance = abs(w - u_depthBand.x);
    opacity *= 1.0 - smoothstep(0.74 * u_depthBand.y, u_depthBand.y, distance);
  }
  if (opacity <= 0.0) {
    gl_Position = vec4(2.0, 2.0, 0.0, 1.0);
    gl_PointSize = 1.0;
    v_opacity = 0.0;
    return;
  }

  vec3 cameraPoint = u_camera * (u * scale);
  vec2 pixel = u_origin + vec2(cameraPoint.x, -cameraPoint.y) * u_zoom;
  vec2 clip = 2.0 * pixel / u_viewport - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  gl_PointSize = u_pointSize;
  v_depth = w;
  v_light = 0.76 + 0.24 * clamp(0.5 + cameraPoint.z / (2.0 * u_spatialRadius), 0.0, 1.0);
  v_opacity = opacity;
}
`;

const FRAGMENT_SOURCE = `#version 300 es
precision mediump float;

in float v_depth;
in float v_light;
in float v_opacity;
out vec4 outColor;

void main() {
  vec2 r = 2.0 * gl_PointCoord - 1.0;
  float radiusSquared = dot(r, r);
  if (radiusSquared >= 1.0) discard;

  float depth = clamp(v_depth / ${DEPTH_COLOR_RANGE.toFixed(1)}, -1.0, 1.0);
  vec3 cool = vec3(${COLOR_ANCHORS[0].join(", ")});
  vec3 middle = vec3(${COLOR_ANCHORS[1].join(", ")});
  vec3 warm = vec3(${COLOR_ANCHORS[2].join(", ")});
  vec3 color = depth < 0.0 ? mix(middle, cool, -depth) : mix(middle, warm, depth);
  float edge = 1.0 - smoothstep(0.08, 1.0, radiusSquared);
  float core = 1.0 - smoothstep(0.0, 0.33, radiusSquared);
  float alpha = v_opacity * edge * v_light;
  color = mix(color, vec3(1.0), 0.17 * core);
  outColor = vec4(color * alpha, alpha);
}
`;

const UNIFORMS = [
  "deformation", "projectionAxis", "projectionTerms", "viewport", "origin",
  "depthBand", "camera", "zoom", "depthRadius", "spatialRadius", "pointSize",
  "opacity", "transform", "facets", "section",
];

function clamp(value, min, max) {
  return Math.max(min, Math.min(value, max));
}

function cameraMatrix(yaw, pitch) {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  return new Float32Array([
    cy, sp * sy, -cp * sy,
    0, cp, sp,
    sy, -sp * cy, cp * cy,
  ]);
}

const CAMERAS = CAMERA_ANGLES.map(([yaw, pitch]) => cameraMatrix(yaw, pitch));

function canvasMetrics(canvas) {
  if (canvas.isConnected) {
    const { width, height } = canvas.getBoundingClientRect();
    if (width > 0 && height > 0) {
      const dpr = Math.min(1.75, canvas.ownerDocument?.defaultView?.devicePixelRatio ?? 1);
      return {
        width,
        height,
        pixelsWide: Math.max(1, Math.round(width * dpr)),
        pixelsHigh: Math.max(1, Math.round(height * dpr)),
      };
    }
  }
  return { width: canvas.width, height: canvas.height, pixelsWide: canvas.width, pixelsHigh: canvas.height };
}

function resizeCanvas(canvas) {
  const size = canvasMetrics(canvas);
  if (canvas.width !== size.pixelsWide) canvas.width = size.pixelsWide;
  if (canvas.height !== size.pixelsHigh) canvas.height = size.pixelsHigh;
  return size;
}

function pointSize(scale) {
  return clamp(1.45 + scale / 155, 1.7, 2.85);
}

function pointOpacity(entry) {
  return (entry.opacity ?? 1) * (entry.mode === "section" ? 0.59 : 0.43);
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  const message = gl.getShaderInfoLog(shader);
  gl.deleteShader(shader);
  throw new Error(`Could not compile projection shader: ${message}`);
}

function createProgram(gl) {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SOURCE);
  let fragment;
  const program = gl.createProgram();
  try {
    fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SOURCE);
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(`Could not link projection shader: ${gl.getProgramInfoLog(program)}`);
    }
    return program;
  } catch (error) {
    gl.deleteProgram(program);
    throw error;
  } finally {
    gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
  }
}

function uploadModel(gl, model) {
  const array = gl.createVertexArray();
  const positions = gl.createBuffer();
  const weights = gl.createBuffer();
  gl.bindVertexArray(array);
  gl.bindBuffer(gl.ARRAY_BUFFER, positions);
  gl.bufferData(gl.ARRAY_BUFFER, model.positions, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
  gl.bindBuffer(gl.ARRAY_BUFFER, weights);
  gl.bufferData(gl.ARRAY_BUFFER, model.weights, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 8, 0);
  return { array, positions, weights };
}

function deleteModel(gl, buffers) {
  gl.deleteVertexArray(buffers.array);
  gl.deleteBuffer(buffers.positions);
  gl.deleteBuffer(buffers.weights);
}

function createWebGlRenderer(canvas, gl) {
  const program = createProgram(gl);
  const uniforms = Object.fromEntries(UNIFORMS.map(name => [name, gl.getUniformLocation(program, `u_${name}`)]));
  const bufferCache = new Map();
  let size = resizeCanvas(canvas);

  function getBuffers(model) {
    let buffers = bufferCache.get(model);
    if (buffers) {
      bufferCache.delete(model);
    } else {
      if (bufferCache.size === CACHE_LIMIT) {
        const oldest = bufferCache.keys().next().value;
        deleteModel(gl, bufferCache.get(oldest));
        bufferCache.delete(oldest);
      }
      buffers = uploadModel(gl, model);
    }
    bufferCache.set(model, buffers);
    return buffers;
  }

  return {
    backend: "webgl2",
    resize() {
      size = resizeCanvas(canvas);
    },
    draw(entries) {
      if (!size.width || !size.height || gl.isContextLost()) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_COLOR, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform2f(uniforms.viewport, size.width, size.height);
      const pixelRatio = canvas.width / size.width;

      for (const entry of entries) {
        const { model, item, phase, strength, scale, stats, mode } = entry;
        if (!model?.count || scale <= 0 || entry.opacity <= 0) continue;
        const { cosine, sine, k, c } = projectionParameters(item, phase);
        const [a, b] = deformationCoefficients(item, phase, strength);
        const spatialRadius = Math.max(0.00001, model.spatialRadius);
        gl.bindVertexArray(getBuffers(model).array);
        gl.uniform2f(uniforms.deformation, a, b);
        gl.uniform2f(uniforms.projectionAxis, cosine, sine);
        gl.uniform2f(uniforms.projectionTerms, k, c);
        gl.uniform2f(uniforms.origin, entry.x, entry.y);
        gl.uniform2f(uniforms.depthBand, stats?.center ?? 0, Math.max(0.00001, stats?.width ?? 1));
        gl.uniformMatrix3fv(uniforms.camera, false, CAMERAS[item.visual] ?? CAMERAS[0]);
        gl.uniform1f(uniforms.zoom, scale / spatialRadius);
        gl.uniform1f(uniforms.depthRadius, Math.max(0.00001, model.depthRadius));
        gl.uniform1f(uniforms.spatialRadius, spatialRadius);
        gl.uniform1f(uniforms.pointSize, pointSize(scale) * pixelRatio);
        gl.uniform1f(uniforms.opacity, pointOpacity(entry));
        gl.uniform1i(uniforms.transform, item.transform);
        gl.uniform1i(uniforms.facets, Boolean(item.facets));
        gl.uniform1i(uniforms.section, mode === "section");
        gl.drawArrays(gl.POINTS, 0, model.count);
      }
      gl.bindVertexArray(null);
    },
    dispose() {
      for (const buffers of bufferCache.values()) deleteModel(gl, buffers);
      bufferCache.clear();
      gl.deleteProgram(program);
    },
  };
}

function softwarePalette() {
  return Array.from({ length: 41 }, (_, index) => {
    const depth = index / 20 - 1;
    const end = depth < 0 ? COLOR_ANCHORS[0] : COLOR_ANCHORS[2];
    const amount = Math.abs(depth);
    const rgb = COLOR_ANCHORS[1].map((value, i) => Math.round(255 * (value + (end[i] - value) * amount)));
    return `rgb(${rgb.join(", ")})`;
  });
}

const SOFTWARE_PALETTE = softwarePalette();

function sectionOpacity(depth, center, width) {
  const distance = Math.abs(depth - center);
  const blend = clamp((distance - 0.74 * width) / (0.26 * width), 0, 1);
  return 1 - blend * blend * (3 - 2 * blend);
}

function createCanvasRenderer(canvas, context) {
  const projected = new Float64Array(4);
  let size = resizeCanvas(canvas);

  function drawEntry(entry, budget) {
    const { model, item, phase, strength, scale, stats, mode } = entry;
    const { positions, weights, count, depthRadius, spatialRadius } = model;
    const transform = projector(item, phase);
    const [a, b] = deformationCoefficients(item, phase, strength);
    const camera = CAMERAS[item.visual] ?? CAMERAS[0];
    const zoom = scale / Math.max(0.00001, spatialRadius);
    const orbitSize = model.orbitSize ?? 1;
    const orbitBudget = Math.floor(budget / orbitSize);
    if (!orbitBudget) return;
    const stride = orbitSize * Math.max(1, Math.ceil(count / orbitSize / orbitBudget));
    const opacity = pointOpacity(entry) * 0.68;
    const splat = pointSize(scale) * 0.64;
    const center = stats?.center ?? 0;
    const width = Math.max(0.00001, stats?.width ?? 1);

    // Keep complete spatial orbits so sampling retains the source symmetry.
    for (let start = 0; start < count; start += stride) {
      const end = Math.min(count, start + orbitSize);
      for (let index = start; index < end; index++) {
        const offset = 5 * index;
        const factor = 1 + a * weights[2 * index] + b * weights[2 * index + 1];
        transform(
          positions[offset] * factor, positions[offset + 1] * factor, positions[offset + 2] * factor,
          positions[offset + 3] * factor, positions[offset + 4] * factor, depthRadius, projected,
        );
        const [u, v, w, depth] = projected;
        const alpha = mode === "section" ? sectionOpacity(depth, center, width) : 1;
        if (alpha <= 0) continue;

        const x = entry.x + zoom * (camera[0] * u + camera[3] * v + camera[6] * w);
        const y = entry.y - zoom * (camera[1] * u + camera[4] * v + camera[7] * w);
        const color = Math.round(20 * (1 + clamp(depth / DEPTH_COLOR_RANGE, -1, 1)));
        context.fillStyle = SOFTWARE_PALETTE[color];
        context.globalAlpha = opacity * alpha;
        context.fillRect(x - splat / 2, y - splat / 2, splat, splat);
      }
    }
  }

  return {
    backend: "canvas2d",
    resize() {
      size = resizeCanvas(canvas);
    },
    draw(entries) {
      if (!size.width || !size.height) return;
      context.setTransform(canvas.width / size.width, 0, 0, canvas.height / size.height, 0, 0);
      context.clearRect(0, 0, size.width, size.height);
      const visible = entries.filter(entry => entry.model?.count && entry.scale > 0 && !(entry.opacity <= 0));
      const priorities = visible.map(entry => 1 + Math.min(5, entry.scale / 40));
      const totalPriority = priorities.reduce((sum, priority) => sum + priority, 0);
      for (let index = 0; index < visible.length; index++) {
        drawEntry(visible[index], Math.floor(SOFTWARE_SAMPLE_LIMIT * priorities[index] / totalPriority));
      }
      context.globalAlpha = 1;
    },
    dispose() {
      context.clearRect(0, 0, size.width, size.height);
    },
  };
}

export function createRenderer(canvas, { preserveDrawingBuffer = false } = {}) {
  const gl = canvas.getContext("webgl2", {
    alpha: true, antialias: false, depth: false, stencil: false,
    premultipliedAlpha: true, preserveDrawingBuffer,
  });
  if (gl) return createWebGlRenderer(canvas, gl);

  const context = canvas.getContext("2d", { alpha: true });
  if (context) return createCanvasRenderer(canvas, context);
  throw new Error("This browser could not create a canvas graphics context.");
}
