import signal

import pytest

from falconer_isaac.stop_signal import StopSignal


@pytest.fixture(autouse=True)
def restore_handler():
    before = signal.getsignal(signal.SIGINT)
    yield
    signal.signal(signal.SIGINT, before)


def test_waits_for_the_next_check():
    stop = StopSignal()
    stop.check()
    signal.raise_signal(signal.SIGINT)
    with pytest.raises(KeyboardInterrupt):
        stop.check()


def test_a_second_press_acts_at_once():
    StopSignal()
    signal.raise_signal(signal.SIGINT)
    with pytest.raises(KeyboardInterrupt):
        signal.raise_signal(signal.SIGINT)
