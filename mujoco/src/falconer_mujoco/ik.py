"""Damped least-squares IK for the Panda arm, solving the eef site pose each control step."""

import mujoco
import numpy as np

from falconer_mujoco.rot import orientation_error

# Arm joints are dofs 0-6; the two finger slides are 7-8.
ARM_DOFS = 7
IK_ITERS = 120
STEP = 0.25
DAMPING = 0.03
POS_GAIN = 8.0
ROT_GAIN = 4.0
MAX_DQ = 0.08
# Pulls the redundant joint toward the home pose, keeping the elbow up and links off the table.
POSTURE_GAIN = 0.5
# Above this pose error the warm-started solve is retried from other poses: the
# arm can sit in an IK local minimum it cannot walk out of on its own.
RETRY_ERROR = 0.005
RESTARTS = 6

# The arm's home keyframe: elbow up, gripper down.
NOMINAL_Q = np.array([0.0, 0.0, 0.0, -1.5708, 0.0, 1.5708, -0.7853])


class ArmIK:
    """Solves arm joint targets for a desired eef position and rotation."""

    def __init__(self, model: mujoco.MjModel, data: mujoco.MjData, site: int) -> None:
        self._m = model
        self._d = data
        self._site = site
        self._lo = model.jnt_range[:ARM_DOFS, 0]
        self._hi = model.jnt_range[:ARM_DOFS, 1]
        self._jacp = np.zeros((3, model.nv))
        self._jacr = np.zeros((3, model.nv))
        self._rng = np.random.default_rng(0)

    def solve(self, position: np.ndarray, rotation: np.ndarray) -> np.ndarray:
        """Joint angles for the arm that put the eef site at ``position`` with ``rotation``.

        Warm-started from the current configuration, so consecutive calls track smoothly.
        Falls back to the home pose when the warm start lands in a local minimum.
        The data's ``qpos`` is restored afterwards: the solution goes to the position
        actuators, not straight into the physics state.
        """
        actual = self._d.qpos[:ARM_DOFS].copy()
        q, err = self._iterate(actual.copy(), position, rotation)
        if err > RETRY_ERROR:
            # A restart can land in a different arm configuration, so it is only
            # worth the swing when it is much closer to the target.
            for seed in [NOMINAL_Q, *(self._lo + (self._hi - self._lo) * self._rng.random((RESTARTS, ARM_DOFS)))]:
                q2, err2 = self._iterate(np.asarray(seed, dtype=float).copy(), position, rotation)
                if err2 < min(err * 0.5, RETRY_ERROR):
                    q, err = q2, err2
                    break
        self._d.qpos[:ARM_DOFS] = actual
        mujoco.mj_forward(self._m, self._d)
        return q

    def _iterate(self, q: np.ndarray, position: np.ndarray, rotation: np.ndarray) -> tuple[np.ndarray, float]:
        """Run the solver from ``q``; return the result and its final pose error."""
        for _ in range(IK_ITERS):
            self._d.qpos[:ARM_DOFS] = q
            mujoco.mj_forward(self._m, self._d)
            pos_err = position - self._d.site_xpos[self._site]
            rot_err = orientation_error(self._d.site_xmat[self._site].reshape(3, 3), rotation)
            if np.linalg.norm(pos_err) < 2e-4 and np.linalg.norm(rot_err) < 2e-3:
                break
            err = np.concatenate([POS_GAIN * pos_err, ROT_GAIN * rot_err])
            mujoco.mj_jacSite(self._m, self._d, self._jacp, self._jacr, self._site)
            jac = np.vstack([self._jacp[:, :ARM_DOFS], self._jacr[:, :ARM_DOFS]])
            # Damped pseudoinverse for the pose task, plus a posture pull that lives
            # entirely in the null space, so it can never pull the hand off target.
            pinv = jac.T @ np.linalg.solve(jac @ jac.T + DAMPING**2 * np.eye(6), np.eye(6))
            null = np.eye(ARM_DOFS) - pinv @ jac
            dq = pinv @ err + null @ (POSTURE_GAIN * (NOMINAL_Q - q))
            dq = np.clip(dq * STEP, -MAX_DQ, MAX_DQ)
            q = np.clip(q + dq, self._lo, self._hi)
        self._d.qpos[:ARM_DOFS] = q
        mujoco.mj_forward(self._m, self._d)
        err = float(np.linalg.norm(position - self._d.site_xpos[self._site]))
        return q, err
