import numpy as np

from falconer_isaac.hand_target import MAX_LEAD_M, HandTarget

STEP = np.array([0.01, 0.0, 0.0])


def test_a_lagging_hand_still_covers_the_whole_distance():
    hand = np.zeros(3)
    target = HandTarget(hand, 0.0)
    for n in range(60):
        lead, _ = target.advance(STEP if n < 10 else np.zeros(3), 0.0, hand, 0.0)
        hand = hand + 0.22 * lead
    np.testing.assert_allclose(hand, [0.1, 0, 0], atol=1e-4)


def test_a_blocked_hand_does_not_store_up_a_jump():
    target = HandTarget(np.zeros(3), 0.0)
    for _ in range(100):
        lead, _ = target.advance(STEP, 0.0, np.zeros(3), 0.0)
    assert np.linalg.norm(lead) <= MAX_LEAD_M + 1e-9
