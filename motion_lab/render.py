"""Render the linked mathematical views to a self-contained H.264 film."""

from __future__ import annotations

from dataclasses import dataclass, replace
from functools import lru_cache
from pathlib import Path
from tempfile import TemporaryDirectory
import math
import re
import subprocess

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from .scene import Study, bounds, palette, pose, project


FPS = 30
FRAME_COUNT = 300
BASE_WIDTH = 1280
BASE_HEIGHT = 720

WHITE = (237, 242, 252)
SUBTLE = (159, 180, 207)
QUIET = (114, 139, 177)
PROBE = (255, 238, 185)
LABEL = (127, 214, 225)
ATMOSPHERES = {
    "functions": ((7,23,34),(28,5,31)),
    "spacetime": ((4,22,27),(19,9,31)),
    "topology": ((16,13,38),(28,5,29)),
    "dynamics": ((6,21,33),(34,13,9)),
    "fields and clouds": ((5,26,37),(24,8,32)),
    "polytopes": ((8,21,42),(26,9,25)),
    "geometry": ((9,25,29),(22,8,35)),
    "complex symmetry": ((17,20,37),(29,6,29)),
}
FONTS = {
    "title": (
        "/usr/share/fonts/opentype/urw-base35/P052-Roman.otf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
    ),
    "sans": (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ),
    "mono": (
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
    ),
}


@dataclass(frozen=True)
class Pane:
    """A camera and its physical placement on the film canvas."""

    view: str
    number: str
    name: str
    operation: str
    left: float
    top: float
    right: float
    bottom: float
    magnification: float = 1.

    @property
    def rectangle(self):
        return self.left, self.top, self.right, self.bottom

    @property
    def main(self):
        return self.view == "four"

    def screen(self, points):
        """Keep one uniform display scale in both pixel directions."""
        room_width = self.right - self.left
        room_height = self.bottom - self.top
        graph_height = room_height - (61 if self.main else 43)
        radius = min(room_width * .36, graph_height * .405)*self.magnification
        center = np.array([(self.left+self.right)/2, self.top + (room_height + 35)/2])
        return points[:, :2] * np.array([radius,-radius]) + center


PANES = (
    Pane("four", "01", "TILTED FOUR-SPACE", "Rotate in ℝ⁴, then drop W′", 48, 152, 845, 590),
    Pane("three", "02", "SPATIAL PROJECTION", "Keep X, Y, Z", 869, 152, 1232, 364),
    Pane("shadow", "03", "PLANAR SHADOW", "X′ and Y′ on an oblique display plane", 869, 378, 1232, 590),
)


@lru_cache(maxsize=96)
def _font(role, size):
    for name in FONTS[role]:
        if Path(name).is_file():
            return ImageFont.truetype(name,size)
    return ImageFont.load_default(size=size)


def _write(draw, position, value, *, role="sans", size=15, fill=WHITE, anchor="lt"):
    draw.text(position, str(value), font=_font(role,size), fill=fill, anchor=anchor)


def _fit(draw, position, value, width, *, role="sans", preferred=15, minimum=10, fill=WHITE, anchor="lt"):
    value=str(value)
    size=preferred
    while size>minimum and _font(role,size).getlength(value)>width:
        size-=1
    face=_font(role,size)
    if face.getlength(value)>width:
        clipped=value
        while len(clipped)>1 and face.getlength(clipped+"…")>width:
            clipped=clipped[:-1]
        value=clipped.rstrip()+"…"
    draw.text(position,value,font=face,fill=fill,anchor=anchor)


def _wrap(value, width, size):
    lines=[]
    current=""
    font=_font("sans",size)
    for word in str(value).split():
        test=f"{current} {word}".strip()
        if current and font.getlength(test)>width:
            lines.append(current)
            current=word
        else:
            current=test
    if current:
        lines.append(current)
    return lines


def _tracked(draw, position, value, *, size=11, fill=QUIET, track=2):
    x,y=position
    face=_font("mono",size)
    for letter in value:
        draw.text((x,y),letter,font=face,fill=fill,anchor="lt")
        x+=face.getlength(letter)+track


