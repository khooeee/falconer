"""The robot's action space, identical to the Isaac embodiment's."""

import numpy as np
from inspect_robots.spaces import ActionSemantics, Box

LABELS = ("dx", "dy", "dz", "dyaw", "gripper")
MAX_MOVE_M = 0.02
MAX_TURN_RAD = 0.1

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
