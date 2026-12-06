"use strict";

const program = JSON.parse(document.getElementById("motion-data").textContent);
const byId = new Map(program.studies.map(study => [study.id, study]));
const el = name => document.getElementById(name);
const video = el("film-video");
const views = ["2d","3d","4d"];
const time = el("projection-time");
const angle = el("projection-angle");
const plane = el("projection-plane");
const slice = el("projection-slice");
const sliceDepth = el("projection-slice-depth");
const fps = 30;
let active;
let category = "All";
let studio = false;
let currentSample = null;
let pending = false;
let orbit = [0,0];
let gesture = null;

function make(tag,text,cls) {
  const node = document.createElement(tag);
  if(text!==undefined) node.textContent=text;
  if(cls) node.className=cls;
  return node;
}
function set(name,value) {el(name).textContent=value}
function viewInfo() {
  const [id,section] = location.hash.slice(1).split("/");
  return {chosen: byId.get(id) ?? byId.get(program.starting), studio: section==="studio"};
}
function url(study, mode=studio) {
  history.pushState(null,"",`#${study.id}${mode?"/studio":""}`);
}
function updateView(mode, synchronize=true) {
  studio=mode;
  el("show-film").setAttribute("aria-pressed",String(!mode));
  el("show-projection").setAttribute("aria-pressed",String(mode));
  el("film-panel").hidden=mode;
  el("projection-panel").hidden=!mode;
  if(mode) {
    if(synchronize && video.currentTime>0) time.value=Math.min(1,video.currentTime/(299/fps));
    video.pause();
    requestDraw();
  } else if(synchronize && video.readyState>=1) {
    video.currentTime=Number(time.value)*299/fps;
  }
}
function select(study,{play=false}={}) {
  if(active===study) {
    if(play&&!studio) video.play().catch(()=>{});
    return;
  }
  active=study;
  currentSample=null;
  time.value=0;
  resetCamera();
  set("film-title",study.title);
  set("film-category",study.category);
  set("film-subtitle",study.subtitle);
  set("film-description",study.description);
  set("film-formula",study.formula);
  set("film-invariant",study.invariant);
  const gain=study.scales.every(n=>n===study.scales[0])?"":` · display scales ${study.scales.join(" / ")}`;
  set("film-axes",study.axes.join(" · ")+gain);
  video.pause();
  video.src=`films/${study.id}.mp4`;
  video.poster=`films/${study.id}.jpg`;
  video.setAttribute("aria-label",study.title+" · ten-second mathematical film");
  el("film-download").href=video.getAttribute("src");
  el("film-download").download=`${study.id}.mp4`;
  updateCardSelection();
  if(studio) requestDraw();
  if(play&&!studio) video.play().catch(()=>{});
}
function updateCardSelection() {
  for(const card of el("gallery").querySelectorAll(".study-card")) {
    const selected=card.dataset.study===active?.id;
    card.classList.toggle("is-selected",selected);
    card.setAttribute("aria-pressed",String(selected));
  }
}
function renderGallery() {
  const gallery=el("gallery");
  gallery.replaceChildren();
  for(const study of program.studies) {
    if(category!=="All" && study.category!==category) continue;
    const button=make("button",undefined,"study-card");
    button.type="button";
    button.dataset.study=study.id;
    const image=make("img",undefined,"card-image");
    image.alt="";
    image.loading="lazy";
    image.decoding="async";
    image.src=`films/${study.id}-art.jpg`;
    const content=make("span",undefined,"card-content");
    content.append(make("span",study.category+" · "+study.timing.seconds+" s","card-meta"),
      make("strong",study.title));
    button.append(image,content);
    button.addEventListener("click",()=>{
      url(study);
      select(study,{play:!studio});
      el("main").scrollIntoView({block:"start"});
    });
    gallery.append(button);
  }
  updateCardSelection();
}
function renderFilters() {
  const labels=["All",...new Set(program.studies.map(study=>study.category))];
  const group=el("category-filters");
  for(const label of labels) {
    const button=make("button",label,"filter-button");
    button.type="button";
    button.setAttribute("aria-pressed",String(label===category));
    button.addEventListener("click",()=>{
      category=label;
      for(const item of group.children) item.setAttribute("aria-pressed",String(item===button));
      renderGallery();
    });
    group.append(button);
  }
}

