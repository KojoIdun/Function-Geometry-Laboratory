import { getImmediateGeometry, measure, requestGeometry } from './scene.mjs';

const VERTEX = `#version 300 es
layout(location=0) in vec4 vertex;
layout(location=1) in vec3 normal;
uniform vec2 viewport, center, look;
uniform float scale, twist, offset;
out vec3 p, q, n;
out float w;
void main(){
  float hidden=vertex.w-offset;
  vec3 x=vec3(vertex.x*cos(twist)+hidden*sin(twist),vertex.yz);
  w=hidden*cos(twist)-vertex.x*sin(twist);
  float a=cos(look.x),b=sin(look.x),c=cos(look.y),d=sin(look.y);
  mat3 camera=mat3(a,d*b,c*b, 0.,c,-d, -b,d*a,c*a);
  p=x;
  q=camera*x;
  n=camera*normal;
  vec2 pixel=center+scale*vec2(q.x,-q.y);
  gl_Position=vec4(2.*pixel.x/viewport.x-1.,1.-2.*pixel.y/viewport.y,-q.z*.33,1.);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec3 p,q,n;
in float w;
uniform float phase, opacity, pattern, isLine, isField, density;
uniform vec2 clipping;
out vec4 pixel;
vec3 spectrum(float h){
  return clamp(abs(fract(h+vec3(0.,2./3.,1./3.))*6.-3.)-1.,0.,1.);
}
float grid(float x){
  float fw=max(fwidth(x),.008);
  return 1.-smoothstep(.45*fw,1.45*fw,abs(fract(x+.5)-.5));
}
void main(){
  if(clipping.y>0. && abs(w-clipping.x)>clipping.y) discard;
  float hue=fract(.23+phase+1.20*w+.17*pattern+.055*p.z);
  vec3 rgb=mix(spectrum(hue),vec3(.88,.96,1.),.12);
  if(isLine>.5){
    pixel=vec4(mix(rgb,vec3(.72,.96,1.),.32),opacity*(isField>.5?.68:.96));
    return;
  }
  vec3 face=cross(dFdx(q),dFdy(q));
  vec3 N=normalize(length(n)>1e-7?n:face);
  if(N.z<0.) N=-N;
  vec3 triplanar=pow(abs(N),vec3(3.));
  triplanar/=max(.0001,dot(triplanar,vec3(1.)));
  vec3 b=vec3(grid(p.x*density),grid(p.y*density),grid(p.z*density));
  float g=dot(triplanar,vec3(max(b.y,b.z),max(b.x,b.z),max(b.x,b.y)));
  float lamp=max(0.,dot(N,normalize(vec3(-.44,.67,1.))));
  float rim=pow(1.-abs(N.z),3.);
  float gloss=pow(max(0.,dot(N,normalize(vec3(-.17,.36,1.)))),22.);
  vec3 filled=rgb*(.22+.45*lamp)+vec3(.3,.49,.65)*(.30*rim+.18*gloss);
  vec3 traced=mix(filled,rgb*.85+vec3(.07,.13,.16),g*(isField>.5?.80:.30));
  pixel=vec4(traced,opacity*(.90+.10*rim));
}`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
  return shader;
}

function makeProgram(gl) {
  const program = gl.createProgram();
  const vert = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const frag = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  gl.deleteShader(vert);
  gl.deleteShader(frag);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  return program;
}

function view(entry) {
  const {item, phase, strength, mode, stats} = entry;
  const angle = 2 * Math.PI * phase;
  const pattern = (Number(item.id) * 0.61803398875) % 1;
  const slice = mode === 'section' && !item.field && item.representation !== 'mesh' && item.representation !== 'complex';
  return {
    yaw: .5 + .14 * Math.sin(angle + pattern),
    pitch: .24 + .09 * Math.cos(angle),
    pattern,
    offset: item.depthOffset ?? 0,
    twist: item.field ? 0 : .17 * strength * Math.sin(angle),
    clip: slice ? Math.max(.015, stats.width) * .5 : -1,
  };
}

function canvasSize(canvas, resolution = 1) {
  const {width, height} = canvas.getBoundingClientRect();
  if (!width || !height) return {width:canvas.width, height:canvas.height, ratio:1};
  const ratio = Math.min(1.35, devicePixelRatio || 1) * resolution;
  canvas.width = Math.max(1, Math.round(width * ratio));
  canvas.height = Math.max(1, Math.round(height * ratio));
  return {width, height, ratio};
}