@lru_cache(maxsize=8)
def _background(category):
    x,y=np.meshgrid(np.linspace(0,1,BASE_WIDTH),np.linspace(0,1,BASE_HEIGHT))
    cool=np.exp(-((x-.20)**2/.26+(y-.50)**2/.21)*2.0)
    purple=np.exp(-((x-.86)**2/.16+(y-.08)**2/.15)*1.65)
    shade=1 - .68*((x-.52)**2+(y-.56)**2)
    near,far=ATMOSPHERES.get(category,ATMOSPHERES["functions"])
    base=np.asarray([5,8,17])+cool[:,:,None]*near+purple[:,:,None]*far
    grain=np.random.default_rng(902).normal(0,.34,(BASE_HEIGHT,BASE_WIDTH,1))
    pixels=np.clip(base*shade[:,:,None]+grain,0,255).astype(np.uint8)
    image=Image.fromarray(pixels)
    draw=ImageDraw.Draw(image,"RGBA")
    for pane in PANES:
        draw.rounded_rectangle(pane.rectangle,radius=15,fill=(3,8,20,116),
                               outline=(100,136,183,89),width=1)
        draw.rounded_rectangle((pane.left+1,pane.top+1,pane.right-1,pane.bottom-1),radius=14,
                               outline=(156,194,223,20),width=1)
    rng=np.random.default_rng(406)
    for _ in range(93):
        xx,yy=rng.uniform([64,217],[823,566])
        a=int(rng.integers(12,61))
        draw.point((int(xx),int(yy)),fill=(193,225,249,a))
    draw.line([(49,138),(1231,138)],fill=(100,141,195,94),width=1)
    draw.line([(49,610),(1231,610)],fill=(100,141,195,100),width=1)
    draw.line([(49,138),(116,138)],fill=(120,235,231,226),width=2)
    return image


def _scene_static(study):
    image=_background(str(study.category).lower()).copy()
    draw=ImageDraw.Draw(image,"RGBA")
    _tracked(draw,(49,25),"FUNCTION GEOMETRY LAB",size=11,fill=LABEL,track=2.2)
    _fit(draw,(1229,26),str(study.category).upper(),490,role="mono",
         preferred=11,fill=QUIET,anchor="rt")
    _fit(draw,(46,52),study.title,1079,role="title",preferred=52,minimum=32)
    _fit(draw,(50,111),study.subtitle,1140,preferred=14,minimum=12,fill=SUBTLE)
    for pane in PANES:
        _write(draw,(pane.left+17,pane.top+16),pane.number,role="mono",size=11,fill=LABEL)
        _tracked(draw,(pane.left+46,pane.top+16),pane.name,size=10,fill=WHITE,track=1)
        _fit(draw,(pane.left+17,pane.top+37),pane.operation,pane.right-pane.left-29,
             preferred=12,fill=QUIET)
    _tracked(draw,(50,627),"RELATION",size=10,fill=LABEL,track=1.5)
    _tracked(draw,(707,627),"INVARIANT",size=10,fill=LABEL,track=1.5)
    _fit(draw,(50,648),study.formula,622,role="sans",preferred=18,minimum=12)
    for j,line in enumerate(_wrap(study.invariant,520,13)[:2]):
        _fit(draw,(707,647+18*j),line,522,preferred=13,minimum=12,fill=SUBTLE)
    draw.line([(682,628),(682,675)],fill=(105,134,170,95),width=1)
    return image


def _frame_data(study,extent):
    """Source-coordinate axes serve as position guides, including source W."""
    center,radius=extent
    scales=np.asarray(study.scales,dtype=float)
    identity=np.eye(4)
    origin=np.zeros(4)
    lo=.74
    axis_data=[np.asarray([-lo*b,lo*b]) for b in identity]
    xy_data=[]
    for fixed in np.linspace(-.75,.75,7):
        xy_data.extend([
            np.array([[-.75,fixed,0,0],[.75,fixed,0,0]]),
            np.array([[fixed,-.75,0,0],[fixed,.75,0,0]]),
        ])
    data=np.asarray(xy_data+axis_data+[np.array([origin,origin])])
    return (np.asarray(center)+radius*data)*scales


def _ink(color, alpha):
    return (*color,max(0,min(255,round(alpha))))


def _line(draw, points, color, width):
    if len(points)>=2:
        draw.line(np.asarray(points).ravel().tolist(),fill=color,width=width)


def _sphere(draw, pt, radius, fill=None, outline=None, width=1):
    x,y=pt
    draw.ellipse((x-radius,y-radius,x+radius,y+radius),fill=fill,outline=outline,width=width)


