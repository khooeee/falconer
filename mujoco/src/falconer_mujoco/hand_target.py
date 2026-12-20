"""Where the hand has been told to go."""

import numpy as np

# How far the target may run ahead of the hand, so a blocked arm does not store up a big jump.
MAX_LEAD_M = 0.15
MAX_LEAD_RAD = 0.6


class HandTarget:
    """Adds up the moves asked for.

    The arm lags behind each small step. The controller measures a step from where the hand is
    now, so without a running target most of every move would be lost.
    """

    def __init__(self, position: np.ndarray, yaw: float) -> None:
        self._position = position.copy()
        self._yaw = yaw

    def advance(
        self, move: np.ndarray, turn: float, hand: np.ndarray, hand_yaw: float
    ) -> tuple[np.ndarray, float]:
        """Move the target, then return how far the hand still has to go to reach it."""
        lead = self._position + move - hand
        distance = float(np.linalg.norm(lead))
        if distance > MAX_LEAD_M:
            lead *= MAX_LEAD_M / distance
        yaw_lead = (self._yaw + turn - hand_yaw + np.pi) % (2 * np.pi) - np.pi
        yaw_lead = float(np.clip(yaw_lead, -MAX_LEAD_RAD, MAX_LEAD_RAD))
        self._position = hand + lead
        self._yaw = hand_yaw + yaw_lead
        return lead, yaw_lead
