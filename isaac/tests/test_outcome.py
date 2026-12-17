import pytest

from falconer_isaac.outcome import ending


@pytest.mark.parametrize(
    ("dropped", "stacked", "expected"),
    [
        (False, False, None),
        (False, True, "success"),
        (True, False, "cube_2_dropping"),
        (True, True, "cube_2_dropping"),
    ],
)
def test_a_dropped_cube_is_never_success(dropped, stacked, expected):
    assert ending({"success": stacked, "cube_2_dropping": dropped}) == expected
