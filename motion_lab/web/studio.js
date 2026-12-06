"use strict";

const el = id => document.getElementById(id);
const motionNode = (tag, text, cls) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
const motionText = (id, text) => {
  const node = el(id);
  if (node.textContent !== text) node.textContent = text;
};

const PLANES = ["xy", "xz", "yz", "xw", "yw", "zw"];
const AXES = "xyzw";
const keep = (x, low, high) => Math.max(low, Math.min(high, x));
const validNumber = (value, fallback, low, high) =>
  typeof value === "number" && Number.isFinite(value) ? keep(value, low, high) : fallback;
const storage = new Map();
const loading = new Map();

window.receiveMotionGeometry = (id, frames) => {
  storage.set(id, frames);
  if (storage.size > 5) storage.delete(storage.keys().next().value);
};
function getGeometry(study) {
  if (storage.has(study.id)) return Promise.resolve(storage.get(study.id));
  if (loading.has(study.id)) return loading.get(study.id);
  const promise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = study.studio;
    script.onload = () => {
      const frames = storage.get(study.id);
      script.remove();
      if (frames) resolve(frames);
      else reject(new Error("Missing geometry data"));
    };
    script.onerror = () => {script.remove(); reject(new Error("Could not load geometry"));};
    document.head.append(script);
  }).finally(() => loading.delete(study.id));
  loading.set(study.id, promise);
  return promise;
}

function decodeTraces(sample) {
  return sample[1].map(([ink, mode, weight, opacity, packed]) => {
    const bytes = Uint8Array.from(atob(packed), char => char.charCodeAt(0));
    const data = new DataView(bytes.buffer);
    const points = [];
    for (let i = 0; i < bytes.length; i += 8) {
      points.push([0,2,4,6].map(j => data.getInt16(i+j, true)/28000));
    }
    return {ink, mode, weight, opacity, points};
  });
}

function planeRotations(angles) {
  return PLANES.map((name, index) => [
    AXES.indexOf(name[0]), AXES.indexOf(name[1]),
    Math.cos(angles[index]), Math.sin(angles[index]),
  ]);
}
function rotatePoint(source, rotations) {
  const p = source.slice();
  for (const [i,j,c,s] of rotations) {
    const a=p[i], b=p[j];
    p[i]=a*c-b*s;
    p[j]=a*s+b*c;
  }
  return p;
}
function moveCamera(yaw,pitch) {
  const c=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  return ([x,y,z])=>{
    const depth=x*s+y*c;
    return [x*c-y*s,z*cp+depth*sp,depth*cp-z*sp];
  };
}
function sectionTraces(traces, axis, level, halfWidth) {
  const surviving=[];
  for (const trace of traces) {
    const points=[];
    if (trace.mode==="points") {
      for (const p of trace.points) if (Math.abs(p[axis]-level)<=halfWidth) points.push(p);
    } else {
      for(let i=1;i<trace.points.length;i++) {
        const a=trace.points[i-1],b=trace.points[i];
        const d0=a[axis]-level,d1=b[axis]-level;
        if (Math.abs(d0)<1e-9 && Math.abs(d1)<1e-9) points.push(a,b);
        else if ((d0<=0&&d1>=0)||(d1<=0&&d0>=0)) {
          const t=d0/(d0-d1);
          points.push(a.map((x,k)=>x+t*(b[k]-x)));
        }
      }
    }
    if(points.length) surviving.push({...trace,points,mode:"points",weight:Math.max(1.45,trace.weight)});
  }
  return surviving;
}
const distance = (a,b,n) => Math.hypot(...a.slice(0,n).map((x,i)=>x-b[i]));

class MotionStudio {
  constructor() {
    this.views = ["2d","3d","4d"];
    this.time = el("projection-time");
    this.controls = Object.fromEntries(PLANES.map(plane=>[plane,el("projection-"+plane)]));
    this.hover = new Map();
    this.pins = [];
    this.orbit=[0,0];
    this.cameraMode="film";
    this.layerMask=31;
    this.attached=false;
    this.frameRequest=0;
    this.tick=this.tick.bind(this);
    this.draw=this.draw.bind(this);
    this.bind();
  }

