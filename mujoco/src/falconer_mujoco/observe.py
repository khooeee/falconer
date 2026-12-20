"""What the robot sees and feels, read from the MuJoCo state."""

import mujoco
import numpy as np
from inspect_robots import CameraSpec, Observation, ObservationSpace, StateField, StateSpec

from falconer_mujoco.layout import CUBE_NAMES
from falconer_mujoco.rot import to_xyzw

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


def to_observation(env: "World", instruction: str, show_cubes: bool) -> Observation:
    """Render the cameras and read the hand and cubes out of the MuJoCo state."""
    model, data = env.model, env.data
    images = {}
    for name in CAMERAS:
        env.renderer.update_scene(data, camera=name)
        images[name] = env.renderer.render()
    fingers = data.qpos[env.finger_qpos]
    state = {
        "eef_pos": data.site_xpos[env.eef_site],
        "eef_quat": to_xyzw(data.xquat[env.hand]),
        "gripper": np.clip(fingers.mean() / FINGER_OPEN_M, 0.0, 1.0).reshape(1),
    }
    if show_cubes:
        state |= cube_state(env)
    return Observation(images=images, state=state, instruction=instruction)


def cube_state(env: "World") -> dict:
    """Cube positions and orientations in blue, red, green order."""
    positions, orientations = [], []
    for name in CUBE_NAMES:
        body = env.cube_bodies[name]
        positions.append(env.data.xpos[body])
        orientations.append(to_xyzw(env.data.xquat[body]))
    return {
        "cube_positions": np.concatenate(positions),
        "cube_orientations": np.concatenate(orientations),
    }
