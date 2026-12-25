"""Damped least-squares IK for the Panda arm, solving the eef site pose each control step."""

import mujoco
import numpy as np

from falconer_mujoco.rot import orientation_error

# Arm joints are dofs 0-6; the two finger slides are 7-8.
ARM_DOFS = 7
MAX_ITERS = 30
DAMPING = 0.03
# The most any joint may turn in one iteration, so a far target is approached smoothly.
MAX_DQ = 0.2
# Pulls the redundant joint toward the home pose, keeping the elbow up and links off the table.
POSTURE_GAIN = 0.1
CLOSE_M = 1e-4
CLOSE_RAD = 1e-3

# The arm's home keyframe: elbow up, gripper down.
NOMINAL_Q = np.array([0.0, 0.0, 0.0, -1.5708, 0.0, 1.5708, -0.7853])


class ArmIK:
    """Solves arm joint targets for a desired eef position and rotation.

    It works on its own copy of the state, so solving never disturbs the running physics.
    """

    def __init__(self, model: mujoco.MjModel, site: int) -> None:
        self._m = model
        self._d = mujoco.MjData(model)
        self._site = site
        self._lo = model.jnt_range[:ARM_DOFS, 0]
        self._hi = model.jnt_range[:ARM_DOFS, 1]
        self._jacp = np.zeros((3, model.nv))
        self._jacr = np.zeros((3, model.nv))

    def solve(self, start: np.ndarray, position: np.ndarray, rotation: np.ndarray) -> np.ndarray:
        """Joint angles that put the eef site at ``position`` with ``rotation``.

        Always walks from ``start``, the arm's current joints. Out of reach, it stops as close as
        it can get: jumping to another arm configuration would swing the arm through the cubes.
        """
        q = start.copy()
        for _ in range(MAX_ITERS):
            pos_err, rot_err = self._error(q, position, rotation)
            if np.linalg.norm(pos_err) < CLOSE_M and np.linalg.norm(rot_err) < CLOSE_RAD:
                break
            mujoco.mj_jacSite(self._m, self._d, self._jacp, self._jacr, self._site)
            jac = np.vstack([self._jacp[:, :ARM_DOFS], self._jacr[:, :ARM_DOFS]])
            damped = jac.T @ np.linalg.inv(jac @ jac.T + DAMPING**2 * np.eye(6))
            # The posture pull may only use motion that leaves the hand still. That takes the
            # exact pseudoinverse: with the damped one, the pull leaks into the hand near full reach.
            null = np.eye(ARM_DOFS) - np.linalg.pinv(jac) @ jac
            dq = damped @ np.concatenate([pos_err, rot_err]) + null @ (POSTURE_GAIN * (NOMINAL_Q - q))
            dq *= min(1.0, MAX_DQ / max(float(np.abs(dq).max()), 1e-9))
            q = np.clip(q + dq, self._lo, self._hi)
        return q

    def _error(self, q: np.ndarray, position: np.ndarray, rotation: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
        """How far the eef site is from the wanted pose when the arm is at ``q``."""
        self._d.qpos[:ARM_DOFS] = q
        mujoco.mj_kinematics(self._m, self._d)
        mujoco.mj_comPos(self._m, self._d)
        pos_err = position - self._d.site_xpos[self._site]
        rot_err = orientation_error(self._d.site_xmat[self._site].reshape(3, 3), rotation)
        return pos_err, rot_err
