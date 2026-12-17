"""The robot's action space, and its translation to Isaac Lab's."""

import numpy as np
from inspect_robots.spaces import ActionSemantics, Box

from falconer_isaac.yaw import z_axis

LABELS = ("dx", "dy", "dz", "dyaw", "gripper")
MAX_MOVE_M = 0.02
MAX_TURN_RAD = 0.1

# The stock task multiplies arm actions by this before applying them.
ISAAC_ARM_SCALE = 0.5

ACTION_SPACE = Box(
    shape=(5,),
    low=np.array([-MAX_MOVE_M, -MAX_MOVE_M, -MAX_MOVE_M, -MAX_TURN_RAD, 0.0]),
    high=np.array([MAX_MOVE_M, MAX_MOVE_M, MAX_MOVE_M, MAX_TURN_RAD, 1.0]),
    semantics=ActionSemantics(
        control_mode="eef_delta_pose",
        rotation_repr="none",
        gripper="binary",
        frame="base",
        dim_labels=LABELS,
    ),
)


def to_isaac_action(
    move: np.ndarray, turn: float, gripper: float, hand_quat: np.ndarray
) -> np.ndarray:
    """Isaac's 7 numbers for moving and turning the hand while keeping it pointing down."""
    tilt_fix = np.cross(z_axis(hand_quat), [0.0, 0.0, -1.0])
    rotation = np.array([tilt_fix[0], tilt_fix[1], turn])
    grip = 1.0 if gripper >= 0.5 else -1.0
    return np.concatenate([move / ISAAC_ARM_SCALE, rotation / ISAAC_ARM_SCALE, [grip]])
