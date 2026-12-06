import { mkdir, rename } from "node:fs/promises";
import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { isMainThread, workerData, Worker } from "node:worker_threads";
import path from "node:path";
import { createCanvas } from "@napi-rs/canvas";
import { studyById, studies } from "./catalog.mjs";
import { coordinateNames, coordinateScale, drawFilmFrame } from "./display.mjs";

const WIDTH = 1280, HEIGHT = 720, FRAME_COUNT = 300;

function verifyVideo(file) {
  const stdout = execFileSync("ffprobe", [
    "-v","error","-select_streams","v:0","-show_entries",
    "stream=codec_name,pix_fmt,width,height,r_frame_rate,avg_frame_rate,duration,nb_frames",
    "-of","json",file
  ], {encoding:"utf8"});
  const [stream] = JSON.parse(stdout).streams;
  if (stream.codec_name !== "h264" || stream.pix_fmt !== "yuv420p" ||
      stream.width !== WIDTH || stream.height !== HEIGHT ||
      stream.r_frame_rate !== "30/1" || stream.avg_frame_rate !== "30/1" ||
      Number(stream.duration) !== 10 || Number(stream.nb_frames) !== FRAME_COUNT) {
    throw new Error(file + " has invalid film metadata " + JSON.stringify(stream));
  }
}

async function film(study, output, q, mode) {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext("2d");
  const name = path.join(output,study.id + ".mp4");
  const partial = name + ".partial.mp4";
  const ffmpeg = spawn("ffmpeg", [
    "-hide_banner","-loglevel","error","-y","-f","rawvideo","-pixel_format","rgba",
    "-video_size",WIDTH+"x"+HEIGHT,"-framerate","30","-i","-","-an",
    "-filter_threads","1","-threads","1","-c:v","libx264","-preset","veryfast",
    "-crf","23","-pix_fmt","yuv420p","-movflags","+faststart",partial
  ], {stdio:["pipe","ignore","inherit"]});
  const done = once(ffmpeg,"exit");
  const axes = coordinateNames(study);
  const first = study.sample(0,q);
  const middle = study.sample(.5,q);
  const last = study.sample(1,q);
  const labels = new Set([...first,...middle,...last].map(item=>String(item.id))
    .concat((study.conditionalIds ?? []).map(String)));
  const scene = {
    axes, order: axes.map((_,i)=>i), mode, slots:[...labels],
    scale:coordinateScale(study),
    pins:[], trails:[], ghost:false, reference:[], showLabels:true, emphasized:-1,
  };
  for(let index=0;index<FRAME_COUNT;index++) {
    scene.samples=study.sample(index/(FRAME_COUNT-1),q).map(item=>({...item,id:String(item.id)}));
    drawFilmFrame(ctx,WIDTH,HEIGHT,study,scene,index);
    const rgba = ctx.getImageData(0,0,WIDTH,HEIGHT).data;
    if(!ffmpeg.stdin.write(Buffer.from(rgba.buffer,rgba.byteOffset,rgba.byteLength)))
      await once(ffmpeg.stdin,"drain");
  }
  ffmpeg.stdin.end();
  const [code] = await done;
  if(code!==0) throw new Error("ffmpeg failed for " + study.id);
  verifyVideo(partial);
  await rename(partial,name);
  console.log("Verified film " + study.id);
}

async function main() {
  if(process.argv.includes("--list")){
    for(const study of studies) console.log(study.id + "  " + study.title);
    return;
  }
  const option = (name, fallback) => process.argv.includes(name) ?
    process.argv[process.argv.indexOf(name)+1] : fallback;
  const specific = option("--study");
  const ids = process.argv.includes("--all") ? studies.map(study=>study.id) : specific ? [specific] : [];
  if(!ids.length || ids.some(id=>!studyById.has(id)))
    throw new Error("Use --list, --study STUDY_ID, or --all");
  const jobs = Number(option("--jobs","3")), q = Number(option("--parameter",".5"));
  const mode = option("--mode","glyph");
  if(!Number.isInteger(jobs)||jobs<1||jobs>8||!(q>=0&&q<=1)||!["glyph","weave"].includes(mode))
    throw new Error("Expected 1–8 jobs, a parameter from 0 to 1, and mode glyph or weave");
  const output = path.resolve(option("--output","movies"));
  await mkdir(output,{recursive:true});
  const queues = Array.from({length:Math.min(jobs,ids.length)},()=>[]);
  ids.forEach((id,index)=>queues[index%queues.length].push(id));
  await Promise.all(queues.map(queue=>new Promise((resolve,reject)=>{
    const worker = new Worker(new URL(import.meta.url),{workerData:{queue,output,q,mode}});
    worker.once("error",reject);
    worker.once("exit",code=>code===0?resolve():reject(new Error("Film worker exited "+code)));
  })));
}
if(isMainThread) await main();
else for(const id of workerData.queue)
  await film(studyById.get(id),workerData.output,workerData.q,workerData.mode);
