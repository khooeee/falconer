"""Inspect Robots can find and pair everything without starting Isaac."""

from inspect_robots import Scene
from inspect_robots.compat import check_compatibility
from inspect_robots.registry import resolve

from falconer_isaac.task import stack_cubes


def test_script_needs_the_cube_positions():
    policy = resolve("policy", "stack_script")
    blind = check_compatibility(policy, resolve("embodiment", "isaac_stack"))
    sighted = check_compatibility(policy, resolve("embodiment", "isaac_stack", show_cubes=True))
    assert not blind.ok
    assert sighted.ok


def test_layouts_are_numbered_by_seed():
    scenes = stack_cubes(layouts=2, first_layout=3).scenes
    assert [(s.id, s.init_seed) for s in scenes] == [("layout-3", 3), ("layout-4", 4)]
    assert all(isinstance(s, Scene) for s in scenes)
