"use strict";

const crcTable=Uint32Array.from({length:256},(_,initial)=>{
  let c=initial;
  for(let bit=0;bit<8;bit++) c=(c>>>1)^((c&1)?0xedb88320:0);
  return c;
});
function crc(bytes) {
  let c=0xffffffff;
  for(const byte of bytes) c=(c>>>8)^crcTable[(c^byte)&255];
  return (c^0xffffffff)>>>0;
}
function zipHeader(length,signature) {
  const data=new Uint8Array(length);
  const view=new DataView(data.buffer);
  view.setUint32(0,signature,true);
  return [data,view];
}

/** Store already compressed movie data and the small viewer as a single offline ZIP. */
function makeOfflineZip(files) {
  const content=[], directory=[];
  let offset=0,directorySize=0;
  const encoder=new TextEncoder();
  for(const {name,bytes} of files) {
    const label=encoder.encode(name);
    const sum=crc(bytes);
    const [local,l]=zipHeader(30,0x04034b50);
    l.setUint16(4,20,true);
    l.setUint16(12,33,true);
    l.setUint32(14,sum,true);
    l.setUint32(18,bytes.length,true);
    l.setUint32(22,bytes.length,true);
    l.setUint16(26,label.length,true);
    content.push(local,label,bytes);

    const [central,d]=zipHeader(46,0x02014b50);
    d.setUint16(4,20,true);
    d.setUint16(6,20,true);
    d.setUint16(14,33,true);
    d.setUint32(16,sum,true);
    d.setUint32(20,bytes.length,true);
    d.setUint32(24,bytes.length,true);
    d.setUint16(28,label.length,true);
    d.setUint32(42,offset,true);
    directory.push(central,label);
    directorySize+=central.length+label.length;
    offset+=local.length+label.length+bytes.length;
  }
  const [end,e]=zipHeader(22,0x06054b50);
  e.setUint16(8,files.length,true);
  e.setUint16(10,files.length,true);
  e.setUint32(12,directorySize,true);
  e.setUint32(16,offset,true);
  return new Blob([...content,...directory,end],{type:"application/zip"});
}

function enableOfflineBundle(control,studies) {
  if(location.protocol==="file:") {control.hidden=true;return}
  let working=false;
  control.addEventListener("click",async event=>{
    event.preventDefault();
    if(working) return;
    working=true;
    control.setAttribute("aria-busy","true");
    const name="Hyperspace Motion Lab/";
    const paths=["index.html","DESIGN.md","WORKLOG.md","ROUTES.md","STORIES.md","timing.json",
      ...studies.flatMap(s=>[s.studio,s.story.asset,...[".mp4",".jpg","-art.jpg"].map(suffix=>`films/${s.id}${suffix}`)])];
    const files=[];
    let loaded=0;
    try {
      control.textContent=`Preparing bundle 0/${paths.length}`;
      // Small batches limit file and network pressure on older laptops.
      for(let i=0;i<paths.length;i+=3) {
        const batch=await Promise.all(paths.slice(i,i+3).map(async path=>{
          const response=await fetch(new URL(path,location.href));
          if(!response.ok) throw new Error(`Unable to download ${path}`);
          const bytes=new Uint8Array(await response.arrayBuffer());
          control.textContent=`Preparing bundle ${++loaded}/${paths.length}`;
          return {name:name+path,bytes};
        }));
        files.push(...batch);
      }
      files.push({name:name+"START.txt",bytes:new TextEncoder().encode(
        "Open index.html in Safari, Chrome, or Firefox. Keep the films directory beside it.\n")});
      const uri=URL.createObjectURL(makeOfflineZip(files));
      const download=document.createElement("a");
      download.href=uri;
      download.download="hyperspace-motion-lab-offline.zip";
      document.body.append(download);
      download.click();
      download.remove();
      setTimeout(()=>URL.revokeObjectURL(uri),60000);
      control.textContent="Offline bundle";
    } catch(error) {
      control.textContent="Retry offline bundle";
      control.title=error.message;
    } finally {
      control.removeAttribute("aria-busy");
      working=false;
    }
  });
}
