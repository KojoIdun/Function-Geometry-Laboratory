"""Render, verify, and package the Hyperspace Motion Lab."""

import argparse
from concurrent.futures import ProcessPoolExecutor
from decimal import Decimal
from fractions import Fraction
from importlib import import_module
import base64
import json
import math
import os
from pathlib import Path
import re
import shutil
import subprocess
import zipfile

# Keep NumPy from competing with the film and FFmpeg worker pools.
os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
os.environ.setdefault("OMP_NUM_THREADS", "1")

import numpy as np
from PIL import Image, ImageOps

from .scene import FPS, FRAMES, SECONDS, INKS, normalized, palette, validate_study

ROOT = Path(__file__).resolve().parent
MODULES = (
    "dynamics", "topology", "functions", "spacetime", "fields", "exotic",
    "dynamics_expanded", "topology_expanded", "functions_expanded", "spacetime_expanded", "wave_field",
    "self_turning",
)
STARTING_STUDY = "hopf-fibers"
STUDIO_SAMPLES = 61


def load_studies(partial=False):
    modules = (name for name in MODULES if not partial or (ROOT / f"{name}.py").exists())
    studies = [study for name in modules for study in import_module(f".{name}", __package__).STUDIES]
    if len(studies) != len({study.id for study in studies}):
        raise ValueError("Duplicate study IDs")
    for study in studies:
        if not re.fullmatch(r"[a-z][a-z0-9-]*", study.id):
            raise ValueError(f"Invalid study ID: {study.id}")
    return studies


def verify_video(path):
    """Use the encoded stream, rather than a requested encoder option, as evidence."""
    info = subprocess.run([
        "ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
        "stream=codec_name,pix_fmt,width,height,r_frame_rate,avg_frame_rate,nb_frames,duration",
        "-of", "json", str(path),
    ], capture_output=True, text=True, check=True)
    stream, = json.loads(info.stdout)["streams"]
    if (Fraction(stream["r_frame_rate"]) != FPS
            or Fraction(stream["avg_frame_rate"]) != FPS
            or int(stream["nb_frames"]) != FRAMES
            or Decimal(stream["duration"]) != SECONDS):
        raise ValueError(f"{path.name}: film timing does not match the 300-frame contract")
    if stream["codec_name"] != "h264" or stream["pix_fmt"] != "yuv420p":
        raise ValueError(f"{path.name}: expected H.264/yuv420p for portable playback")
    if stream["width"] < 1280 or stream["height"] < 720:
        raise ValueError(f"{path.name}: film is below 1280×720")
    return dict(frames=FRAMES, fps=FPS, seconds=SECONDS,
                width=stream["width"], height=stream["height"], codec="H.264")


def encode_studio(study, extent):
    """Compact, discrete samples of the exact same timeline used by the film."""
    snapshots = []
    for frame in np.rint(np.linspace(0, FRAMES - 1, STUDIO_SAMPLES)).astype(int):
        phase = float(frame) / (FRAMES - 1)
        traces = study.make(phase)
        stride = max(1, math.ceil(sum(len(trace.points) for trace in traces) / 1650))
        packed = []
        for trace in traces:
            points = np.asarray(trace.points)
            # Keep witnesses and short lines intact. Keep each line's last point.
            if len(points) > 12 and stride > 1:
                indices = np.r_[np.arange(0, len(points) - 1, stride), len(points) - 1]
                points = points[indices]
            quantized = np.rint(normalized(points, study, extent) * 28000)
            if not np.isfinite(quantized).all() or np.max(np.abs(quantized)) >= 32768:
                raise ValueError(f"{study.id}: studio quantization would overflow")
            payload = base64.b64encode(quantized.astype("<i2").tobytes()).decode("ascii")
            packed.append([trace.ink, trace.mode, round(trace.weight, 3), round(trace.opacity, 3), payload])
        snapshot = [int(frame), packed]
        if study.studio_readout:
            snapshot.append(study.studio_readout(phase))
        snapshots.append(snapshot)
    return snapshots


