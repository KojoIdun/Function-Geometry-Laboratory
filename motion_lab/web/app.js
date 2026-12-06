"use strict";

const program=JSON.parse(el("motion-data").textContent);
const byId=new Map(program.studies.map(study=>[study.id,study]));
const routeById=new Map(program.routes.map(route=>[route.id,route]));
const video=el("film-video");
const instrument=new MotionStudio();
let active;
let category="All";
let studio=false;
let chosenRoute=program.routes[0];
let routeStep=0;
let lastHash=null;

function makeHash(study, mode, snapshot=null, route=null, step=0) {
  const params=new URLSearchParams();
  if(snapshot) params.set("v",JSON.stringify(snapshot));
  if(route) {params.set("route",route.id);params.set("step",String(step))}
  const suffix=params.toString();
  return `#${study.id}${mode?"/studio":""}${suffix?"?"+suffix:""}`;
}
function viewInfo() {
  const [path,params=""]=location.hash.slice(1).split("?");
  const [id,section]=path.split("/");
  if(!byId.has(id)) return null;
  const query=new URLSearchParams(params);
  let snapshot=null;
  try {snapshot=JSON.parse(query.get("v")??"null")} catch {}
  return {study:byId.get(id),studio:section==="studio",story:section==="story",snapshot,
    route:routeById.get(query.get("route")),step:Number.parseInt(query.get("step")??"0",10)};
}
function writeURL(study,mode, snapshot=null,route=null,step=0) {
  const hash=makeHash(study,mode,snapshot,route,step);
  if(location.hash!==hash) history.pushState(null,"",hash);
  lastHash=hash;
}
function setMode(mode,synchronize=false,{carry=false,snapshot=null}={}) {
  const wasStudio=studio;
  studio=mode;
  el("show-film").setAttribute("aria-pressed",String(!mode));
  el("show-projection").setAttribute("aria-pressed",String(mode));
  el("film-panel").hidden=mode;
  el("projection-panel").hidden=!mode;
  if(mode) {
    const from=synchronize&&active&&video.readyState>=1?video.currentTime:null;
    video.pause();
    instrument.open(active,{carry:carry||instrument.study===active,snapshot,from});
  } else {
    if(synchronize&&wasStudio&&video.readyState>=1) video.currentTime=instrument.seconds;
    instrument.close();
  }
}
function select(study,{mode=studio,play=false,carry=false,snapshot=null}={}) {
  const same=active===study;
  if(!same) {
    active=study;
    motionText("film-title",study.title);
    motionText("film-category",study.category);
    motionText("film-subtitle",study.subtitle);
    motionText("film-description",study.description);
    motionText("film-formula",study.formula);
    motionText("film-invariant",study.invariant);
    const gain=study.scales.every(n=>n===study.scales[0])?"":` · display scales ${study.scales.join(" / ")}`;
    motionText("film-axes",study.axes.join(" · ")+gain);
    const legend=el("film-legend");
    legend.hidden=!study.layerLabels.length;
    legend.replaceChildren(...study.layerLabels.map((name,i)=>{
      const item=motionNode("li",name);
      item.style.setProperty("--layer-ink",study.palette[i]);
      return item;
    }));
    video.pause();
    video.src=`films/${study.id}.mp4`;
    video.poster=`films/${study.id}.jpg`;
    video.setAttribute("aria-label",study.title+" · ten-second mathematical film");
    el("film-download").href=video.getAttribute("src");
    el("film-download").download=`${study.id}.mp4`;
    updateCardSelection();
    renderRelated();
    renderStory();
  }
  setMode(mode,false,{carry,snapshot});
  if(play&&!mode) video.play().catch(()=>{});
}
function renderStory() {
  const story=active.story;
  el("study-story").open=false;
  motionText("story-title",active.title);
  motionText("story-word-count",`${story.words} words`);
  const link=el("story-download");
  link.href=story.asset;
  link.download=active.id+"-story.md";
  el("story-body").replaceChildren(...story.sections.map(({title,paragraphs},i)=>{
    const section=motionNode("section");
    const heading=motionNode("h3",title);
    heading.id="essay-section-"+i;
    section.append(heading,...paragraphs.map(paragraph=>motionNode("p",paragraph)));
    return section;
  }));
  el("story-outline").replaceChildren(...story.sections.map(({title},i)=>{
    const anchor=motionNode("a",title);
    anchor.href="#essay-section-"+i;
    anchor.addEventListener("click",event=>{
      event.preventDefault();
      el("essay-section-"+i).scrollIntoView({block:"start"});
    });
    return anchor;
  }));
}
function openStory() {
  const story=el("study-story");
  story.open=true;
  story.scrollIntoView({block:"start"});
}
function runStudy(study,{mode=studio,play=false,carry=false,route=null,step=0,scroll=true}={}) {
  const snapshot=carry&&studio?instrument.settings():null;
  writeURL(study,mode,snapshot,route,step);
  select(study,{mode,play,carry,snapshot});
  if(scroll) el("main").scrollIntoView({block:"start"});
}
function updateCardSelection() {
  for(const card of el("gallery").querySelectorAll(".study-card")) {
    const selected=card.dataset.study===active?.id;
    card.classList.toggle("is-selected",selected);
    card.setAttribute("aria-pressed",String(selected));
  }
}
function renderGallery() {
  const query=el("study-search").value.trim().toLowerCase();
  const gallery=el("gallery");
  gallery.replaceChildren();
  const matches=program.studies.filter(study=>(category==="All"||study.category===category)&&
    (!query||`${study.title} ${study.subtitle} ${study.category} ${study.description} ${study.formula} ${study.story.sections.map(section=>section.title).join(" ")}`.toLowerCase().includes(query)));
  for(const study of matches) {
    const button=motionNode("button",undefined,"study-card");
    button.type="button";
    button.dataset.study=study.id;
    const image=motionNode("img",undefined,"card-image");
    image.alt="";
    image.loading="lazy";
    image.decoding="async";
    image.src=`films/${study.id}-art.jpg`;
    const content=motionNode("span",undefined,"card-content");
    content.append(motionNode("span",study.category+" · "+study.timing.seconds+" s","card-meta"),
      motionNode("strong",study.title));
    button.append(image,content);
    button.addEventListener("click",()=>runStudy(study,{play:!studio,carry:studio}));
    gallery.append(button);
  }
  if(!matches.length) gallery.append(motionNode("p","No studies match that search."));
  motionText("study-count",`${matches.length} of ${program.studies.length} studies`);
  updateCardSelection();
}
function renderFilters() {
  const labels=["All",...new Set(program.studies.map(study=>study.category))];
  const group=el("category-filters");
  for(const label of labels) {
    const button=motionNode("button",label,"filter-button");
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
function renderRelated() {
  const related=el("related-studies");
  related.replaceChildren();
  const links=program.links[active.id]??[];
  for(const link of links.slice(0,4)) {
    const study=byId.get(link.study);
    const item=motionNode("div",undefined,"related-study");
    const button=motionNode("button",study.title,"button secondary");
    button.type="button";
    button.addEventListener("click",()=>runStudy(study,{carry:studio}));
    item.append(button,motionNode("p",link.reason||link.title));
    related.append(item);
  }
}

function svg(tag,attrs={}) {
  const item=document.createElementNS("http://www.w3.org/2000/svg",tag);
  for(const [name,value] of Object.entries(attrs)) item.setAttribute(name,String(value));
  return item;
}
function routePositions(total) {
  return Array.from({length:total},(_,i)=>[
    78+i*(604/(total-1)), Math.round(95+31*Math.sin(i*1.6+.8))
  ]);
}
function routePressed(index,{enter=false}={}) {
  routeStep=keep(index,0,chosenRoute.steps.length-1);
  renderRoute();
  if(enter) {
    const step=chosenRoute.steps[routeStep];
    runStudy(byId.get(step.study),{mode:true,carry:studio,route:chosenRoute,step:routeStep,scroll:true});
  }
}
function renderRoute() {
  motionText("route-title",chosenRoute.title);
  motionText("route-description",chosenRoute.summary);
  const graph=el("route-graph");
  graph.setAttribute("viewBox","0 0 760 210");
  graph.setAttribute("role","group");
  graph.replaceChildren();
  const xy=routePositions(chosenRoute.steps.length);
  const background=svg("path",{d:xy.map(([x,y],i)=>i?`L ${x} ${y}`:`M ${x} ${y}`).join(" "),
    fill:"none",stroke:"#557e9f","stroke-width":2,"stroke-dasharray":"6 6"});
  graph.append(background);
  for(let i=0;i<xy.length;i++) {
    const [x,y]=xy[i];
    const step=chosenRoute.steps[i], study=byId.get(step.study);
    const group=svg("g", {role:"button",tabindex:0,"aria-label":`Stop ${i+1}, ${study.title}`,
      "aria-pressed":i===routeStep,class:"route-node"});
    const ring=svg("circle",{cx:x,cy:y,r:i===routeStep?29:24,
      fill:i===routeStep?"#163e54":"#142434",stroke:i===routeStep?"#b6f8ef":"#6a9eba","stroke-width":i===routeStep?2.3:1.2});
    const number=svg("text",{x,y:y+5,"text-anchor":"middle",fill:"#e6f3ff","font-family":"system-ui","font-size":14});
    number.textContent=String(i+1);
    const name=svg("text",{x,y:y+49,"text-anchor":"middle",fill:"#d5e8f2","font-family":"system-ui","font-size":11});
    name.textContent=step.label.length<=22?step.label:step.label.slice(0,20)+"…";
    group.append(ring,number,name);
    group.addEventListener("click",()=>routePressed(i,{enter:true}));
    group.addEventListener("keydown",event=>{
      if(event.key==="Enter"||event.code==="Space") {event.preventDefault();routePressed(i,{enter:true})}
    });
    graph.append(group);
  }
  const stops=el("route-stops");
  stops.replaceChildren();
  chosenRoute.steps.forEach((step,index)=>{
    const button=motionNode("button",step.label,"button secondary");
    button.type="button";
    button.setAttribute("aria-pressed",String(index===routeStep));
    button.addEventListener("click",()=>routePressed(index,{enter:true}));
    stops.append(button);
  });
  const step=chosenRoute.steps[routeStep];
  el("route-live").replaceChildren(motionNode("strong",byId.get(step.study).title),
    motionNode("p",step.observation),motionNode("p",step.action));
  el("route-prev").disabled=routeStep===0;
  el("route-next").disabled=routeStep===chosenRoute.steps.length-1;
}
function initRoutes() {
  const select=el("route-select");
  select.replaceChildren(...program.routes.map(route=>{
    const option=motionNode("option",route.title);
    option.value=route.id;
    return option;
  }));
  select.addEventListener("change",()=>{
    chosenRoute=routeById.get(select.value);
    routeStep=0;
    renderRoute();
  });
  el("route-prev").addEventListener("click",()=>routePressed(routeStep-1,{enter:true}));
  el("route-next").addEventListener("click",()=>routePressed(routeStep+1,{enter:true}));
  renderRoute();
}
function readLocation() {
  if(lastHash===location.hash) return;
  lastHash=location.hash;
  const entry=viewInfo();
  if(!entry&&active) return;
  if(entry?.route) {
    chosenRoute=entry.route;
    routeStep=keep(Number.isFinite(entry.step)?entry.step:0,0,chosenRoute.steps.length-1);
    el("route-select").value=chosenRoute.id;
    renderRoute();
  }
  select(entry?.study??byId.get(program.starting),{mode:entry?.studio??false,snapshot:entry?.snapshot});
  if(entry?.story) requestAnimationFrame(openStory);
}
async function copyView() {
  if(!studio) return;
  const address=new URL(location.href);
  address.hash=makeHash(active,true,instrument.exportView());
  const button=el("studio-copy-view");
  const share=address.toString();
  button.dataset.url=share;
  try {
    await navigator.clipboard.writeText(share);
    motionText("studio-copy-view","View link copied");
  } catch {
    // Provide a visible selectable link even under clipboard-denial policies.
    const existing=el("studio-share-link");
    if(existing) existing.remove();
    const control=motionNode("input");
    control.id="studio-share-link";
    control.type="url";
    control.readOnly=true;
    control.value=share;
    control.setAttribute("aria-label","Shareable projection URL");
    button.after(control);
    control.focus();
    control.select();
  }
  setTimeout(()=>motionText("studio-copy-view","Copy view link"),2200);
}

el("show-film").addEventListener("click",()=>{if(studio){writeURL(active,false);setMode(false,true)}});
el("show-projection").addEventListener("click",()=>{if(!studio){writeURL(active,true);setMode(true,true)}});
el("film-replay").addEventListener("click",()=>{
  video.currentTime=0;
  video.play().catch(()=>{});
});
el("study-search").addEventListener("input",renderGallery);
el("open-story").addEventListener("click",openStory);
el("story-studio").addEventListener("click",()=>{
  if(!studio) {
    writeURL(active,true);
    setMode(true,true);
  }
  el("main").scrollIntoView({block:"start"});
});
el("studio-copy-view").addEventListener("click",copyView);
window.addEventListener("hashchange",readLocation);
enableOfflineBundle(el("offline-download"),program.studies);
renderFilters();
renderGallery();
initRoutes();
readLocation();
