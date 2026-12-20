"""Why a trial ended: the cubes stacked, or one fell off the table."""

import numpy as np

from falconer_mujoco.layout import CUBE_HALF, CUBE_NAMES, TABLE_Z
from falconer_mujoco.world import World

SUCCESS = "success"

# Centres that count as "on" another cube, and how still everything must be.
ON_XY_M = 0.025
ON_Z_M = (0.030, 0.055)
STILL_SPEED = 0.02
GRIPPER_OPEN = 0.03
# The tabletop spans x 0.15-0.75, y -0.35-0.35 at z = TABLE_Z.
TABLE_XY = ((0.15, 0.75), (-0.35, 0.35))


def cube_positions(world: World) -> np.ndarray:
    """Cube centres in blue, red, green order."""
    return np.array([world.data.xpos[world.cube_bodies[name]] for name in CUBE_NAMES])


def stacked(world: World) -> bool:
    """Red sits on blue and green on red, everything still, gripper open."""
    cubes = cube_positions(world)
    red_on_blue = _on(cubes[1], cubes[0])
    green_on_red = _on(cubes[2], cubes[1])
    if not (red_on_blue and green_on_red):
        return False
    gripper = world.data.qpos[world.finger_qpos].mean() / 0.04
    return bool(gripper > GRIPPER_OPEN and world.cube_speeds().max() < STILL_SPEED)


def dropped(world: World) -> str | None:
    """``cube_N_dropping`` for the first cube that left the table, else None."""
    cubes = cube_positions(world)
    for i, pos in enumerate(cubes):
        x, y, z = pos
        off_table = not (TABLE_XY[0][0] <= x <= TABLE_XY[0][1] and TABLE_XY[1][0] <= y <= TABLE_XY[1][1])
        if z < TABLE_Z + CUBE_HALF - 0.03 or off_table:
            return f"cube_{i + 1}_dropping"
    return None


def _on(upper: np.ndarray, lower: np.ndarray) -> bool:
    dz = upper[2] - lower[2]
    return bool(abs(upper[0] - lower[0]) < ON_XY_M and abs(upper[1] - lower[1]) < ON_XY_M and ON_Z_M[0] < dz < ON_Z_M[1])