  bind() {
    el("studio-play").addEventListener("click",()=>this.toggle());
    el("studio-prev").addEventListener("click",()=>this.step(-1));
    el("studio-next").addEventListener("click",()=>this.step(1));
    el("projection-reset").addEventListener("click",()=>{this.reset();this.paint()});
    el("studio-clear-pins").addEventListener("click",()=>{this.pins=[];this.paint()});
    el("studio-download-view").addEventListener("click",()=>this.saveImage());
    const inputIds=[
      "projection-time","projection-angle","projection-plane","projection-slice-depth",
      "projection-slice","studio-zoom","studio-grid","studio-perspective",
      "studio-axis","studio-thickness","studio-isolate",...PLANES.map(x=>"projection-"+x),
      "studio-model-frame","studio-model-angle",
    ];
    for (const id of inputIds) el(id).addEventListener("input",()=>this.paint());
    this.time.addEventListener("input",()=>{if(this.playing) this.playhead=Number(this.time.value)});
    el("projection-slice").addEventListener("change",()=>this.sectionControls());
    for (const button of document.querySelectorAll("[data-lens-preset]")) {
      button.addEventListener("click",()=>this.preset(button.dataset.lensPreset));
    }
    const observer=new ResizeObserver(()=>this.paint());
    for (const name of this.views) {
      const canvas=el("plot-"+name);
      observer.observe(canvas);
      canvas.addEventListener("pointerdown",event=>{
        if(event.button!==0||!this.frames) return;
        this.drag={canvas,x:event.clientX,y:event.clientY,yaw:this.orbit[0],pitch:this.orbit[1],moved:false};
        canvas.setPointerCapture(event.pointerId);
      });
      canvas.addEventListener("pointermove",event=>{
        const d=this.drag;
        if(d?.canvas!==canvas || name==="2d") return;
        if(Math.hypot(event.clientX-d.x,event.clientY-d.y)<4&&!d.moved) return;
        d.moved=true;
        canvas.classList.add("is-dragging");
        this.orbit=[d.yaw+(event.clientX-d.x)*.009,keep(d.pitch+(event.clientY-d.y)*.009,-1.3,1.3)];
        this.paint();
      });
      canvas.addEventListener("pointerup",event=>{
        if(this.drag?.canvas===canvas && !this.drag.moved) this.pick(name,event);
        this.drag=null;
        canvas.classList.remove("is-dragging");
      });
      for(const type of ["pointercancel","lostpointercapture"]) canvas.addEventListener(type,()=>{
        if(this.drag?.canvas===canvas) this.drag=null;
        canvas.classList.remove("is-dragging");
      });
    }
    el("projection-panel").addEventListener("keydown",event=>{
      if(event.target.matches("input,button,select,summary,a") || event.altKey||event.metaKey||event.ctrlKey) return;
      if(event.key==="ArrowLeft"||event.key==="ArrowRight") {
        event.preventDefault(); this.step(event.key==="ArrowLeft"?-1:1);
      } else if(event.code==="Space") {
        event.preventDefault(); this.toggle();
      }
    });
  }

  open(study, {carry=false, snapshot=null, from=null}={}) {
    this.attached=true;
    if(this.study!==study) {
      this.pause();
      this.study=study;
      this.frames=null;
      this.current=null;
      this.pins=[];
      this.hover.clear();
      if(!carry) this.reset();
      el("model-frame-controls").hidden=study.bodyTurns===null;
      el("studio-model-frame").value="lab";
      el("studio-model-angle").value=0;
      if(from!==null) this.time.value=keep(from/(299/30),0,1);
      if(snapshot) this.restore(snapshot);
      this.renderLayers();
      motionText("projection-status","Loading geometry…");
      getGeometry(study).then(frames=>{
        if(this.study!==study) return;
        this.frames=frames;
        this.paint();
      }).catch(()=>{
        if(this.attached&&this.study===study) motionText("projection-status","Geometry could not load. Reopen the study to retry.");
      });
    } else {
      if(from!==null) this.time.value=keep(from/(299/30),0,1);
      if(snapshot) this.restore(snapshot);
      if(!this.frames&&!loading.has(study.id)) {
        this.study=null;
        this.open(study,{carry:true});
        return;
      }
    }
    this.paint();
  }
  close() {this.attached=false;this.pause()}
  get seconds() {return this.sample()?.frame/30 || 0}
  nearestRecord() {
    if(!this.frames) return null;
    const desired=Number(this.time.value)*299;
    return this.frames.reduce((a,b)=>Math.abs(a[0]-desired)<=Math.abs(b[0]-desired)?a:b);
  }
  sample() {
    const record=this.nearestRecord();
    if(!record) return null;
    if(this.current?.frame===record[0]) return this.current;
    this.current={frame:record[0],traces:decodeTraces(record),readout:record[2]};
    return this.current;
  }
  step(delta) {
    if(!this.frames) return;
    this.pause();
    const sample=this.sample();
    const index=this.frames.findIndex(frame=>sample.frame===frame[0]);
    this.time.value=this.frames[keep(index+delta,0,this.frames.length-1)][0]/299;
    this.paint();
  }
  toggle() {
    if(!this.frames) return;
    if(this.playing) {this.pause();return}
    if(Number(this.time.value)>=1) this.time.value=0;
    this.playing=true;
    this.lastTick=performance.now();
    this.playhead=Number(this.time.value);
    el("studio-play").setAttribute("aria-pressed","true");
    motionText("studio-play","Pause");
    this.frameRequest=requestAnimationFrame(this.tick);
  }
  pause() {
    if(!this.playing) return;
    this.playing=false;
    cancelAnimationFrame(this.frameRequest);
    el("studio-play").setAttribute("aria-pressed","false");
    motionText("studio-play","Play");
  }
  tick(now) {
    if(!this.attached||!this.playing) return;
    let t=this.playhead+Math.max(0,now-this.lastTick)*Number(el("studio-speed").value)/10000;
    this.lastTick=now;
    if(t>=1) {
      if(el("studio-loop").checked) t%=1;
      else {t=1;this.pause()}
    }
    this.playhead=t;
    this.time.value=t;
    if(this.nearestRecord()?.[0]!==this.lastPaintFrame) this.paint();
    if(this.playing) this.frameRequest=requestAnimationFrame(this.tick);
  }