function gpu(canvas, gl, fixedResolution, opaqueBackground) {
  const program = makeProgram(gl);
  const names = ['viewport','center','look','scale','twist','offset','phase','opacity','pattern','isLine','isField','clipping','density'];
  const uniforms = Object.fromEntries(names.map(name => [name,gl.getUniformLocation(program,name)]));
  const buffers = new Map();
  const vao = gl.createVertexArray();
  let size;
  let generation = 0;
  const debug = gl.getExtension('WEBGL_debug_renderer_info');
  const software = debug && /swiftshader|llvmpipe|software/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL));
  let resolution = fixedResolution || !software ? 1 : .70;
  let lastDraw = 0, meanInterval = 16.7;
  function resize() {
    size = canvasSize(canvas, resolution);
    gl.viewport(0,0,canvas.width,canvas.height);
  }
  function upload(buffers, model) {
    for (const [name, values] of Object.entries(model.geometry)) {
      gl.bindBuffer(gl.ARRAY_BUFFER,buffers[name]);
      gl.bufferData(gl.ARRAY_BUFFER, values, gl.DYNAMIC_DRAW);
    }
    buffers.revision = model.revision;
  }
  function free(record) {
    gl.deleteBuffer(record.triangles);
    gl.deleteBuffer(record.lines);
    gl.deleteBuffer(record.normals);
  }
  function draw(entries) {
    generation++;
    const now = performance.now();
    const interval = now - lastDraw;
    lastDraw = now;
    if (!fixedResolution && interval < 1200) {
      meanInterval = .92 * meanInterval + .08 * interval;
      if (generation % 30 === 0 && meanInterval > 23 && resolution > .55) {
        resolution = Math.max(.55, resolution * .86);
        resize();
      }
    }
    gl.disable(gl.SCISSOR_TEST);
    if (opaqueBackground) gl.clearColor(.029,.037,.073,1);
    else gl.clearColor(0,0,0,0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(program);
    gl.bindVertexArray(vao);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform2f(uniforms.viewport,size.width,size.height);
    gl.enable(gl.SCISSOR_TEST);
    for (const e of entries) {
      const m = e.model;
      if (!m.geometry) continue;
      let record = buffers.get(m);
      if (!record) {
        record = { triangles:gl.createBuffer(), lines:gl.createBuffer(), normals:gl.createBuffer() };
        buffers.set(m,record);
      }
      record.generation = generation;
      if (record.revision !== m.revision) upload(record,m);
      const v = view(e);
      const radius = e.scale * 2.1;
      const x = Math.floor((e.x-radius)*size.ratio), y = Math.floor((size.height-e.y-radius)*size.ratio);
      const span = Math.ceil(2*radius*size.ratio);
      gl.scissor(x,y,span,span);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(uniforms.center,e.x,e.y);
      gl.uniform2f(uniforms.look,v.yaw,v.pitch);
      gl.uniform2f(uniforms.clipping,e.stats.center,v.clip);
      gl.uniform1f(uniforms.scale,e.scale);
      gl.uniform1f(uniforms.twist,v.twist);
      gl.uniform1f(uniforms.offset,v.offset);
      gl.uniform1f(uniforms.phase,e.phase);
      gl.uniform1f(uniforms.pattern,v.pattern);
      gl.uniform1f(uniforms.density,7.8+3.*v.pattern);
      gl.uniform1f(uniforms.opacity,e.opacity);
      gl.uniform1f(uniforms.isField,Number(Boolean(e.item.field)));
      gl.enableVertexAttribArray(0);
      if (m.geometry.triangles.length) {
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(1,1);
        gl.bindBuffer(gl.ARRAY_BUFFER,record.triangles);
        gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
        if (m.geometry.normals.length) {
          gl.enableVertexAttribArray(1);
          gl.bindBuffer(gl.ARRAY_BUFFER,record.normals);
          gl.vertexAttribPointer(1,3,gl.FLOAT,false,0,0);
        } else {
          gl.disableVertexAttribArray(1);
          gl.vertexAttrib3f(1,0,0,0);
        }
        gl.uniform1f(uniforms.isLine,0);
        gl.drawArrays(gl.TRIANGLES,0,m.geometry.triangles.length/4);
        gl.disable(gl.POLYGON_OFFSET_FILL);
      }
      if (m.geometry.lines.length) {
        gl.disableVertexAttribArray(1);
        gl.bindBuffer(gl.ARRAY_BUFFER,record.lines);
        gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
        gl.uniform1f(uniforms.isLine,1);
        gl.drawArrays(gl.LINES,0,m.geometry.lines.length/4);
      }
    }
    gl.disable(gl.SCISSOR_TEST);
    if (buffers.size > 38) {
      for (const [model,record] of buffers) {
        if (generation-record.generation > 2) {
          free(record);
          buffers.delete(model);
        }
      }
    }
  }
  resize();
  return { backend:'webgl2', software:Boolean(software), resize, draw, dispose() {
    for (const record of buffers.values()) free(record);
    gl.deleteVertexArray(vao);
    gl.deleteProgram(program);
  }};
}