def _shadow_camera(points,yaw,pitch):
    """View the exact XY shadow as the plane z=0 inside a display camera."""
    azimuth=.44*yaw+.15
    elevation=.60+.23*pitch
    c,s=math.cos(azimuth),math.sin(azimuth)
    x,y=points[:,:2].T
    long=s*x+c*y
    return np.c_[c*x-s*y,math.sin(elevation)*long,math.cos(elevation)*long]


def _geometry_overlay(draw,pane,study,extent,phase,grid):
    if pane.view=="shadow":
        yaw,pitch,_=pose(study,phase)
        end=.94/pane.magnification
        def visible(segment):
            return pane.screen(_shadow_camera(np.asarray(segment),yaw,pitch))
        edge=visible([[-end,-end],[end,-end],[end,end],[-end,end]])
        draw.polygon([tuple(p) for p in edge],fill=(63,115,153,24),outline=(122,173,204,63),width=1)
        for fixed in np.linspace(-.89,.89,7)*end:
            segments=(
                [[-end,fixed],[end,fixed]],
                [[fixed,-end],[fixed,end]],
            )
            for segment in segments:
                _line(draw,visible(segment),(105,160,190,29),1)
        for points,label in (([[-end,0],[end,0]],"X′"),([[0,-end],[0,end]],"Y′")):
            axis=visible(points)
            _line(draw,axis,(140,182,214,113),1)
            _write(draw,axis[1]+[5,-3],label,role="mono",size=10,fill=(142,176,206,214))
        return
    known=project(grid.reshape(-1,4),study,extent,phase,view=pane.view)/pane.magnification
    pixels=pane.screen(known).reshape(-1,2,2)
    for segment in pixels[:-5]:
        _line(draw,segment,(105,160,190,35 if pane.main else 27),1)
    origin=pixels[-1][0]
    if np.isfinite(origin).all():
        _sphere(draw,origin,2,fill=(162,191,212,101))
    chosen_axes=range(4) if pane.main else range(3)
    for axis in chosen_axes:
        tip=pixels[-5+axis]
        length=float(np.linalg.norm(tip[1]-tip[0]))
        if length<9:
            continue
        if axis==3:
            ink=(202,187,239,142)
            for i in range(6):
                ends=[tip[0]+(tip[1]-tip[0])*(i/6),tip[0]+(tip[1]-tip[0])*((i+.64)/6)]
                _line(draw,ends,ink,1)
        else:
            ink=(140,182,214,108)
            _line(draw,tip,ink,1)
        x,y=tip[1]+[4,-2]
        _write(draw,(x,y),"XYZW"[axis],role="mono",size=10,
               fill=(177,175,205,245) if axis==3 else (142,176,206,214))