  reset() {
    for(const control of Object.values(this.controls)) control.value=0;
    el("projection-angle").value=0;
    el("projection-plane").value="xw";
    el("projection-slice").checked=false;
    el("projection-slice-depth").value=0;
    el("studio-axis").value=3;
    el("studio-thickness").value=.055;
    el("studio-zoom").value=1;
    el("studio-grid").checked=true;
    el("studio-perspective").checked=false;
    el("studio-isolate").checked=false;
    this.orbit=[0,0];
    this.cameraMode="film";
    this.layerMask=31;
    this.pins=[];
    this.sectionControls();
    this.renderLayers();
    this.labelPreset("film");
  }
  preset(name) {
    this.reset();
    if (name!=="film") this.cameraMode="locked";
    if (name==="unfold") this.controls.xw.value=90;
    if (name==="shadow") {
      el("projection-slice").checked=true;
      el("studio-isolate").checked=true;
      this.sectionControls();
    }
    this.labelPreset(name);
    this.paint();
  }
  labelPreset(name) {
    for(const button of document.querySelectorAll("[data-lens-preset]"))
      button.setAttribute("aria-pressed",String(button.dataset.lensPreset===name));
  }
  sectionControls() {
    const active=el("projection-slice").checked;
    el("projection-slice-depth").disabled=!active;
    el("studio-axis").disabled=!active;
    el("studio-thickness").disabled=!active;
    el("studio-isolate").disabled=!active;
    this.paint();
  }
  renderLayers() {
    if(!this.study) return;
    const colors=this.study.palette;
    el("studio-layers").replaceChildren(...colors.map((color,index)=>{
      const label=motionNode("label",undefined,"ink-toggle");
      const check=motionNode("input");
      check.type="checkbox";
      check.checked=Boolean(this.layerMask&(1<<index));
      const name=this.study.layerLabels[index]??`Color layer ${index+1}`;
      check.setAttribute("aria-label",name);
      label.title=name;
      check.addEventListener("change",()=>{
        this.layerMask=check.checked?this.layerMask|(1<<index):this.layerMask&~(1<<index);
        this.paint();
      });
      const sample=motionNode("span");
      sample.style.setProperty("--ink",color);
      sample.setAttribute("aria-hidden","true");
      label.append(check,sample);
      return label;
    }));
  }