function canvas2d(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas rendering is unavailable.');
  let size;
  function resize() {
    size = canvasSize(canvas);
    ctx.setTransform(size.ratio,0,0,size.ratio,0,0);
  }
  function draw(entries) {
    ctx.clearRect(0,0,size.width,size.height);
    for (const e of entries) {
      if (!e.model.geometry) continue;
      const v = view(e);
      const a = Math.cos(v.yaw), b = Math.sin(v.yaw), c = Math.cos(v.pitch), d = Math.sin(v.pitch);
      const twistCos = Math.cos(v.twist), twistSin = Math.sin(v.twist);
      const primitives = [];
      for (const [line, array] of [[false,e.model.geometry.triangles],[true,e.model.geometry.lines]]) {
        const stride = line ? 8 : 12;
        const budget = Math.max(100, Math.floor(4200 / entries.length));
        const step = stride * Math.max(1,Math.ceil(array.length/stride/budget));
        for (let i = 0; i < array.length; i += step) {
          const points = [];
          let depth = 0, w = 0;
          for (let j = i; j < i + stride; j += 4) {
            const hidden = array[j+3] - v.offset;
            const x = twistCos * array[j] + twistSin * hidden;
            const X = a*x-b*array[j+2], Z = b*x+a*array[j+2];
            points.push([e.x+e.scale*X,e.y-e.scale*(c*array[j+1]+d*Z)]);
            depth += c*Z-d*array[j+1];
            w += twistCos*hidden-twistSin*array[j];
          }
          w /= points.length;
          if (v.clip > 0 && Math.abs(w-e.stats.center) > v.clip) continue;
          primitives.push({points, depth:depth/points.length, w, line});
        }
      }
      primitives.sort((p,q)=>p.depth-q.depth);
      for (const p of primitives) {
        ctx.beginPath();
        ctx.moveTo(...p.points[0]);
        for (const point of p.points.slice(1)) ctx.lineTo(...point);
        const hue = 360*(.23+e.phase+1.20*p.w+.17*v.pattern);
        ctx.strokeStyle = `hsla(${hue},90%,66%,${e.opacity*(p.line?.93:.42)})`;
        if (!p.line) {
          ctx.closePath();
          ctx.fillStyle = `hsla(${hue},85%,${Math.min(52,23+12*p.depth)}%,${e.opacity*.9})`;
          ctx.fill();
        }
        ctx.stroke();
      }
    }
  }
  resize();
  return {backend:'canvas2d',resize,draw,dispose(){}};
}

export function createRenderer(canvas, { preserveDrawingBuffer = false, opaqueBackground = false } = {}) {
  const context = canvas.getContext('webgl2',{ alpha:!opaqueBackground,antialias:false,preserveDrawingBuffer });
  const engine = context ? gpu(canvas,context,preserveDrawingBuffer,opaqueBackground) : canvas2d(canvas);
  return {
    ...engine,
    draw(entries) {
      for (const e of entries) {
        const state = e.stats ?? measure(e.model,e.item,e.phase,e.strength,.5,.12);
        e.stats = state;
        const level = e.mode === 'projection' && e.item.field ? .5 : state.level;
        const requested = {phase:e.phase,level,band:state.band,strength:e.strength};
        if (preserveDrawingBuffer) getImmediateGeometry(e.model,e.item,requested);
        else requestGeometry(e.model,e.item,requested,e.model.quality>=26);
      }
      engine.draw(entries);
    },
  };
}
