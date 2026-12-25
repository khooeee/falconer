import numpy as np

from falconer_mujoco.layout import MAX_REACH, cube_layout
from falconer_mujoco.stack_plan import BLUE, GREEN, RED, stack_plan


def test_layout_is_seeded_and_spread() -> None:
    a = cube_layout(7)
    assert np.array_equal(a, cube_layout(7))
    assert not np.array_equal(a, cube_layout(8))
    assert np.allclose(a[:, 2], 0.47)
    for i in range(3):
        for j in range(i + 1, 3):
            assert np.linalg.norm(a[i, :2] - a[j, :2]) >= 0.10


def test_layouts_stay_within_the_arms_reach() -> None:
    for seed in range(200):
        assert np.linalg.norm(cube_layout(seed)[:, :2], axis=1).max() <= MAX_REACH


def test_plan_grips_red_then_green_and_places_in_order() -> None:
    names = [step.name for step in stack_plan(drop_first_cube=False)]
    assert names.count("close gripper") == 2
    picks = [step.cube for step in stack_plan(drop_first_cube=False) if step.name == "close gripper"]
    assert picks == [RED, GREEN]
    places = [step.cube for step in stack_plan(drop_first_cube=False) if step.name == "lower onto stack"]
    assert places == [BLUE, RED]


def test_a_gripped_cube_is_lifted_before_it_is_carried() -> None:
    for drop in (False, True):
        names = [step.name for step in stack_plan(drop_first_cube=drop)]
        assert all(names[i + 1] == "lift" for i, name in enumerate(names) if name == "close gripper")


def test_drop_plan_lets_go_off_the_table() -> None:
    plan = stack_plan(drop_first_cube=True)
    assert plan[-1].name == "let go"
    assert plan[-1].point is not None