  settings() {
    return {t:Number(this.time.value), a:PLANES.map(name=>Number(this.controls[name].value)),
      q:Number(el("projection-angle").value), p:el("projection-plane").value,
      o:this.orbit.slice(), c:this.cameraMode,
      z:Number(el("studio-zoom").value), g:el("studio-grid").checked, v:el("studio-perspective").checked,
      k:el("projection-slice").checked, d:Number(el("projection-slice-depth").value),
      n:Number(el("studio-axis").value), h:Number(el("studio-thickness").value),
      i:el("studio-isolate").checked, m:this.layerMask,
      b:this.study?.bodyTurns!=null&&el("studio-model-frame").value==="body",
      j:Number(el("studio-model-angle").value)};
  }
  exportView() {
    return {...this.settings(),w:this.pins.map(pin=>[pin.frame,...pin.point])};
  }
  restore(view) {
    if(!view || typeof view!=="object") return;
    this.time.value=validNumber(view.t,0,0,1);
    PLANES.forEach((plane,i)=>this.controls[plane].value=validNumber(view.a?.[i],0,-180,180));
    el("projection-angle").value=validNumber(view.q,0,-90,90);
    el("projection-plane").value=["xw","yw","zw"].includes(view.p)?view.p:"xw";
    this.orbit=[validNumber(view.o?.[0],0,-20,20),validNumber(view.o?.[1],0,-1.3,1.3)];
    this.cameraMode=view.c==="locked"?"locked":"film";
    el("studio-zoom").value=validNumber(view.z,1,.55,2);
    el("studio-grid").checked=view.g!==false;
    el("studio-perspective").checked=view.v===true;
    el("projection-slice").checked=view.k===true;
    el("projection-slice-depth").value=validNumber(view.d,0,-100,100);
    el("studio-axis").value=Math.round(validNumber(view.n,3,0,3));
    el("studio-thickness").value=validNumber(view.h,.055,.005,.2);
    el("studio-isolate").checked=view.i===true;
    if(this.study.bodyTurns!==null) {
      el("studio-model-frame").value=view.b===true?"body":"lab";
      el("studio-model-angle").value=validNumber(view.j,0,-180,180);
    }
    this.layerMask=Math.round(validNumber(view.m,31,0,31));
    this.pins=Array.isArray(view.w)?view.w.slice(0,2).filter(row=>Array.isArray(row)&&row.length===5
      &&row.every(Number.isFinite)&&row[0]>=0&&row[0]<=299&&row.slice(1).every(x=>Math.abs(x)<=1.2))
      .map(([frame,...point])=>({frame:Math.round(frame),point})):[];
    this.labelPreset("");
    this.renderLayers();
    this.sectionControls();
  }
  paint() {
    if(!this.attached||this.pending) return;
    this.pending=true;
    requestAnimationFrame(this.draw);
  }
  orbitAndRotations(sample,settings) {
    const t=sample.frame/299*2*Math.PI;
    const angles=settings.a.map(x=>x*Math.PI/180);
    if(settings.c==="film") {
      angles[3]+=.26+.82*Math.sin(t+.15);
      angles[4]+=-.15+.48*Math.sin(t-.7);
      angles[5]+=.25+.73*Math.cos(t+.11);
    }
    angles[PLANES.indexOf(settings.p)]+=settings.q*Math.PI/180;
    const yaw=this.study.camera[0]+this.orbit[0]+(settings.c==="film"?.42*Math.sin(t-.42):0);
    const pitch=this.study.camera[1]+this.orbit[1]+(settings.c==="film"?.16*Math.sin(t+.87):0);
    return {rotations:planeRotations(angles), camera:moveCamera(yaw,pitch)};
  }
  modelTransform(frame,settings) {
    if(this.study.bodyTurns===null) return null;
    const angle=(settings.j/360-(settings.b ? this.study.bodyTurns*frame/299 : 0))*2*Math.PI;
    if(!angle) return null;
    const center=this.study.center.map(x=>x/this.study.radius);
    const rotations=[[0,1,Math.cos(angle),Math.sin(angle)],[2,3,Math.cos(angle),Math.sin(angle)]];
    return point=>rotatePoint(point.map((x,i)=>x+center[i]),rotations).map((x,i)=>x-center[i]);
  }
  draw() {
    this.pending=false;
    if(!this.attached||!this.frames) return;
    const sample=this.sample(), settings=this.settings();
    if(this.lastPaintFrame!==sample.frame) this.lastPaintFrame=sample.frame;
    const {camera,rotations}=this.orbitAndRotations(sample,settings);
    const shown=sample.traces.filter(trace=>settings.m&(1<<trace.ink));
    const place=this.modelTransform(sample.frame,settings);
    const base=shown.map(trace=>({...trace,source:trace.points,points:place?trace.points.map(place):trace.points}));
    const rotated=base.map(trace=>({...trace,
      points:trace.points.map(p=>rotatePoint(p,rotations))}));
    const sections=settings.k?sectionTraces(rotated,settings.n,settings.d/100,settings.h):[];
    const pins=this.pins.map(pin=>{
      const pinTransform=this.modelTransform(pin.frame,settings);
      const basePoint=pinTransform?pinTransform(pin.point):pin.point;
      return {base:basePoint,turned:rotatePoint(basePoint,rotations)};
    });
    const xy=moveCamera(.44,.91);
    const drop=([x,y])=>xy([x,y,0]);
    const fit=settings.z;
    this.paintPanel("3d",base,[],camera,settings,fit,pins.map(pin=>pin.base));
    this.paintPanel("4d",settings.k&&settings.i?[]:rotated,sections,camera,settings,fit,pins.map(pin=>pin.turned));
    this.paintPanel("2d",settings.k&&settings.i?[]:rotated,sections,drop,settings,fit,pins.map(pin=>pin.turned));
    motionText("projection-time-label",(sample.frame/30).toFixed(2)+" s");
    motionText("projection-angle-label",settings.q+"° offset");
    if(this.study.bodyTurns!==null) {
      const turn=this.study.bodyTurns*360*sample.frame/299;
      motionText("studio-model-angle-label",settings.j+"°");
      motionText("studio-model-state",
        `Lab turn ${turn.toFixed(1)}° in XY and ZW · ${settings.b?"body frame":"laboratory frame"}`);
      const [label,values]=sample.readout??["",{}];
      const measures=Object.entries(values).map(([name,value])=>`${name} ${value}`);
      motionText("studio-model-readout",measures.length?[label,...measures].join(" · "):"");
    }
    motionText("projection-slice-label",(settings.d/100).toFixed(2));
    for(let i=0;i<PLANES.length;i++) motionText("projection-"+PLANES[i]+"-label",settings.a[i]+"°");
    const sectionName=AXES[settings.n].toUpperCase()+"′";
    const marks=sections.reduce((sum,trace)=>sum+trace.points.length,0);
    const frameText=`Frame ${sample.frame+1} of 300 · ${this.frames.length} sampled frames`;
    const hint=settings.k?
      `${sectionName} section at ${(settings.d/100).toFixed(2)} · ${marks} marks · cloud half-width ${settings.h.toFixed(3)}`:
      frameText+" · click a sample to pin it across the three views";
    motionText("projection-status",hint);
    this.reportPins(pins);
  }

