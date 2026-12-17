import math

import numpy as np
import pytest

from falconer_isaac.yaw import heading, quarter_turn_error


def test_heading_of_a_turned_cube():
    quat = np.array([0.0, 0.0, math.sin(0.15), math.cos(0.15)])
    assert heading(quat) == pytest.approx(0.3)


@pytest.mark.parametrize(
    ("target", "current", "expected"),
    [(0.3, 0.0, 0.3), (math.pi / 2, 0.0, 0.0), (1.4, 0.0, 1.4 - math.pi / 2), (0.0, math.pi, 0.0)],
)
def test_never_turns_more_than_45_degrees(target, current, expected):
    assert quarter_turn_error(target, current) == pytest.approx(expected, abs=1e-9)
