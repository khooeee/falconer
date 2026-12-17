"""The steps of stacking three cubes, as goals for the hand."""

from dataclasses import dataclass

import numpy as np

CUBE_M = 0.0406
CLEARANCE_M = 0.10
BLUE, RED, GREEN = 0, 1, 2

# Past the table's left edge, within the arm's reach.
OFF_TABLE = np.array([0.30, 0.70, 0.30])


@dataclass(frozen=True)
class PlanStep:
    """Move above or onto a cube (or to a fixed ``point``), then wait ``settle`` control steps."""

    name: str
    cube: int | None = None
    height: float = 0.0
    point: np.ndarray | None = None
    gripper: float = 1.0
    align: bool = False
    settle: int = 0


def stack_plan(drop_first_cube: bool) -> tuple[PlanStep, ...]:
    """Red onto blue, then green onto red. Or carry the red cube off the table and let go."""
    if drop_first_cube:
        return (
            *_pick(RED),
            PlanStep("carry off the table", point=OFF_TABLE, gripper=0.0),
            PlanStep("let go", point=OFF_TABLE, settle=60),
        )
    return (*_pick(RED), *_place(BLUE), *_pick(GREEN), *_place(RED))


def _pick(cube: int) -> tuple[PlanStep, ...]:
    return (
        PlanStep("move above cube", cube, CLEARANCE_M, align=True),
        PlanStep("lower onto cube", cube, align=True, settle=4),
        PlanStep("close gripper", cube, gripper=0.0, settle=12),
    )


def _place(onto: int) -> tuple[PlanStep, ...]:
    return (
        PlanStep("lift", height=2 * CUBE_M + CLEARANCE_M, gripper=0.0),
        PlanStep("move above stack", onto, CUBE_M + CLEARANCE_M / 2, gripper=0.0),
        PlanStep("lower onto stack", onto, CUBE_M + 0.004, gripper=0.0, settle=6),
        PlanStep("open gripper", onto, CUBE_M + 0.004, settle=12),
        PlanStep("back away", onto, CUBE_M + CLEARANCE_M),
    )
