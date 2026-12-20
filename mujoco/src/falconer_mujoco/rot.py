"""Quaternion and rotation helpers. MuJoCo quats are (w, x, y, z); Isaac's are (x, y, z, w)."""

import math

import numpy as np


def to_xyzw(quat_wxyz: np.ndarray) -> np.ndarray:
    """MuJoCo (w, x, y, z) to Isaac's (x, y, z, w)."""
    w, x, y, z = quat_wxyz
    return np.array([x, y, z, w])


def quat_to_mat(quat_wxyz: np.ndarray) -> np.ndarray:
    """Rotation matrix for a MuJoCo (w, x, y, z) quaternion."""
    w, x, y, z = quat_wxyz
    return np.array(
        [
            [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
            [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
            [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
        ]
    )


def mat_to_quat(mat: np.ndarray) -> np.ndarray:
    """Quaternion (w, x, y, z) for a rotation matrix."""
    trace = float(np.trace(mat))
    if trace > 0:
        s = math.sqrt(trace + 1.0) * 2
        return np.array([0.25 * s, (mat[2, 1] - mat[1, 2]) / s, (mat[0, 2] - mat[2, 0]) / s, (mat[1, 0] - mat[0, 1]) / s])
    i = int(np.argmax(np.diag(mat)))
    j, k = (i + 1) % 3, (i + 2) % 3
    s = math.sqrt(max(mat[i, i] - mat[j, j] - mat[k, k] + 1.0, 0.0)) * 2
    quat = np.empty(4)
    quat[0] = (mat[k, j] - mat[j, k]) / s
    quat[1 + i] = 0.25 * s
    quat[1 + j] = (mat[j, i] + mat[i, j]) / s
    quat[1 + k] = (mat[k, i] + mat[i, k]) / s
    return quat / np.linalg.norm(quat)


def heading(quat_wxyz: np.ndarray) -> float:
    """The angle of the body's x-axis around the vertical, in radians."""
    axis = quat_to_mat(quat_wxyz)[:, 0]
    return math.atan2(axis[1], axis[0])


def rz(yaw: float) -> np.ndarray:
    """Rotation about the world z axis."""
    c, s = math.cos(yaw), math.sin(yaw)
    return np.array([[c, -s, 0.0], [s, c, 0.0], [0.0, 0.0, 1.0]])


def rotvec(mat: np.ndarray) -> np.ndarray:
    """Rotation vector of a rotation matrix."""
    cos_angle = (np.trace(mat) - 1.0) / 2.0
    angle = math.acos(float(np.clip(cos_angle, -1.0, 1.0)))
    if angle < 1e-9:
        return np.zeros(3)
    axis = np.array([mat[2, 1] - mat[1, 2], mat[0, 2] - mat[2, 0], mat[1, 0] - mat[0, 1]])
    axis /= 2.0 * math.sin(angle)
    if angle > math.pi - 1e-6:
        # Near 180 degrees: recover the axis from the symmetric part.
        axis = np.sqrt(np.clip((np.diag(mat) + 1.0) / 2.0, 0.0, None))
        axis[1] *= math.copysign(1.0, mat[0, 1] + mat[1, 0])
        axis[2] *= math.copysign(1.0, mat[0, 2] + mat[2, 0])
        n = np.linalg.norm(axis)
        axis = axis / n if n else np.array([1.0, 0.0, 0.0])
    return axis * angle


def orientation_error(current_mat: np.ndarray, desired_mat: np.ndarray) -> np.ndarray:
    """World-frame rotation vector that turns ``current`` into ``desired``."""
    return rotvec(desired_mat @ current_mat.T)
