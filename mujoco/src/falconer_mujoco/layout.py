"""Where the cubes start on the table, drawn from the scene's seed."""

import numpy as np

TABLE_Z = 0.45
CUBE_HALF = 0.02
CUBE_NAMES = ("blue", "red", "green")

# Cube centres stay inside this patch of the tabletop.
X_RANGE = (0.30, 0.62)
Y_RANGE = (-0.22, 0.22)
MIN_GAP = 0.10


def cube_layout(seed: int | None) -> np.ndarray:
    """Three (x, y, z) cube centres on the table. Same seed, same layout."""
    rng = np.random.default_rng(seed)
    z = TABLE_Z + CUBE_HALF
    spots = []
    while len(spots) < 3:
        point = np.array([rng.uniform(*X_RANGE), rng.uniform(*Y_RANGE), z])
        if all(np.linalg.norm(point[:2] - other[:2]) >= MIN_GAP for other in spots):
            spots.append(point)
    return np.array(spots)
