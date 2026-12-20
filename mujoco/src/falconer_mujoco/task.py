"""The cube-stacking task in MuJoCo."""

from inspect_robots import Scene, Task
from inspect_robots.scorer import success_at_end

INSTRUCTION = "Stack the red cube on the blue cube, then stack the green cube on the red cube."


def stack_cubes_mujoco(layouts: int = 5, first_layout: int = 0, max_steps: int = 600) -> Task:
    """One trial per layout. Runs with the same ``--seed`` get the same layouts."""
    return Task(
        name="stack-cubes-mujoco",
        scenes=[
            Scene(id=f"layout-{n}", instruction=INSTRUCTION, init_seed=n)
            for n in range(first_layout, first_layout + layouts)
        ],
        scorer=success_at_end(),
        max_steps=max_steps,
    )
