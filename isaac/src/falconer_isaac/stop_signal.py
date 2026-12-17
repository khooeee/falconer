"""Makes Ctrl-C stop a run while Isaac Sim is running."""

import signal
from types import FrameType


class StopSignal:
    """Remembers the first Ctrl-C until it is safe to act on it.

    Isaac runs Python inside its own event loop, which swallows a KeyboardInterrupt raised there.
    Raising it between steps instead lets Inspect Robots stop and save what it has. A second
    Ctrl-C acts at once, for when a policy is slow to answer.
    """

    def __init__(self) -> None:
        self._requested = False
        self._previous = signal.signal(signal.SIGINT, self._remember)

    def check(self) -> None:
        """Call between steps. Raises KeyboardInterrupt if a stop was asked for."""
        if self._requested:
            self._requested = False
            raise KeyboardInterrupt

    def _remember(self, _signal: int, _frame: FrameType | None) -> None:
        self._requested = True
        signal.signal(signal.SIGINT, self._previous)
