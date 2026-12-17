"""Runs the script against a pretend world where the hand moves exactly as told."""

import numpy as np
from inspect_robots import Observation, Scene

from falconer_isaac.policy import StackScriptPolicy
from falconer_isaac.stack_plan import CUBE_M, RED

IDENTITY = [0.0, 0.0, 0.0, 1.0]


def run(policy: StackScriptPolicy, max_steps: int = 1000) -> tuple[np.ndarray, str | None]:
    """A held cube follows the hand; a released one falls straight down onto what is below."""
    cubes = np.array([[0.4, 0.0, 0.0203], [0.55, 0.05, 0.0203], [0.6, -0.1, 0.0203]])
    hand, held = np.array([0.45, 0.0, 0.3]), None
    policy.reset(Scene(id="test", instruction="stack"))
    for _ in range(max_steps):
        state = {
            "eef_pos": hand.copy(),
            "eef_quat": np.array([1.0, 0.0, 0.0, 0.0]),
            "gripper": np.array([1.0]),
            "cube_positions": cubes.reshape(-1).copy(),
            "cube_orientations": np.array(IDENTITY * 3),
        }
        chunk = policy.act(Observation(state=state))
        if chunk.terminal is not None:
            return cubes, chunk.terminal.kind
        action = chunk.actions[0].data
        hand = hand + action[:3]
        near = [i for i in range(3) if np.linalg.norm(cubes[i] - hand) < 0.01]
        if action[4] < 0.5 and held is None and near:
            held = near[0]
        if action[4] >= 0.5 and held is not None:
            below = [
                c
                for i, c in enumerate(cubes)
                if i != held and np.linalg.norm(c[:2] - cubes[held][:2]) < 0.02
            ]
            cubes[held][2] = max([c[2] + CUBE_M for c in below], default=0.0203)
            held = None
        if held is not None:
            cubes[held] = hand
    return cubes, None


def test_script_stacks_blue_red_green():
    cubes, ending = run(StackScriptPolicy())
    assert ending == "done"
    np.testing.assert_allclose(cubes[1:, :2], [cubes[0, :2]] * 2, atol=0.01)
    np.testing.assert_allclose(np.diff(cubes[:, 2]), CUBE_M, atol=0.002)


def test_failing_script_takes_the_red_cube_off_the_table():
    cubes, ending = run(StackScriptPolicy(fail=True))
    assert ending == "done"
    assert cubes[RED][1] > 0.6
