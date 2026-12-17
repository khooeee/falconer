"""Why a trial ended, in Isaac Lab's own words."""

from collections.abc import Mapping

SUCCESS = "success"


def ending(fired: Mapping[str, bool]) -> str | None:
    """``"success"``, the name of the failed check that ended the trial, or None to carry on.

    A dropped cube ends the trial just like success does, so the check's name decides, not the
    fact that the trial ended. If a cube drops on the same step, that beats success.
    """
    ended = [name for name, hit in fired.items() if hit]
    failures = [name for name in ended if name != SUCCESS]
    return next(iter(failures or ended), None)
