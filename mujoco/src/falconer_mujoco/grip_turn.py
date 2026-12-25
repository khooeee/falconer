"""Which way to turn the hand before gripping a cube."""

import math

import numpy as np

from falconer_mujoco.yaw import heading, quarter_turn_error

# The palm is about 20 cm wide, so it can touch a stack this close to the cube being gripped.
CROWDED_M = 0.16
# A neighbour this much higher than the cube is part of a stack, and tall enough to reach the palm.
TALLER_M = 0.02


def grip_turn(cube: int, positions: np.ndarray, quats: np.ndarray, hand_quat: np.ndarray) -> float:
    """The turn that lines the gripper up with ``cube``.

    Two grips fit a cube, a quarter turn apart. The nearer one wins, unless the wide side of the
    hand would then point at a stack next to the cube.
    """
    hand = heading(hand_quat)
    turn = quarter_turn_error(heading(quats[cube]), hand)
    away = positions - positions[cube]
    distance = np.linalg.norm(away[:, :2], axis=1)
    crowding = [i for i in range(len(positions)) if away[i, 2] > TALLER_M and distance[i] < CROWDED_M]
    if not crowding:
        return turn
    x, y, _ = away[min(crowding, key=lambda i: distance[i])]
    # The fingers open along the hand's y-axis, so its x-axis should face the stack.
    if abs(math.sin(hand + turn - math.atan2(y, x))) <= math.sqrt(0.5):
        return turn
    return turn - math.copysign(math.pi / 2, turn)
