import mujoco
import numpy as np
import pytest

from falconer_mujoco.ik import NOMINAL_Q, ArmIK
from falconer_mujoco.layout import MAX_REACH, X_RANGE, Y_RANGE
from falconer_mujoco.rot import orientation_error, rz
from falconer_mujoco.world import SCENE_XML

# Table height, and as high as the script lifts a cube over the finished stack.
HEIGHTS = (0.47, 0.65)


def _spots() -> list[tuple[float, float]]:
    grid = [(x, y) for x in np.linspace(*X_RANGE, 5) for y in np.linspace(*Y_RANGE, 5)]
    return [spot for spot in grid if np.linalg.norm(spot) <= MAX_REACH]


@pytest.mark.parametrize("yaw", [0.0, 0.7, -0.7])
def test_the_arm_reaches_every_starting_spot_at_every_height(yaw: float) -> None:
    model = mujoco.MjModel.from_xml_path(str(SCENE_XML))
    data = mujoco.MjData(model)
    site = model.site("eef_site").id
    ik = ArmIK(model, site)

    def pose(q: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
        data.qpos[:7] = q
        mujoco.mj_kinematics(model, data)
        return data.site_xpos[site].copy(), data.site_xmat[site].reshape(3, 3).copy()

    wanted = rz(yaw) @ pose(NOMINAL_Q)[1]
    for x, y in _spots():
        q = NOMINAL_Q
        for height in HEIGHTS:
            target = np.array([x, y, height])
            # Two control steps' worth of solving is plenty even for a jump this long.
            for _ in range(2):
                q = ik.solve(q, target, wanted)
            position, rotation = pose(q)
            assert np.linalg.norm(position - target) < 1e-3, (x, y, height)
            assert np.linalg.norm(orientation_error(rotation, wanted)) < 1e-2, (x, y, height)
