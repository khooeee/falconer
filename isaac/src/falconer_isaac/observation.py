"""What the robot sees and feels, read from Isaac Lab's observation group."""

from collections.abc import Mapping
from typing import Any

import numpy as np
from inspect_robots import CameraSpec, Observation, ObservationSpace, StateField, StateSpec

CAMERAS = ("table_cam", "wrist_cam")
IMAGE_SIZE = 200
FINGER_OPEN_M = 0.04

ROBOT_STATE = (
    StateField("eef_pos", (3,), "m"),
    StateField("eef_quat", (4,), "unit_quat"),
    StateField("gripper", (1,), "normalized"),
)
# The simulator's own knowledge. A camera-driven policy must not get these.
CUBE_STATE = (
    StateField("cube_positions", (9,), "m"),
    StateField("cube_orientations", (12,), "unit_quat"),
)


def observation_space(show_cubes: bool) -> ObservationSpace:
    """Two cameras and the hand's state, plus the cubes' exact poses when asked for."""
    return ObservationSpace(
        cameras=tuple(CameraSpec(name, IMAGE_SIZE, IMAGE_SIZE) for name in CAMERAS),
        state=StateSpec(fields=ROBOT_STATE + (CUBE_STATE if show_cubes else ())),
    )


def to_observation(group: Mapping[str, Any], instruction: str, show_cubes: bool) -> Observation:
    """Convert the first (only) environment's tensors to plain arrays."""
    fingers = _array(group["gripper_pos"])
    state = {
        "eef_pos": _array(group["eef_pos"]),
        "eef_quat": _array(group["eef_quat"]),
        "gripper": np.clip(np.abs(fingers).mean(keepdims=True) / FINGER_OPEN_M, 0.0, 1.0),
    }
    if show_cubes:
        state |= {field.key: _array(group[field.key]) for field in CUBE_STATE}
    images = {name: group[name][0].detach().cpu().numpy().astype(np.uint8) for name in CAMERAS}
    return Observation(images=images, state=state, instruction=instruction)


def _array(value: Any) -> np.ndarray:
    return value[0].detach().cpu().numpy().astype(np.float64)
