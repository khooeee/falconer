"""Why a trial ended: the cubes stacked, or one fell off the table."""

import numpy as np

from falconer_mujoco.layout import TABLE_Z

SUCCESS = "success"

# Centres that count as "on" another cube, and how still everything must be.
ON_XY_M = 0.025
ON_Z_M = (0.030, 0.055)
STILL_SPEED = 0.02
# Share of full opening. Fingers gripping a cube sit near 0.5, which must not count as let go.
GRIPPER_OPEN = 0.95
# A cube centre below the tabletop has fallen off. One held in the air past the edge has not.
DROPPED_Z = TABLE_Z - 0.01


def stacked(cubes: np.ndarray, speeds: np.ndarray, gripper: float) -> bool:
    """Red sits on blue and green on red, everything still, gripper fully open.

    ``cubes`` holds the centres in blue, red, green order. ``gripper`` runs from 0 to 1.
    """
    blue, red, green = cubes
    return bool(_on(red, blue) and _on(green, red) and gripper > GRIPPER_OPEN and speeds.max() < STILL_SPEED)


def dropped(cubes: np.ndarray) -> str | None:
    """``cube_N_dropping`` for the first cube that fell off the table, else None."""
    for i, cube in enumerate(cubes):
        if cube[2] < DROPPED_Z:
            return f"cube_{i + 1}_dropping"
    return None


def _on(upper: np.ndarray, lower: np.ndarray) -> bool:
    dx, dy, dz = upper - lower
    return bool(abs(dx) < ON_XY_M and abs(dy) < ON_XY_M and ON_Z_M[0] < dz < ON_Z_M[1])
