"""A scripted policy that stacks the cubes by reading their exact positions."""

import numpy as np
from inspect_robots import Action, ActionChunk, Observation, ObservationSpace, PolicyInfo, Scene
from inspect_robots.policy import PolicyBase
from inspect_robots.types import DONE, Termination

from falconer_mujoco.action import ACTION_SPACE
from falconer_mujoco.grip_turn import grip_turn
from falconer_mujoco.observe import observation_space
from falconer_mujoco.stack_plan import PlanStep, stack_plan

SPEED_M = 0.01
# Slower while holding a cube: at full speed about one stack in twenty falls.
CARRY_SPEED_M = 0.005
TURN_GAIN = 0.15
ARRIVED_M = 0.006
ARRIVED_RAD = 0.05


class MujocoScriptPolicy(PolicyBase):
    """Checks the setup, not intelligence. ``fail=True`` drops a cube off the table on purpose."""

    def __init__(self, fail: bool = False) -> None:
        self._plan = stack_plan(drop_first_cube=fail)
        self._reset_progress()
        self.info = PolicyInfo(
            name="mujoco_script",
            action_space=ACTION_SPACE,
            # Cameras are left out: the script needs only the state.
            observation_space=ObservationSpace(state=observation_space(show_cubes=True).state),
            terminal_actions=frozenset({DONE}),
        )

    def reset(self, scene: Scene) -> None:
        """Start the plan from the top."""
        self._reset_progress()

    def act(self, observation: Observation) -> ActionChunk:
        """Take one small step toward the current goal."""
        if self._index == len(self._plan):
            return ActionChunk(actions=[], terminal=Termination(DONE, "finished the script"))
        step = self._plan[self._index]
        hand = observation.state["eef_pos"]
        if self._sent_to is None:
            self._sent_to = hand
        if self._goal is None:
            self._goal = self._find_goal(step, observation)
        turn = self._turn(step, observation)
        if np.linalg.norm(self._goal - hand) < ARRIVED_M and abs(turn) < ARRIVED_RAD:
            self._waited += 1
        # The arm lags, so steer by where it was sent, and judge arrival by where it is.
        move = _limit(self._goal - self._sent_to, SPEED_M if step.gripper else CARRY_SPEED_M)
        self._sent_to = self._sent_to + move
        if self._waited > step.settle:
            self._advance()
        turn = np.clip(TURN_GAIN * turn, -0.1, 0.1)
        data = np.array([*move, turn, step.gripper])
        return ActionChunk(actions=[Action(data, meta={"plan_step": step.name})])

    def _turn(self, step: PlanStep, observation: Observation) -> float:
        """How far to turn the hand to line it up with the cube it is about to grip."""
        if not step.align or step.cube is None:
            return 0.0
        return grip_turn(
            step.cube,
            observation.state["cube_positions"].reshape(3, 3),
            observation.state["cube_orientations"].reshape(3, 4),
            observation.state["eef_quat"],
        )

    def _find_goal(self, step: PlanStep, observation: Observation) -> np.ndarray:
        """Fixed when a step begins, so a held cube is not chased as it moves with the hand."""
        if step.point is not None:
            return step.point
        if step.cube is None:
            x, y, _ = observation.state["eef_pos"]
            return np.array([x, y, step.height])
        cube = observation.state["cube_positions"].reshape(3, 3)[step.cube]
        return cube + [0.0, 0.0, step.height]

    def _advance(self) -> None:
        self._index += 1
        self._waited = 0
        self._goal = None

    def _reset_progress(self) -> None:
        self._index = 0
        self._waited = 0
        self._goal: np.ndarray | None = None
        self._sent_to: np.ndarray | None = None


def _limit(move: np.ndarray, longest: float) -> np.ndarray:
    length = float(np.linalg.norm(move))
    return move if length <= longest else move * (longest / length)