def _line_trace(draw,screen,depth,trace,pane,inks):
    color=inks[trace.ink]
    level=min(1,trace.opacity)
    core=max(1,min(5,round(trace.weight*(1.14 if pane.main else .72))))
    if len(screen)==1:
        _sphere(draw,screen[0],core,fill=_ink(color,224*level))
        return
    accent=level>=.69
    if pane.main and accent:
        _line(draw,screen,_ink(color,9*level),core+15)
        _line(draw,screen,_ink(color,23*level),core+8)
        _line(draw,screen,_ink(color,59*level),core+4)
    if not accent:
        _line(draw,screen,_ink(color,212*level),core)
        return
    segments=min(17 if pane.main else 8,max(1,len(screen)//6))
    indices=np.linspace(0,len(screen)-1,segments+1,dtype=int)
    for a,b in zip(indices[:-1],indices[1:]):
        strength=.74+.24*(.5+.5*math.tanh(float(depth[(a+b)//2])))
        _line(draw,screen[a:b+1],_ink(color,255*level*strength),core)
    if pane.main and core>=2:
        gleam=tuple(round(v*.44+255*.56) for v in color)
        _line(draw,screen,_ink(gleam,119*level),1)


def _point_trace(draw,screen,depth,trace,pane,inks):
    color=inks[trace.ink]
    level=min(1,trace.opacity)
    radius=max(1.0,min(5.,trace.weight*(1.12 if pane.main else .76)))
    for index in np.argsort(depth):
        light=.66+.34*(.5+.5*math.tanh(float(depth[index])))
        point=screen[index]
        if pane.main and radius>1.3:
            _sphere(draw,point,radius+2.3,fill=_ink(color,27*level))
        _sphere(draw,point,radius,fill=_ink(color,245*level*light))


def _draw_probe(draw, point, main):
    size=7 if main else 5
    _sphere(draw,point,size+4,fill=(255,234,165,28))
    _sphere(draw,point,size,outline=(255,235,187,244),width=1)
    _sphere(draw,point,2.2,fill=PROBE)


def _plot(draw,pane,study,extent,phase,traces,points,offsets,probe_index,grid,inks):
    _geometry_overlay(draw,pane,study,extent,phase,grid)
    yaw,pitch,_=pose(study,phase)
    def projected_points(points):
        data=project(points,study,extent,phase,view=pane.view)
        return _shadow_camera(data,yaw,pitch) if pane.view=="shadow" else data
    projected=projected_points(points)
    screen=pane.screen(projected)
    depth=projected[:,2]
    witness=screen[probe_index]
    order=sorted(range(len(traces)),key=lambda i:np.mean(depth[offsets[i]:offsets[i+1]]))
    for i in order:
        trace=traces[i]
        run=slice(offsets[i],offsets[i+1])
        if trace.mode=="line":
            _line_trace(draw,screen[run],depth[run],trace,pane,inks)
        elif trace.mode=="points":
            locations, layers = screen[run], depth[run]
            if study.film_fit_to_lines:
                inside = np.all(
                    (locations >= [pane.left+8, pane.top+57])
                    & (locations <= [pane.right-8, pane.bottom-19]), axis=1)
                locations, layers = locations[inside], layers[inside]
            _point_trace(draw,locations,layers,trace,pane,inks)
        else:
            raise ValueError(f"Unsupported trace mode {trace.mode!r} in {study.id}")
    _draw_probe(draw,witness,pane.main)


def _format(value):
    if abs(value)<1e-9:
        return "0"
    return f"{value:.3g}".replace("-","−")


def _sized_panes(study,extent):
    """Use a fixed isotropic fit across each film, independent of its moments."""
    max_xy=np.zeros((len(PANES),2))
    for phase in np.linspace(0,1,13):
        traces=study.make(float(phase))
        guides=[trace.points for trace in traces if study.film_fit_to_lines and trace.mode=="line"]
        cloud=np.concatenate(guides or [trace.points for trace in traces])
        yaw,pitch,_=pose(study,phase)
        for p,pane in enumerate(PANES):
            frame=project(cloud,study,extent,phase,view=pane.view)
            if pane.view=="shadow":
                frame=_shadow_camera(frame,yaw,pitch)
            screen=pane.screen(frame)
            center=pane.screen(np.zeros((1,3)))[0]
            max_xy[p]=np.maximum(max_xy[p],np.abs(screen-center).max(axis=0))
    result=[]
    for pane,extents in zip(PANES,max_xy):
        width=pane.right-pane.left
        height=pane.bottom-pane.top
        margins=np.array([width*.43,height*(.384 if pane.main else .31)])
        factor=float(np.min(margins/np.maximum(extents,1.)))
        result.append(replace(pane,magnification=max(1.,min(2.35,factor))))
    return tuple(result)


def _image_for_frame(study, static, extent, grid, panes, index, frame_count, fps, inks):
    phase=index/max(1,frame_count-1)
    traces=tuple(trace for trace in study.make(phase) if len(trace.points))
    if not traces:
        raise ValueError(f"Study {study.id} returned no points at frame {index}")
    key=lambda trace:(trace.weight*trace.opacity,trace.mode=="points")
    guide_index=max(range(len(traces)),key=lambda i:key(traces[i]))
    guide=traces[guide_index]
    sample_index=min(len(guide.points)-1,int(phase*len(guide.points)))
    lengths=[len(trace.points) for trace in traces]
    offsets=np.r_[0,np.cumsum(lengths)]
    points=np.concatenate([trace.points for trace in traces])
    index_in_cloud=offsets[guide_index]+sample_index
    probe=points[index_in_cloud]
    image=static.copy()
    draw=ImageDraw.Draw(image,"RGBA")
    for pane in panes:
        _plot(draw,pane,study,extent,phase,traces,points,offsets,index_in_cloud,grid,inks)
    # The light cue moves through the lens comparisons while all exact
    # geometry remains present. It changes presentation only.
    for pane,midpoint in zip(panes,(.14,.43,.75)):
        strength=math.exp(-((phase-midpoint)/.22)**2)
        if strength>.1:
            weight=44+round(strength*132)
            _line(draw,[(pane.left+16,pane.top+2),(pane.left+16+47*strength,pane.top+2)],
                  _ink(LABEL,weight),1)
    _,_,angles=pose(study,phase)
    rotation=" · ".join(f"{name} {_format(math.degrees(angle))}°" for name,angle in zip(("XW","YW","ZW"),angles))
    _fit(draw,(68,566),rotation,705,role="mono",preferred=11,fill=SUBTLE)
    stamp=f"{index/fps:05.2f} s"
    _write(draw,(1232,7+53),stamp,role="mono",size=16,fill=LABEL,anchor="rt")
    axes=" · ".join(f"{name} {_format(value)}" for name,value in zip(study.axes,probe))
    _fit(draw,(50,692),f"LINKED SAMPLE   {axes}",910,role="mono",preferred=11,fill=SUBTLE)
    _fit(draw,(1230,692),"NORMALIZED DISPLAY AXES",289,role="mono",preferred=10,fill=QUIET,anchor="rt")
    draw.line([(50,681),(1230,681)],fill=(88,131,179,61),width=1)
    draw.line([(50,681),(50+1180*(index+1)/frame_count,681)],fill=(121,222,224,169),width=1)
    return image


def _validated_video_parameters(width,height,fps,frames,threads):
    if width<320 or height<180 or width%2 or height%2:
        raise ValueError("H.264 film dimensions must be even and at least 320 × 180")
    if fps<1 or frames<1 or threads<1:
        raise ValueError("FPS, frame count, and encoder threads must be positive")


def render_study(study: Study, out_dir, *, width=BASE_WIDTH, height=BASE_HEIGHT,
                 fps=FPS, frames=FRAME_COUNT, threads=2, preset="fast"):
    """Write <study.id>.mp4 and its JPEG poster.

    Release defaults stream exactly 300 RGB frames at 30 Hz. NumPy/Pillow
    share each source frame across the three views before a portable H.264
    encode. The smaller test options use the same path through the renderer.
    """
    _validated_video_parameters(width,height,fps,frames,threads)
    name=str(study.id)
    if not re.fullmatch(r"[\w-]+",name):
        raise ValueError(f"Invalid study ID {name!r}")
    dest=Path(out_dir)
    dest.mkdir(parents=True,exist_ok=True)
    static=_scene_static(study)
    extent=bounds(study)
    grid=_frame_data(study,extent)
    panes=_sized_panes(study,extent)
    inks=tuple(tuple(bytes.fromhex(color[1:])) for color in palette(study.category))
    video=dest/f"{name}.mp4"
    poster=dest/f"{name}.jpg"
    image_size=(width,height)
    poster_frame=min(frames-1,round(frames*.41))
    with TemporaryDirectory(prefix=f".{name}-",dir=dest) as temporary:
        destination=Path(temporary)
        raw_video=destination/video.name
        raw_poster=destination/poster.name
        command=[
            "ffmpeg","-hide_banner","-loglevel","error","-y",
            "-f","rawvideo","-pix_fmt","rgb24","-s",f"{width}x{height}",
            "-r",str(fps),"-i","pipe:0","-an","-threads",str(threads),"-c:v","libx264",
            "-preset",preset,"-crf","22","-pix_fmt","yuv420p","-movflags","+faststart",
            str(raw_video)
        ]
        with subprocess.Popen(command,stdin=subprocess.PIPE,stderr=subprocess.PIPE) as ffmpeg:
            try:
                for index in range(frames):
                    image=_image_for_frame(study,static,extent,grid,panes,index,frames,fps,inks)
                    if image_size!=image.size:
                        image=image.resize(image_size,Image.Resampling.LANCZOS)
                    if index==poster_frame:
                        image.save(raw_poster,quality=92,progressive=True,optimize=True)
                    ffmpeg.stdin.write(image.tobytes())
            except BrokenPipeError:
                log=ffmpeg.stderr.read().decode(errors="replace")
                raise RuntimeError(f"Video encoding failed for {name}: {log.strip()}") from None
            except BaseException:
                ffmpeg.kill()
                raise
            finally:
                try:
                    ffmpeg.stdin.close()
                except BrokenPipeError:
                    pass
            log=ffmpeg.stderr.read().decode(errors="replace")
            if ffmpeg.wait():
                raise RuntimeError(f"Video encoding failed for {name}: {log.strip()}")
        raw_video.replace(video)
        raw_poster.replace(poster)
    return video,poster