function resetCamera() {
  angle.value=0;
  plane.value="xw";
  orbit=[0,0];
  slice.checked=false;
  sliceDepth.value=0;
  sliceDepth.disabled=true;
  requestDraw();
}
function sceneSample() {
  const desired=Number(time.value)*299;
  const sample=active.studio.reduce((prev,next)=>Math.abs(next[0]-desired)<Math.abs(prev[0]-desired)?next:prev);
  if(currentSample?.frame===sample[0]) return currentSample;
  const traces=sample[1].map(([ink,mode,weight,opacity,packed])=>{
    const bytes=Uint8Array.from(atob(packed),value=>value.charCodeAt(0));
    const data=new DataView(bytes.buffer);
    const points=[];
    for(let i=0;i<bytes.length;i+=8) {
      points.push([0,2,4,6].map(j=>data.getInt16(i+j,true)/28000));
    }
    return {ink,mode,weight,opacity,points};
  });
  currentSample={frame:sample[0],traces};
  return currentSample;
}
function pose(phase) {
  const t=phase*2*Math.PI;
  const angles=[.26+.82*Math.sin(t+.15),-.15+.48*Math.sin(t-.7),.25+.73*Math.cos(t+.11)];
  angles[{xw:0,yw:1,zw:2}[plane.value]]+=Number(angle.value)*Math.PI/180;
  return {
    yaw:active.camera[0]+.42*Math.sin(t-.42)+orbit[0],
    pitch:active.camera[1]+.16*Math.sin(t+.87)+orbit[1],
    angles,
  };
}
function rotate(points, angles) {
  const rotations=angles.map(r=>[Math.cos(r),Math.sin(r)]);
  return points.map(source=>{
    const p=source.slice();
    rotations.forEach(([c,s],i)=>{
      const x=p[i],w=p[3];
      p[i]=x*c-w*s;
      p[3]=x*s+w*c;
    });
    return p;
  });
}
function camera(yaw,pitch) {
  const c=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  return ([x,y,z])=>{
    const depth=x*s+y*c;
    return [x*c-y*s,z*cp+depth*sp,depth*cp-z*sp];
  };
}
function planeSection(traces, level) {
  const surviving=[];
  for(const trace of traces) {
    let points=[];
    if(trace.mode==="points") {
      points=trace.points.filter(point=>Math.abs(point[3]-level)<=.055);
    } else {
      for(let i=1;i<trace.points.length;i++) {
        const a=trace.points[i-1],b=trace.points[i];
        const d0=a[3]-level,d1=b[3]-level;
        if(Math.abs(d0)<1e-8 && Math.abs(d1)<1e-8) points.push(a,b);
        else if((d0<=0&&d1>=0)||(d1<=0&&d0>=0)) {
          const t=d0/(d0-d1);
          points.push([0,1,2].map(k=>a[k]+t*(b[k]-a[k])).concat(level));
        }
      }
    }
    if(points.length) surviving.push({...trace,points,mode:"points",weight:Math.max(1,trace.weight)});
  }
  return surviving;
}
function draw(canvas,traces,toCamera,shadow) {
  const ctx=canvas.getContext("2d");
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h||!ctx) return;
  const dpr=Math.min(window.devicePixelRatio||1,1.5);
  const size=[Math.round(w*dpr),Math.round(h*dpr)];
  if(canvas.width!==size[0]) canvas.width=size[0];
  if(canvas.height!==size[1]) canvas.height=size[1];
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,w,h);
  const light=ctx.createRadialGradient(w*.5,h*.44,2,w*.5,h*.5,Math.max(w,h)*.55);
  light.addColorStop(0,shadow?"#16232b":"#16202b");
  light.addColorStop(1,"#090d12");
  ctx.fillStyle=light;
  ctx.fillRect(0,0,w,h);
  const radius=Math.min(w*.46,h*.43), center=[w/2,h*.5];
  const screen=p=>{
    const [x,y,z]=toCamera(p);
    return [center[0]+radius*x,center[1]-radius*y,z];
  };
  const stroke=(points)=>{
    ctx.beginPath();
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.stroke();
  };
  // The oblique grid is a display plane in 3D even for the two-coordinate shadow.
  const floor=shadow?0:-.78;
  ctx.globalAlpha=.34;
  ctx.strokeStyle=shadow?"#4c7898":"#4b6277";
  ctx.lineWidth=.7;
  for(let g=-1;g<=1.001;g+=.2) {
    stroke([[-1,g,floor],[1,g,floor]].map(screen));
    stroke([[g,-1,floor],[g,1,floor]].map(screen));
  }
  ctx.globalAlpha=1;
  const plotted=traces.map(trace=>({...trace,screen:trace.points.map(screen)}));
  for(const trace of plotted) {
    const ink=program.inks[trace.ink],points=trace.screen;
    ctx.strokeStyle=ctx.fillStyle=ink;
    if(trace.mode==="line"&&points.length>1) {
      ctx.globalAlpha=trace.opacity*.82;
      ctx.lineWidth=Math.max(.55,trace.weight*.9);
      ctx.lineCap="round";
      stroke(points);
    } else {
      // Batched depth buckets give a controlled depth cue without a draw call per sample.
      for(let layer=0;layer<4;layer++) {
        ctx.beginPath();
        for(const [x,y,z] of points) {
          if(Math.min(3,Math.max(0,Math.floor((z+1)*2)))!==layer) continue;
          const r=Math.max(1,Math.min(4.2,trace.weight*.84))*(.8+.1*layer);
          ctx.moveTo(x+r,y);
          ctx.arc(x,y,r,0,2*Math.PI);
        }
        ctx.globalAlpha=trace.opacity*(.35+.18*layer);
        ctx.fill();
      }
    }
  }
  ctx.globalAlpha=1;
}
function drawStudio() {
  pending=false;
  if(!studio||!active) return;
  const sample=sceneSample();
  const phase=sample.frame/299;
  const view=pose(phase);
  const turned=sample.traces.map(trace=>({...trace,points:rotate(trace.points,view.angles)}));
  const sectionLevel=Number(sliceDepth.value)/100;
  const shown=slice.checked?planeSection(turned,sectionLevel):turned;
  const mainCamera=camera(view.yaw,view.pitch);
  const shadowCamera=camera(.45,.93);
  draw(el("plot-4d"),shown,mainCamera,false);
  draw(el("plot-3d"),sample.traces,mainCamera,false);
  draw(el("plot-2d"),shown,([x,y])=>shadowCamera([x,y,0]),true);
  set("projection-time-label",(sample.frame/fps).toFixed(2)+" s");
  set("projection-angle-label",Number(angle.value)+"° offset");
  set("projection-slice-label",sectionLevel.toFixed(2));
  const summary=slice.checked?
    `W′ section at ${sectionLevel.toFixed(2)} · ${shown.reduce((sum,x)=>sum+x.points.length,0)} marks. Line intersections use sampled segments. Clouds use a ±0.055 slab.`:
    `Frame ${sample.frame+1} of 300. The upper view tilts in four-space. The spatial view and oblique shadow use the same sampled source.`;
  set("projection-status",summary);
}
function requestDraw() {
  if(!studio||pending) return;
  pending=true;
  requestAnimationFrame(drawStudio);
}
function readLocation() {
  const entry=viewInfo();
  select(entry.chosen);
  updateView(entry.studio,false);
}

