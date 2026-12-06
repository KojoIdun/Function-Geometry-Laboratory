const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { execFileSync } = require("node:child_process");
const { chromium } = require("playwright");

async function main() {
  const browser = await chromium.launch({ executablePath:process.env.CHROMIUM_PATH ?? "/usr/bin/chromium",args:["--no-sandbox"] });
  try {
    const page=await browser.newPage({viewport:{width:1440,height:1000},acceptDownloads:true});
    const errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    const address="http://localhost:5185";
    const html=readFileSync(resolve(__dirname,"dist/index.html"),"utf8");
    await page.route("**/*",async route=>{
      const url=new URL(route.request().url());
      if(url.origin!==address) return route.abort();
      if(url.pathname.endsWith(".md")) return route.fulfill({contentType:"text/markdown",body:""});
      if(/^\/films\/[a-z0-9-]+\.mp4$/.test(url.pathname)) {
        const bytes=readFileSync(resolve(__dirname,"dist"+url.pathname));
        const request=route.request().headers().range;
        if (request) {
          const [,a,b] = /^bytes=(\d+)-(\d*)$/.exec(request) ?? [];
          const start = Number(a), end = b ? Math.min(Number(b),bytes.length-1) : bytes.length-1;
          if (Number.isFinite(start)) return route.fulfill({status:206,contentType:"video/mp4",
            headers:{"Content-Range":"bytes "+start+"-"+end+"/"+bytes.length,"Accept-Ranges":"bytes"},
            body:bytes.subarray(start,end+1)});
        }
        return route.fulfill({contentType:"video/mp4",body:bytes});
      }
      return route.fulfill({contentType:"text/html; charset=utf-8",body:html});
    });
    const text=id=>page.locator("#"+id).innerText();
    const nextPaint=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const canvasImage=()=>page.locator("#field").evaluate(canvas=>canvas.toDataURL("image/png"));
    async function input(id,value) {
      await page.locator("#"+id).evaluate((control,newValue)=>{
        control.value=newValue;
        control.dispatchEvent(new Event("input",{bubbles:true}));
      },String(value));
      await nextPaint();
    }
    await page.goto(address+"/index.html");
    await page.locator("#axis-key .axis-swatch").first().waitFor();
    assert.equal(await page.locator(".card").count(),100);
    assert.equal(await text("study-title"),"Two dual shells exchange strength");
    assert.equal(await page.locator("#axis-key .axis-swatch").count(),4);
    if (await page.locator("#film-player").isVisible()) {
      assert.equal(await page.locator("#packaged-film").getAttribute("src"),null);
      await page.locator("#film-player summary").click();
      await page.locator("#packaged-film").evaluate(video=>video.load());
      await page.waitForFunction(()=>document.getElementById("packaged-film").duration===10);
      assert.match(await page.locator("#packaged-film-download").getAttribute("href"),/dual-shell-balance\.mp4$/);
      await page.locator("#film-player summary").click();
    }
    await page.getByRole("button",{name:"Exact quarter phase",exact:true}).click();
    await nextPaint();
    let image=await canvasImage();
    await page.getByRole("button",{name:"Exact three-quarter phase",exact:true}).click();
    await nextPaint();
    assert.notEqual(image,await canvasImage());
    assert.ok(Number(await text("distance-change"))>0);
    await page.locator("#witness-select").click();
    await nextPaint();
    assert.equal(await page.locator("#pin-list .pin").count(),2);
    const measured=await text("pin-list");
    const distance=await text("distance-change");
    await page.locator("#focus-pins").click();
    await nextPaint();
    assert.equal(await page.locator("#focus-pins").getAttribute("aria-pressed"),"true");
    assert.equal(await text("distance-change"),distance);
    await page.locator("#focus-pins").click();
    await page.getByRole("button",{name:"Weave",exact:true}).click();
    await nextPaint();
    assert.equal(await text("pin-list"),measured);
    assert.equal(await text("distance-change"),distance);
    await page.getByText("Display controls",{exact:true}).click();
    await page.locator("#coordinate-order button").last().click();
    await input("scale",.7);
    assert.equal(await text("pin-list"),measured);
    assert.equal(await text("distance-change"),distance);
    if(process.env.SCREENSHOT) await page.screenshot({path:process.env.SCREENSHOT});

    await page.locator("#capture").click();
    await nextPaint();
    assert.equal(await text("distance-change"),"0");
    await input("secondary",.82);
    assert.ok(Number(await text("distance-change"))>0);
    await page.locator("#copy-state").click();
    const saved=await page.locator("#copy-state").getAttribute("data-url");
    assert.match(saved,/study=dual-shell-balance/);
    await page.goto(saved);
    await nextPaint();
    assert.equal(await page.locator("#exact-phase").inputValue(),"0.75");
    assert.equal(await page.locator("#secondary").inputValue(),"0.82");
    assert.match(await text("reference-readout"),/exact phase 0\.75 · parameter 0\.50/);
    assert.equal(await page.locator("#pin-list .pin").count(),2);
    assert.equal(await page.locator('[data-mode="weave"]').getAttribute("aria-pressed"),"true");

    await page.locator("#comparison-select").selectOption("0");
    await page.locator("#comparison-stops button").first().click();
    await page.getByRole("button",{name:"Exact middle phase",exact:true}).click();
    await nextPaint();
    const exact = await text("study-metrics");
    assert.match(exact,/Orthogonal symmetries\s*32/);
    assert.equal(await text("frame-readout"),"Exact phase 0.5");
    await page.locator("#next-frame").click();
    await nextPaint();
    assert.equal(await page.locator("#exact-phase").inputValue(),"");
    assert.match(await text("study-metrics"),/Orthogonal symmetries\s*16/);

    await page.locator("#dimensions").selectOption("5");
    const five=page.locator(".card");
    assert.ok(await five.count()>20&&await five.count()<80);
    await page.locator('[data-study="bend-four-sheet-five-space"]').click();
    await nextPaint();
    assert.equal(await page.locator("#axis-key .axis-swatch").count(),5);
    await page.locator("#pin-select").click();
    await nextPaint();
    assert.equal(await page.locator("#pin-list dt").count(),5);
    await page.locator("#play").click();
    await page.waitForFunction(()=>Number(document.querySelector("#timeline").value)>=2);
    await page.locator("#play").click();
    const pngEvent=page.waitForEvent("download");
    await page.locator("#image-download").click();
    const png=await pngEvent;
    assert.equal(readFileSync(await png.path()).subarray(1,4).toString(),"PNG");

    for (const width of [320,768,1440]) {
      await page.setViewportSize({width,height:960});
      await nextPaint();
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),
        "horizontal overflow at "+width);
    }

    const h264=await page.evaluate(async ()=>{
      if(!window.VideoEncoder) return false;
      const config={codec:"avc1.42001f",width:1280,height:720,framerate:30,bitrate:3900000,avc:{format:"avc"}};
      try{return (await VideoEncoder.isConfigSupported(config)).supported;}
      catch{return false;}
    });
    if(process.env.CHECK_BROWSER_MP4){
      assert.equal(h264,true,"headless browser has no WebCodecs H.264 encoder");
      const mp4Event=page.waitForEvent("download",{timeout:120000});
      await page.locator("#film-download").click();
      const mp4=await mp4Event;
      const [stream]=JSON.parse(execFileSync("ffprobe",["-v","error","-show_streams","-of","json",await mp4.path()],{encoding:"utf8"})).streams;
      assert.equal(stream.codec_name,"h264");
      assert.equal(Number(stream.duration),10);
      assert.equal(stream.avg_frame_rate,"30/1");
      assert.equal(Number(stream.nb_frames),300);
    }

    assert.deepEqual(errors,[]);
    console.log("Verified catalogue, exact symmetry event, true model change, fixed all-coordinate displays, phase carry, references, pins, share links, playback, PNG and responsive layout.");
    console.log("Browser H.264 encoder "+(h264?"available":"unavailable")+(process.env.CHECK_BROWSER_MP4?"; exported MP4 verified.":"."));
  } finally {await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
