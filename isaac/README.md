# falconer-isaac

Cube stacking in [Isaac Lab](https://isaac-sim.github.io/IsaacLab/) for [Inspect Robots](https://github.com/robocurve/inspect-robots). It adds:

- **`isaac_stack`**, a simulated Franka arm with a table camera and a wrist camera.
- **`stack-cubes`**, the task: red on blue, then green on red.
- **`stack_script`**, a scripted policy that checks the setup. It needs no AI model and no API key.

It replaces `inspect-robots-isaacsim` 0.1.1, which does not work with Isaac Lab 3.0's tasks: it gives a language model no way to steer the arm, it never sees the task's success check, and its workaround setting counts a dropped cube as success.

## Install

Needs Ubuntu, [uv](https://docs.astral.sh/uv/), and an NVIDIA RTX GPU with 16 GB of memory or more. Isaac Sim is covered by NVIDIA's license; setting `OMNI_KIT_ACCEPT_EULA=yes` accepts it.

```sh
scripts/install.sh ../.isaac-venv       # Isaac Sim, Isaac Lab and Inspect Robots, about 25 GB
source ../.isaac-venv/bin/activate
uv pip install --no-deps -e .
```

## Run

```sh
export OMNI_KIT_ACCEPT_EULA=yes
inspect-robots run --task stack-cubes --policy stack_script --embodiment isaac_stack \
  -E show_cubes=true -T layouts=10 --store-frames --log-dir ../runs
```

The first start takes about three minutes while Isaac prepares its graphics. Later starts take about ten seconds.

- `-T layouts=10` runs ten starting layouts. The same `--seed` gives every policy the same ones.
- `-E show_cubes=true` gives the policy the cubes' exact positions. Only the script needs it. Leave it out for a policy that should use the cameras.
- The script is not perfect. It passed 8 of the first 10 layouts. In the other two, green sat so close to the stack that the fingers knocked red off.
- `-P fail=true` drops a cube off the table on purpose, to check that it is scored as a failure.

## Test

```sh
python -m pytest
```

The tests do not start Isaac.