def read_story(study, output):
    """Convert the limited authored format into plain, safe presentation data."""
    asset = Path("stories") / f"{study.id}.md"
    source = ROOT / asset
    if not source.is_file():
        raise ValueError(f"{study.id}: missing study story")
    manuscript = source.read_text(encoding="utf-8").strip()
    sections = []
    for block in re.split(r"\n\s*\n", manuscript):
        if block.startswith("# "):
            continue
        if block.startswith("## "):
            sections.append(dict(title=block.removeprefix("## ").strip(), paragraphs=[]))
        else:
            if not sections:
                raise ValueError(f"{study.id}: start the story with a section heading")
            sections[-1]["paragraphs"].append(" ".join(block.split()))
    body = " ".join(p for section in sections for p in section["paragraphs"])
    words = len(re.findall(r"\b\w+(?:[’'-]\w+)*\b", body))
    if not 800 <= words <= 920 or not 4 <= len(sections) <= 7:
        raise ValueError(f"{study.id}: expected a roughly 800-word story in 4–7 sections, got {words} words in {len(sections)} sections")
    if any(not section["paragraphs"] for section in sections):
        raise ValueError(f"{study.id}: empty story section")
    (output / asset.parent).mkdir(exist_ok=True)
    (output / asset).write_text(manuscript+"\n", encoding="utf-8")
    return dict(asset=asset.as_posix(), words=words, sections=sections)


def build_record(study, output):
    extent = validate_study(study)
    colors = palette(study.category)
    if study.layer_labels and len(study.layer_labels) != len(colors):
        raise ValueError(f"{study.id}: expected one name for each color layer")
    video = verify_video(output / "films" / f"{study.id}.mp4")
    poster = output / "films" / f"{study.id}.jpg"
    if not poster.is_file() or not poster.stat().st_size:
        raise ValueError(f"{study.id}: missing poster")
    with Image.open(poster) as image:
        w,h=image.size
        art=image.crop((round(.052*w),round(.29*h),round(.65*w),round(.786*h)))
        ImageOps.fit(art, (420, 236), method=Image.Resampling.LANCZOS).save(
            poster.with_name(f"{study.id}-art.jpg"),quality=88,optimize=True)
    studio_asset = Path("geometry") / f"{study.id}.js"
    (output / studio_asset.parent).mkdir(exist_ok=True)
    studio = json.dumps(encode_studio(study, extent), allow_nan=False, separators=(",", ":"))
    (output / studio_asset).write_text(f"window.receiveMotionGeometry({json.dumps(study.id)},{studio});\n")
    return dict(id=study.id, title=study.title, subtitle=study.subtitle,
                category=study.category, axes=study.axes,
                description=study.description, formula=study.formula,
                invariant=study.invariant, scales=study.scales,
                camera=study.camera, timing=video, samples=STUDIO_SAMPLES,
                palette=colors, layerLabels=study.layer_labels, bodyTurns=study.body_turns,
                center=extent[0].tolist(), radius=extent[1],
                studio=studio_asset.as_posix(), story=read_story(study, output))


def render_one(study_id, output):
    from .render import render_study
    study = next(s for s in load_studies(partial=True) if s.id == study_id)
    validate_study(study)
    render_study(study, output / "films", frames=FRAMES, fps=FPS, threads=1)
    verify_video(output / "films" / f"{study_id}.mp4")
    return study_id


