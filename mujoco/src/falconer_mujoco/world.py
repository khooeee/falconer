"""The MuJoCo model, its state, and one control step of physics."""

from importlib import resources
from pathlib import Path

import mujoco
import numpy as np

from falconer_mujoco.layout import CUBE_NAMES, cube_layout
from falconer_mujoco.observe import FINGER_OPEN_M, IMAGE_SIZE

CONTROL_HZ = 20.0
TIMESTEP = 0.002
SUBSTEPS = round(1.0 / CONTROL_HZ / TIMESTEP)

# A few steps with the arm held still let the cubes settle after a reset.
SETTLE_STEPS = 5

SCENE_XML = Path(str(resources.files("falconer_mujoco") / "assets" / "scene.xml"))


class World:
    """One compiled scene. MuJoCo is cheap enough that a fresh World per run is fine."""

    def __init__(self) -> None:
        self.model = mujoco.MjModel.from_xml_path(str(SCENE_XML))
        self.data = mujoco.MjData(self.model)
        self.renderer = mujoco.Renderer(self.model, IMAGE_SIZE, IMAGE_SIZE)
        self.eef_site = _id(self.model, mujoco.mjtObj.mjOBJ_SITE, "eef_site")
        self.hand = _id(self.model, mujoco.mjtObj.mjOBJ_BODY, "hand")
        self.cube_bodies = {
            name: _id(self.model, mujoco.mjtObj.mjOBJ_BODY, f"cube_{name}") for name in CUBE_NAMES
        }
        self.cube_qpos = {
            name: self._joint_qpos(self.cube_bodies[name]) for name in CUBE_NAMES
        }
        self.finger_qpos = np.array(
            [self._joint_qpos(_id(self.model, mujoco.mjtObj.mjOBJ_BODY, f)) for f in ("left_finger", "right_finger")]
        )
        # The arm actuators are PD position servos; this cancels their steady-state sag.
        self._arm_kp = self.model.actuator_gainprm[:7, 0]
        self._home_ctrl = None

    def reset(self, seed: int | None) -> None:
        """Home pose, cubes laid out for ``seed``, then a few settling steps."""
        key = mujoco.mj_name2id(self.model, mujoco.mjtObj.mjOBJ_KEY, "home")
        mujoco.mj_resetDataKeyframe(self.model, self.data, key)
        self._home_ctrl = self.data.ctrl.copy()
        layout = cube_layout(seed)
        for name, spot in zip(CUBE_NAMES, layout):
            adr = self.cube_qpos[name]
            self.data.qpos[adr : adr + 3] = spot
            self.data.qpos[adr + 3 : adr + 7] = [1.0, 0.0, 0.0, 0.0]
        mujoco.mj_forward(self.model, self.data)
        for _ in range(SETTLE_STEPS):
            self.data.ctrl = self._home_ctrl
            mujoco.mj_step(self.model, self.data)
        mujoco.mj_forward(self.model, self.data)

    def step(self, arm_q: np.ndarray, gripper: float) -> None:
        """Run one control period: arm joint targets plus gripper aperture."""
        bias = np.clip(self.data.qfrc_bias[:7] / self._arm_kp, -0.3, 0.3)
        self.data.ctrl[:7] = arm_q + bias
        self.data.ctrl[7] = float(np.clip(gripper, 0.0, 1.0)) * 255.0
        for _ in range(SUBSTEPS):
            mujoco.mj_step(self.model, self.data)

    def arm_q(self) -> np.ndarray:
        """The arm's joint angles right now."""
        return self.data.qpos[:7].copy()

    def neutral_rotation(self) -> np.ndarray:
        """The eef rotation at the home pose, before any yaw is applied."""
        return self.data.site_xmat[self.eef_site].reshape(3, 3).copy()

    def gripper(self) -> float:
        """How open the gripper is, from 0 (closed) to 1 (fully open)."""
        return float(np.clip(self.data.qpos[self.finger_qpos].mean() / FINGER_OPEN_M, 0.0, 1.0))

    def cube_positions(self) -> np.ndarray:
        """Cube centres in blue, red, green order."""
        return np.array([self.data.xpos[self.cube_bodies[name]] for name in CUBE_NAMES])

    def cube_speeds(self) -> np.ndarray:
        """Linear speed of each cube, for the stillness check."""
        speeds = []
        for name in CUBE_NAMES:
            adr = self.cube_qpos[name]
            speeds.append(float(np.linalg.norm(self.data.qvel[adr : adr + 3])))
        return np.array(speeds)

    def _joint_qpos(self, body: int) -> int:
        joint = self.model.body_jntadr[body]
        return int(self.model.jnt_qposadr[joint])


def _id(model: mujoco.MjModel, kind: mujoco.mjtObj, name: str) -> int:
    found = mujoco.mj_name2id(model, kind, name)
    if found < 0:
        raise ValueError(f"scene.xml has no {kind.name} named {name!r}")
    return found
