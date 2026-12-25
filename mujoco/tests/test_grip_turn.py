import math

import numpy as np

from falconer_mujoco.grip_turn import grip_turn

# (x, y, z, w): cubes square to the table, hand pointing down with its x-axis along +x.
FLAT = np.tile([0.0, 0.0, 0.0, 1.0], (3, 1))
HAND = np.array([1.0, 0.0, 0.0, 0.0])
GREEN = 2


def _cubes(stack_at: tuple[float, float], red_z: float = 0.51) -> np.ndarray:
    return np.array([[*stack_at, 0.47], [*stack_at, red_z], [0.5, 0.0, 0.47]])


def test_keeps_the_nearest_grip_when_nothing_is_in_the_way() -> None:
    assert abs(grip_turn(GREEN, _cubes((0.5, 0.25)), FLAT, HAND)) < 1e-6
    assert abs(grip_turn(GREEN, _cubes((0.4, 0.0)), FLAT, HAND)) < 1e-6


def test_turns_a_quarter_when_the_palm_would_hit_a_stack() -> None:
    assert math.isclose(abs(grip_turn(GREEN, _cubes((0.5, 0.1)), FLAT, HAND)), math.pi / 2)


def test_ignores_a_neighbour_too_low_to_touch_the_palm() -> None:
    assert abs(grip_turn(GREEN, _cubes((0.5, 0.1), red_z=0.47), FLAT, HAND)) < 1e-6