def write_site(studies, output):
    from . import connections
    routes = connections.ROUTES
    links = getattr(connections, "LINKS", {})
    ids = {study.id for study in studies}
    covered = {step["study"] for route in routes for step in route["steps"]}
    if covered != ids or len({route["id"] for route in routes}) != len(routes):
        raise ValueError(f"Connection trails must cover every study exactly by ID. Missing: {ids - covered}, unknown: {covered - ids}")
    for source, edges in links.items():
        if source not in ids or any(edge["study"] not in ids for edge in edges):
            raise ValueError(f"Unknown study in connections for {source}")
    records = [build_record(study, output) for study in studies]
    starting = STARTING_STUDY if any(s.id == STARTING_STUDY for s in studies) else studies[0].id
    payload = json.dumps(dict(inks=INKS, starting=starting, studies=records, routes=routes, links=links),
                         ensure_ascii=False, allow_nan=False, separators=(",", ":")).replace("<", "\\u003c")
    web = ROOT / "web"
    page = (web / "index.html").read_text()
    for name, content in (("CSS", (web / "style.css").read_text()),
                          ("DATA", payload),
                          ("JS", "\n".join((web / name).read_text()
                                           for name in ("offline.js", "studio.js", "app.js")))):
        marker = f"/* INLINE_{name} */"
        if page.count(marker) != 1:
            raise ValueError(f"Bad web template marker {marker}")
        page = page.replace(marker, content)
    (output / "index.html").write_text(page)
    shutil.copyfile(ROOT / "DESIGN.md", output / "DESIGN.md")
    shutil.copyfile(ROOT / "WORKLOG.md", output / "WORKLOG.md")
    titles = {study.id: study.title for study in studies}
    lines = ["# Connection routes", ""]
    for route in routes:
        lines.extend([f"## {route['title']}", "", route["summary"], ""])
        for number, step in enumerate(route["steps"], 1):
            lines.extend([f"{number}. **{titles[step['study']]}**. {step['observation']} {step['action']}"])
        lines.append("")
    (output / "ROUTES.md").write_text("\n".join(lines).rstrip()+"\n")
    manuscript = ["# Behind the motion", "",
                  f"The {len(records)} study stories from Hyperspace Motion Lab.", ""]
    for record in records:
        manuscript.extend([f"## {record['title']}", ""])
        for section in record["story"]["sections"]:
            manuscript.extend([f"### {section['title']}", ""])
            for paragraph in section["paragraphs"]:
                manuscript.extend([paragraph, ""])
    (output / "STORIES.md").write_text("\n".join(manuscript).rstrip()+"\n", encoding="utf-8")
    report = {
        "curatedStudies": len(records),
        "connectionRoutes": len(routes),
        "studyStories": [{"id": record["id"], "words": record["story"]["words"]} for record in records],
        "encodedFrames": sum(record["timing"]["frames"] for record in records),
        "studies": [{"id": record["id"], **record["timing"]} for record in records],
    }
    (output / "timing.json").write_text(json.dumps(report, indent=2) + "\n")
    with zipfile.ZipFile(output / "hyperspace-motion-lab-offline.zip", "w", zipfile.ZIP_DEFLATED) as archive:
        for name in ("index.html", "DESIGN.md", "WORKLOG.md", "ROUTES.md", "STORIES.md", "timing.json"):
            archive.write(output / name, Path("Hyperspace Motion Lab") / name)
        for study in studies:
            for suffix in (".mp4", ".jpg", "-art.jpg"):
                name = f"films/{study.id}{suffix}"
                archive.write(output / name, Path("Hyperspace Motion Lab") / name, compress_type=zipfile.ZIP_STORED)
            name = f"geometry/{study.id}.js"
            archive.write(output / name, Path("Hyperspace Motion Lab") / name)
            name = f"stories/{study.id}.md"
            archive.write(output / name, Path("Hyperspace Motion Lab") / name)
        archive.writestr("Hyperspace Motion Lab/START.txt",
                         "Open index.html in Safari, Chrome, or Firefox. Keep the films folder with the page. "
                         "Each downloaded film is a 10-second H.264 video at 30 frames per second. "
                         "The projection studio uses canvas and sampled geometry without a server or Python.\n")
    with zipfile.ZipFile(output / "hyperspace-motion-lab-source.zip", "w", zipfile.ZIP_DEFLATED) as archive:
        source = sorted(ROOT.glob("*.py")) + sorted((ROOT / "web").iterdir()) + sorted((ROOT / "stories").glob("*.md"))
        source += [ROOT / name for name in ("README.md", "DESIGN.md", "WORKLOG.md", "requirements.txt", "check-browser.cjs")]
        for file in source:
            if file.is_file():
                archive.write(file, Path("motion_lab") / file.relative_to(ROOT))
    print(f"Packaged {len(records)} films · {report['encodedFrames']} verified frames", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "dist")
    parser.add_argument("--jobs", type=int, default=3)
    parser.add_argument("--only", nargs="+", help="render and verify selected studies without packaging a partial gallery")
    parser.add_argument("--no-render", action="store_true")
    parser.add_argument("--force", action="store_true", help="re-encode films even when matching files already exist")
    args = parser.parse_args()
    all_studies = load_studies(partial=bool(args.only))
    studies = [study for study in all_studies if not args.only or study.id in args.only]
    if args.only and {study.id for study in studies} != set(args.only):
        parser.error("One or more selected study IDs are unknown")
    if args.jobs < 1:
        parser.error("--jobs must be at least 1")
    if args.no_render and args.force:
        parser.error("--no-render and --force cannot be combined")
    output = args.output.resolve()
    (output / "films").mkdir(parents=True, exist_ok=True)
    if not args.no_render:
        pending = [study.id for study in studies if args.force or
                   not all((output / "films" / f"{study.id}.{ext}").is_file() for ext in ("mp4", "jpg"))]
        if pending:
            with ProcessPoolExecutor(max_workers=min(args.jobs, len(pending))) as executor:
                for result in executor.map(render_one, pending, [output] * len(pending)):
                    print(f"Rendered {result}", flush=True)
    if args.only:
        for study in studies:
            verify_video(output / "films" / f"{study.id}.mp4")
    else:
        write_site(studies, output)


if __name__ == "__main__":
    main()
