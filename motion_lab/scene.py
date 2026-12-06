"""Four-coordinate source objects and shared orthographic view transforms."""

from dataclasses import dataclass
import math
from typing import Callable

import numpy as np

FPS = 30
SECONDS = 10
FRAMES = FPS * SECONDS

# The same ink indices are used by the film and the projection studio.
INKS = ("#9ac9ff", "#76ead7", "#eea575", "#e6a4fd", "#fff0b6")

PALETTES = {
    "Dynamics": ("#88afff", "#53e9d8", "#ff9969", "#de9bff", "#ffe690"),
    "Polytopes": ("#6d9dfa", "#80f8dc", "#ffb46e", "#d181ff", "#fff0be"),
    "Topology": ("#999fff", "#6ef2ed", "#ff9b93", "#e58bfa", "#ffd782"),
    "Geometry": ("#88c6ff", "#70eadb", "#ffae83", "#db9afa", "#fff0b6"),
    "Functions": ("#7caeff", "#6ffff1", "#ff8f7d", "#d798ff", "#ffdc84"),
    "Complex symmetry": ("#86a8ff", "#8ff6d9", "#ff9c7b", "#ef99ed", "#fff0ad"),
    "Spacetime": ("#8db9ff", "#68edce", "#ff9674", "#b6a3ff", "#ffe997"),
    "Fields and clouds": ("#7aa4ff", "#72f1e8", "#ffb582", "#ed9cff", "#ffedaa"),
}


def palette(category):
    return PALETTES.get(category, INKS)


@dataclass(frozen=True)
class Trace:
    points: np.ndarray
    ink: int = 0
    mode: str = "line"
    weight: float = 1.0
    opacity: float = 1.0


@dataclass(frozen=True)
class Study:
    id: str
    title: str
    subtitle: str
    category: str
    axes: tuple[str, str, str, str]
    description: str
    formula: str
    invariant: str
    make: Callable[[float], tuple[Trace, ...]]
    scales: tuple[float, float, float, float] = (1., 1., 1., 1.)
    camera: tuple[float, float] = (.72, .33)
    layer_labels: tuple[str, ...] = ()
    film_fit_to_lines: bool = False
    body_turns: float | None = None
    studio_readout: Callable[[float], tuple[str, dict[str, str]]] | None = None


def normalized(points, study, extent):
    center, radius = extent
    return (np.asarray(points, dtype=float) / study.scales - center) / radius


def bounds(study, samples=33):
    """Center and uniformly fit the complete sampled family in display units."""
    chunks = [np.asarray(trace.points, dtype=float) / study.scales
              for u in np.linspace(0, 1, samples) for trace in study.make(float(u))]
    cloud = np.concatenate(chunks)
    center = (cloud.min(axis=0) + cloud.max(axis=0)) / 2
    radius = float(np.linalg.norm(cloud - center, axis=1).max())
    if not np.isfinite(radius) or radius <= 0:
        raise ValueError(f"{study.id} has no finite spatial extent")
    return center, radius


def pose(study, phase):
    """The motion belongs to the lens. It makes no claim about model dynamics."""
    angle = phase * math.tau
    yaw = study.camera[0] + .42 * math.sin(angle - .42)
    pitch = study.camera[1] + .16 * math.sin(angle + .87)
    angles = (
        .26 + .82 * math.sin(angle + .15),
        -.15 + .48 * math.sin(angle - .7),
        .25 + .73 * math.cos(angle + .11),
    )
    return yaw, pitch, angles


def rotate4(points, angles):
    result = np.array(points, dtype=float, copy=True)
    for axis, angle in enumerate(angles):
        c, s = math.cos(angle), math.sin(angle)
        x, w = result[:, axis].copy(), result[:, 3].copy()
        result[:, axis] = x * c - w * s
        result[:, 3] = x * s + w * c
    return result


def project(points, study, extent, phase, view="four"):
    """Return upright screen coordinates (u,v) and camera depth for one view."""
    yaw, pitch, rotations = pose(study, phase)
    point = normalized(points, study, extent)
    if view in {"four", "shadow"}:
        point = rotate4(point, rotations)
    elif view != "three":
        raise ValueError(f"Unknown projection {view!r}")
    if view == "shadow":
        return np.c_[point[:, :2], np.zeros(len(point))]
    x, y, z = point[:, :3].T
    c, s = math.cos(yaw), math.sin(yaw)
    cp, sp = math.cos(pitch), math.sin(pitch)
    depth = x * s + y * c
    return np.c_[x * c - y * s, z * cp + depth * sp, depth * cp - z * sp]


def validate_study(study):
    if not study.id or len(study.axes) != 4:
        raise ValueError("A study needs a stable ID and exactly four source axes")
    if not np.all(np.isfinite(study.scales)) or min(study.scales) <= 0:
        raise ValueError(f"{study.id} invalid display scale")
    if study.body_turns is not None and (
            not math.isfinite(study.body_turns) or len(set(study.scales)) != 1):
        raise ValueError(f"{study.id}: body rotation needs a finite turn count and uniform display scales")
    extent = bounds(study)
    for phase in np.linspace(0, 1, 17):
        traces = study.make(float(phase))
        if not traces:
            raise ValueError(f"{study.id} empty at phase {phase}")
        for trace in traces:
            points = np.asarray(trace.points)
            if points.ndim != 2 or points.shape[1] != 4 or not len(points):
                raise ValueError(f"{study.id} bad point array")
            if not np.isfinite(points).all() or trace.mode not in {"points", "line"}:
                raise ValueError(f"{study.id} invalid trace")
            if not 0 <= trace.ink < len(INKS) or not 0 < trace.opacity <= 1 or trace.weight <= 0:
                raise ValueError(f"{study.id} invalid trace appearance")
            scaled = normalized(points, study, extent)
            rotated = rotate4(scaled, pose(study, phase)[2])
            if not np.allclose(np.sum(rotated * rotated, axis=1), np.sum(scaled * scaled, axis=1)):
                raise ValueError(f"{study.id} lens violated the 4D norm")
            shadow = project(points, study, extent, phase, "shadow")
            if not np.allclose(shadow[:, :2], rotated[:, :2]):
                raise ValueError(f"{study.id} shadow diverged from its 4D source")
    return extent
