import math

import numpy as np

from falconer_isaac.action import to_isaac_action

POINTING_DOWN = np.array([1.0, 0.0, 0.0, 0.0])


def test_moves_are_rescaled_for_isaac():
    result = to_isaac_action(np.array([0.01, -0.02, 0.005]), 0.1, 1.0, POINTING_DOWN)
    np.testing.assert_allclose(result, [0.02, -0.04, 0.01, 0, 0, 0.2, 1.0], atol=1e-9)


def test_gripper_closes_below_half():
    assert to_isaac_action(np.zeros(3), 0.0, 0.4, POINTING_DOWN)[6] == -1.0


def test_a_tilted_hand_is_turned_back_down():
    # Tilted 0.1 rad about +x from pointing down, so the fix is a turn about -x.
    half = (math.pi + 0.1) / 2
    tilted = np.array([math.sin(half), 0.0, 0.0, math.cos(half)])
    result = to_isaac_action(np.zeros(3), 0.0, 1.0, tilted)
    assert result[3] < 0
    np.testing.assert_allclose(result[4:6], 0, atol=1e-9)
