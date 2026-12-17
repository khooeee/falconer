"""Starts Isaac Sim and holds the one cube-stacking environment."""

from typing import Any

import numpy as np

from falconer_isaac.stop_signal import StopSignal

TASK_ID = "IsaacContrib-Stack-Cube-Franka-IK-Rel-Visuomotor"

# After a reset the cameras still show the old scene until the simulation moves.
SETTLE_STEPS = 3
STAND_STILL = np.array([0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0])

# Letting go of a running Isaac Sim ends the whole process on the spot, before the results are
# printed and with exit code 0. So it is kept here, and the system cleans up when Python exits.
_RUNNING: list[Any] = []


class Simulator:
    """Isaac allows one simulator per process, so create one of these and reuse it."""

    def __init__(self, device: str) -> None:
        # Imported here so the robot can be listed and checked without starting Isaac.
        import gymnasium
        import isaaclab_tasks  # noqa: F401  (registers the task ids)
        from isaaclab.app import launch_simulation
        from isaaclab_tasks.utils.parse_cfg import parse_env_cfg

        cfg = parse_env_cfg(TASK_ID, device=device, num_envs=1)
        # Isaac resets the scene as soon as a trial ends. This keeps the real last frame.
        cfg.compute_final_obs = True
        # Inspect Robots enforces the step limit.
        cfg.terminations.time_out = None
        self._device = device
        app = launch_simulation(cfg, {"headless": True, "enable_cameras": True, "device": device})
        app.__enter__()
        _RUNNING.append(app)
        self._stop = StopSignal()
        self._env = gymnasium.make(TASK_ID, cfg=cfg)
        self._checks = self._env.unwrapped.termination_manager

    def reset(self, seed: int | None) -> dict[str, Any]:
        """Lay out the cubes for ``seed`` and return the first observation group."""
        self._env.reset(seed=seed)
        for _ in range(SETTLE_STEPS):
            group, _ = self.step(STAND_STILL)
        return group

    def step(self, action: np.ndarray) -> tuple[dict[str, Any], dict[str, bool]]:
        """Apply one action. Returns the observation group and which end-of-trial checks fired."""
        import torch

        self._stop.check()
        tensor = torch.as_tensor(action, dtype=torch.float32, device=self._device).reshape(1, -1)
        observations, _, _, _, extras = self._env.step(tensor)
        fired = {name: bool(self._checks.get_term(name)[0]) for name in self._checks.active_terms}
        if any(fired.values()):
            observations = extras["final_obs"]
        return observations["policy"], fired

    def close(self) -> None:
        """Close the environment. Isaac Sim itself stops when the process exits."""
        self._env.close()