  paintPanel(name, traces, sections, camera, settings, zoom, pins) {
    const canvas=el("plot-"+name), ctx=canvas.getContext("2d");
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h||!ctx) return;
    const ratio=Math.min(devicePixelRatio||1,1.5);
    const width=Math.round(w*ratio),height=Math.round(h*ratio);
    if(canvas.width!==width) canvas.width=width;
    if(canvas.height!==height) canvas.height=height;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const light=ctx.createRadialGradient(w*.48,h*.43,3,w*.47,h*.49,Math.max(w,h)*.58);
    light.addColorStop(0,name==="2d"?"#1b3038":"#1c263b");
    light.addColorStop(1,"#080d17");
    ctx.fillStyle=light;
    ctx.fillRect(0,0,w,h);
    const radius=Math.min(w*.45,h*.45)*zoom;
    const screen=p=>{
      const [x,y,z]=camera(p);
      const depth=settings.v?3.4/(3.4-keep(z,-1.5,1.5)):1;
      return [w/2+radius*x*depth,h/2-radius*y*depth,z];
    };
    const stroke=points=>{
      ctx.beginPath();
      points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      ctx.stroke();
    };
    if(settings.g) {
      const floor=name==="2d"?0:-.78;
      ctx.globalAlpha=.4;ctx.strokeStyle="#58728d";ctx.lineWidth=.65;
      for(let k=0;k<=10;k++){
        const g=k*.2-1;
        stroke([[-1,g,floor],[1,g,floor]].map(screen));
        stroke([[g,-1,floor],[g,1,floor]].map(screen));
      }
    }
    const hits=[];
    for (const trace of traces) {
      const points=trace.points.map(screen);
      ctx.strokeStyle=ctx.fillStyle=this.study.palette[trace.ink];
      if(trace.mode==="line"&&points.length>1) {
        ctx.globalAlpha=trace.opacity*(sections.length?.4:.86);
        ctx.lineWidth=Math.max(.6,trace.weight*1.06);
        ctx.lineCap="round";
        stroke(points);
      } else {
        // Paint transparent point clouds back to front in a handful of depth buckets.
        for(let layer=0;layer<5;layer++) {
          ctx.beginPath();
          for(const [x,y,z] of points) {
            if(keep(Math.floor((z+1)*2.5),0,4)!==layer) continue;
            const size=Math.max(1,Math.min(4.5,trace.weight*.8))*(.86+.085*layer);
            ctx.moveTo(x+size,y);ctx.arc(x,y,size,0,Math.PI*2);
          }
          ctx.globalAlpha=trace.opacity*(sections.length?.28:.43+.125*layer);
          ctx.fill();
        }
      }
      if(trace.source) points.forEach(([x,y],index)=>hits.push({x,y,raw:trace.source[index]}));
    }
    for(const trace of sections) {
      ctx.fillStyle=this.study.palette[trace.ink];
      ctx.globalAlpha=.9;
      const size=Math.max(1.6,Math.min(4.2,trace.weight));
      ctx.beginPath();
      for(const p of trace.points) {
        const [x,y]=screen(p);
        ctx.moveTo(x+size,y);ctx.arc(x,y,size,0,Math.PI*2);
      }
      ctx.fill();
    }
    ctx.globalAlpha=1;
    if(pins.length>1) {
      ctx.strokeStyle="#d6ecff";
      ctx.lineWidth=1;
      ctx.setLineDash([4,4]);
      stroke(pins.map(screen));
      ctx.setLineDash([]);
    }
    pins.forEach((p,i)=>{
      const [x,y]=screen(p);
      ctx.strokeStyle=i?"#ffa894":"#d6ffff";
      ctx.fillStyle=ctx.strokeStyle;
      ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,6,0,Math.PI*2);ctx.stroke();
      ctx.font="12px system-ui";
      ctx.fillText(i?"B":"A",x+9,y-7);
    });
    this.hover.set(name,hits);
  }
  pick(name,event) {
    const box=event.currentTarget.getBoundingClientRect();
    let best=225,point;
    for(const item of this.hover.get(name)||[]) {
      const d=(event.clientX-box.left-item.x)**2+(event.clientY-box.top-item.y)**2;
      if(d<best) {best=d;point=item.raw}
    }
    if(!point) return;
    const frame=this.sample()?.frame;
    if(this.pins.length===2) this.pins=[];
    this.pins.push({point:point.slice(),frame});
    this.paint();
  }
  reportPins(turned) {
    if(!this.pins.length) {
      motionText("studio-point","Pin two source samples to measure what their projections hide.");
      return;
    }
    const f=n=>Number(n).toPrecision(4);
    const descriptions=this.pins.map((pin,i)=>{
      const source=pin.point.map((v,k)=>(v*this.study.radius+this.study.center[k])*this.study.scales[k]);
      return `${i?"B":"A"} at frame ${pin.frame+1} · ${source.map((v,k)=>this.study.axes[k]+" "+f(v)).join(" · ")}`;
    });
    if(turned.length===2) {
      const [a,b]=turned.map(pin=>pin.turned);
      descriptions.push(`Display distance · 4D ${f(distance(a,b,4))} · 3D shadow ${f(distance(a,b,3))} · 2D shadow ${f(distance(a,b,2))}`);
    }
    motionText("studio-point",descriptions.join("  |  "));
  }
  saveImage() {
    if(!this.attached||!this.frames) return;
    const output=document.createElement("canvas");
    output.width=1400;output.height=980;
    const ctx=output.getContext("2d");
    ctx.fillStyle="#0b101b";ctx.fillRect(0,0,1400,980);
    function panel(canvas,x,y,w,h) {
      const scale=Math.min(w/canvas.width,h/canvas.height);
      ctx.drawImage(canvas,x+(w-canvas.width*scale)/2,y+(h-canvas.height*scale)/2,
        canvas.width*scale,canvas.height*scale);
    }
    panel(el("plot-4d"),28,106,1344,480);
    panel(el("plot-2d"),28,610,660,292);
    panel(el("plot-3d"),712,610,660,292);
    ctx.fillStyle="#ecf6ff";ctx.font="42px Georgia";
    ctx.fillText(this.study.title,38,67,1320);
    ctx.fillStyle="#a1c4dc";ctx.font="17px system-ui";
    ctx.fillText("4D-to-3D projection",38,96);ctx.fillText("2D shadow",38,605);ctx.fillText("Spatial view",722,605);
    ctx.fillText(el("projection-status").textContent,38,934,1320);
    output.toBlob(blob=>{
      if(!blob)return;
      const uri=URL.createObjectURL(blob), link=motionNode("a");
      link.href=uri;
      link.download=this.study.id+"-projection.png";
      document.body.append(link);
      link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(uri),1500);
    },"image/png");
  }
}