el("show-film").addEventListener("click",()=>{if(studio){url(active,false);updateView(false)}});
el("show-projection").addEventListener("click",()=>{if(!studio){url(active,true);updateView(true)}});
el("film-replay").addEventListener("click",()=>{
  video.currentTime=0;
  video.play().catch(()=>{});
});
el("projection-reset").addEventListener("click",resetCamera);
for(const input of [time,angle,plane,sliceDepth]) input.addEventListener("input",requestDraw);
slice.addEventListener("change",()=>{
  sliceDepth.disabled=!slice.checked;
  requestDraw();
});
const measure=new ResizeObserver(requestDraw);
for(const name of views) {
  const canvas=el("plot-"+name);
  measure.observe(canvas);
  if(name==="2d") continue;
  canvas.addEventListener("pointerdown",event=>{
    if(event.button!==0) return;
    gesture={canvas,x:event.clientX,y:event.clientY,yaw:orbit[0],pitch:orbit[1]};
    canvas.setPointerCapture(event.pointerId);
    canvas.classList.add("is-dragging");
  });
  canvas.addEventListener("pointermove",event=>{
    if(gesture?.canvas!==canvas) return;
    orbit=[gesture.yaw+(event.clientX-gesture.x)*.009,
      Math.max(-1.3,Math.min(1.3,gesture.pitch+(event.clientY-gesture.y)*.009))];
    requestDraw();
  });
  for(const type of ["pointerup","pointercancel","lostpointercapture"]) canvas.addEventListener(type,()=>{
    if(gesture?.canvas===canvas) gesture=null;
    canvas.classList.remove("is-dragging");
  });
}
window.addEventListener("hashchange",readLocation);
enableOfflineBundle(el("offline-download"),program.studies);
renderFilters();
renderGallery();
readLocation();
