"""Headings on the table plane, from quaternions in Isaac's (x, y, z, w) order."""

import math

import numpy as np

from falconer_mujoco.rot import quat_to_mat


def _wxyz(quat_xyzw: np.ndarray) -> np.ndarray:
    x, y, z, w = quat_xyzw
    return np.array([w, x, y, z])


def x_axis(quat_xyzw: np.ndarray) -> np.ndarray:
    """The direction a body's x-axis points, in the robot's base frame."""
    return quat_to_mat(_wxyz(quat_xyzw))[:, 0]


def heading(quat_xyzw: np.ndarray) -> float:
    """The angle of a body's x-axis around the vertical, in radians."""
    axis = x_axis(quat_xyzw)
    return math.atan2(axis[1], axis[0])


def quarter_turn_error(target: float, current: float) -> float:
    """The smallest turn that lines a gripper up with a cube, whose sides repeat every 90°."""
    quarter = math.pi / 2
    return (target - current + quarter / 2) % quarter - quarter / 2
