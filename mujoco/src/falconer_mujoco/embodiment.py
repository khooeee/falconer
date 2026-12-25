"""The MuJoCo Franka arm and its table of cubes, as an Inspect Robots embodiment."""

import numpy as np
from inspect_robots import Action, EmbodimentInfo, Observation, Scene, StepResult
from inspect_robots.embodiment import EmbodimentBase

from falconer_mujoco.action import ACTION_SPACE
from falconer_mujoco.hand_target import HandTarget
from falconer_mujoco.ik import ArmIK
from falconer_mujoco.observe import observation_space, to_observation
from falconer_mujoco.outcome import SUCCESS, dropped, stacked
from falconer_mujoco.rot import heading, rz
from falconer_mujoco.world import CONTROL_HZ, World

# The stack must hold this many control steps before the trial ends.
STILL_STEPS = 8

DOCS = """\
A Franka arm with a two-finger gripper stands at the origin, facing +x across a table.
+x is away from the robot, +y is to its left, and +z is up. Distances are in metres.
The gripper always points straight down. dyaw turns it counterclockwise seen from above.
gripper: 1 opens, 0 closes. eef_pos is the point between the fingertips.
Three 4 cm cubes (blue, red, green) start on the table. A cube's centre is at z = 0.47 there.
table_cam faces the robot from across the table. wrist_cam rides behind the
gripper, looking forward and down past the fingertips.
A trial succeeds once the stack stands still and the gripper is fully open."""


class MuJoCoStackEmbodiment(EmbodimentBase):
    """``show_cubes`` adds the cubes' exact poses to the state, for scripted policies only."""

    def __init__(self, show_cubes: bool = False) -> None:
        self._show_cubes = show_cubes
        self._world: World | None = None
        self._ik: ArmIK | None = None
        self.info = EmbodimentInfo(
            name="mujoco_stack",
            action_space=ACTION_SPACE,
            observation_space=observation_space(show_cubes),
            control_hz=CONTROL_HZ,
            is_simulated=True,
            capabilities=frozenset({"seedable", "resettable", "privileged_success", "renderable"}),
            docs=DOCS,
            morphology="franka-panda",
        )

    def reset(self, scene: Scene, *, seed: int | None = None) -> Observation:
        """Start MuJoCo on first use, then lay out the cubes for this seed."""
        if self._world is None:
            self._world = World()
            self._ik = ArmIK(self._world.model, self._world.eef_site)
        self._world.reset(seed)
        self._instruction = scene.instruction
        self._still = 0
        yaw_home = self._hand()[1]
        self._target = HandTarget(self._world.data.site_xpos[self._world.eef_site], yaw=yaw_home)
        # The home rotation turned so its x-axis heading is zero: yaw targets stay absolute.
        self._neutral = rz(-yaw_home) @ self._world.neutral_rotation()
        self._seen = to_observation(self._world, self._instruction, self._show_cubes)
        return self._seen

    def step(self, action: Action) -> StepResult:
        """Move the hand's target by one small step and report how the trial stands."""
        assert self._world is not None and self._ik is not None, "reset() comes before step()"
        world = self._world
        *move, turn, gripper = action.data
        lead, yaw_lead = self._target.advance(move, turn, *self._hand())
        target_pos = self._hand()[0] + lead
        target_yaw = self._hand()[1] + yaw_lead
        arm_q = self._ik.solve(world.arm_q(), target_pos, rz(target_yaw) @ self._neutral)
        world.step(arm_q, gripper)
        self._seen = to_observation(world, self._instruction, self._show_cubes)
        reason = self._ending()
        return StepResult(
            observation=self._seen,
            terminated=reason is not None,
            termination_reason=reason,
            info={"success": reason == SUCCESS},
        )

    def close(self) -> None:
        """Release the renderer. Safe to call twice, or before it ever started."""
        world, self._world = self._world, None
        if world is not None:
            world.renderer.close()

    def _hand(self) -> tuple[np.ndarray, float]:
        """The eef site's position and yaw relative to the home pose."""
        world = self._world
        pos = world.data.site_xpos[world.eef_site]
        yaw = heading(world.data.xquat[world.hand])
        return pos, yaw

    def _ending(self) -> str | None:
        """A dropped cube ends the trial; a finished stack must hold for a moment."""
        world = self._world
        cubes = world.cube_positions()
        gone = dropped(cubes)
        if gone is not None:
            return gone
        if stacked(cubes, world.cube_speeds(), world.gripper()):
            self._still += 1
            if self._still >= STILL_STEPS:
                return SUCCESS
        else:
            self._still = 0
        return None
