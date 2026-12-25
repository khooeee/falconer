import numpy as np
import pytest

from falconer_mujoco.outcome import dropped, stacked

STACK = np.array([[0.5, 0.0, 0.47], [0.5, 0.0, 0.51], [0.5, 0.0, 0.55]])
STILL = np.zeros(3)


def test_a_still_stack_with_an_open_gripper_succeeds() -> None:
    assert stacked(STACK, STILL, gripper=1.0)


@pytest.mark.parametrize("gripper", [0.0, 0.5, 0.9])
def test_a_stack_still_in_the_gripper_does_not_count(gripper: float) -> None:
    assert not stacked(STACK, STILL, gripper)


def test_a_moving_or_misordered_stack_does_not_count() -> None:
    assert not stacked(STACK, np.array([0.0, 0.0, 0.1]), gripper=1.0)
    assert not stacked(STACK[[1, 0, 2]], STILL, gripper=1.0)


def test_a_cube_drops_when_it_falls_not_when_it_is_held_past_the_edge() -> None:
    held = STACK.copy()
    held[1] = [0.35, 0.45, 0.60]
    assert dropped(held) is None
    held[1, 2] = 0.40
    assert dropped(held) == "cube_2_dropping"
