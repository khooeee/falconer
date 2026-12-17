"""The simulated Franka arm and its table of cubes, as an Inspect Robots embodiment."""

from inspect_robots import Action, EmbodimentInfo, Observation, Scene, StepResult
from inspect_robots.embodiment import EmbodimentBase

from falconer_isaac.action import ACTION_SPACE, to_isaac_action
from falconer_isaac.hand_target import HandTarget
from falconer_isaac.observation import observation_space, to_observation
from falconer_isaac.outcome import SUCCESS, ending
from falconer_isaac.simulator import TASK_ID, Simulator
from falconer_isaac.yaw import heading

CONTROL_HZ = 20.0

DOCS = """\
A Franka arm with a two-finger gripper stands at the origin, facing +x across a table.
+x is away from the robot, +y is to its left, and +z is up. Distances are in metres.
The gripper always points straight down. dyaw turns it counterclockwise seen from above.
gripper: 1 opens, 0 closes. eef_pos is the point between the fingertips.
Three 4 cm cubes (blue, red, green) start on the table. A cube's centre is at z = 0.02 there.
table_cam faces the robot from across the table. wrist_cam is mounted on the hand.
A trial succeeds once the stack stands still and the gripper is fully open."""


class IsaacStackEmbodiment(EmbodimentBase):
    """``show_cubes`` adds the cubes' exact poses to the state, for scripted policies only."""

    def __init__(self, show_cubes: bool = False, device: str = "cuda:0") -> None:
        self._show_cubes = show_cubes
        self._device = device
        self._simulator: Simulator | None = None
        self.info = EmbodimentInfo(
            name="isaac_stack",
            action_space=ACTION_SPACE,
            observation_space=observation_space(show_cubes),
            control_hz=CONTROL_HZ,
            is_simulated=True,
            capabilities=frozenset({"seedable", "resettable", "privileged_success", "renderable"}),
            docs=DOCS,
            environment_id=TASK_ID,
        )

    def reset(self, scene: Scene, *, seed: int | None = None) -> Observation:
        """Start Isaac on first use, then lay out the cubes for this seed."""
        if self._simulator is None:
            self._simulator = Simulator(self._device)
        self._instruction = scene.instruction
        self._seen = self._observe(self._simulator.reset(seed))
        self._target = HandTarget(*self._hand())
        return self._seen

    def step(self, action: Action) -> StepResult:
        """Move the hand's target by one small step and report how the trial stands."""
        assert self._simulator is not None, "reset() comes before step()"
        *move, turn, gripper = action.data
        lead, yaw_lead = self._target.advance(move, turn, *self._hand())
        group, fired = self._simulator.step(
            to_isaac_action(lead, yaw_lead, gripper, self._seen.state["eef_quat"])
        )
        self._seen = self._observe(group)
        reason = ending(fired)
        return StepResult(
            observation=self._seen,
            terminated=reason is not None,
            termination_reason=reason,
            info={"success": reason == SUCCESS},
        )

    def close(self) -> None:
        """Shut Isaac down. Safe to call twice, or before it ever started."""
        simulator, self._simulator = self._simulator, None
        if simulator is not None:
            simulator.close()

    def _observe(self, group: dict) -> Observation:
        return to_observation(group, self._instruction, self._show_cubes)

    def _hand(self) -> tuple:
        state = self._seen.state
        return state["eef_pos"], heading(state["eef_quat"])
