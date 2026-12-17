"""Headings on the table plane, from Isaac Lab quaternions (x, y, z, w)."""

import math

import numpy as np


def x_axis(quat: np.ndarray) -> np.ndarray:
    """The direction a body's x-axis points, in the robot's base frame."""
    x, y, z, w = quat
    return np.array([1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)])


def z_axis(quat: np.ndarray) -> np.ndarray:
    """The direction a body's z-axis points, in the robot's base frame."""
    x, y, z, w = quat
    return np.array([2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)])


def heading(quat: np.ndarray) -> float:
    """The angle of a body's x-axis around the vertical, in radians."""
    axis = x_axis(quat)
    return math.atan2(axis[1], axis[0])


def quarter_turn_error(target: float, current: float) -> float:
    """The smallest turn that lines a gripper up with a cube, whose sides repeat every 90°."""
    quarter = math.pi / 2
    return (target - current + quarter / 2) % quarter - quarter / 2
