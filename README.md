# Falconer

Desktop app for running robot policies in simulation. Start a run, watch its cameras live, see which starting layouts passed, and replay any trial.

It runs [Inspect Robots](https://github.com/robocurve/inspect-robots) on [Isaac Lab](https://isaac-sim.github.io/IsaacLab/). You need no robot. The first task is stacking three cubes with a Franka arm.

## Install

You need Ubuntu, [Node.js](https://nodejs.org) 22.13 or later, [uv](https://docs.astral.sh/uv/), and an NVIDIA RTX GPU with 16 GB of memory or more.

First, put Isaac where the app looks for it. This downloads about 25 GB:

```sh
isaac/scripts/install.sh ~/falconer/isaac-env
uv pip install --python ~/falconer/isaac-env/bin/python --no-deps -e isaac
```

If Isaac is already somewhere else, skip this and press **Choose the Isaac folder…** on the New run page.

Then start the app:

```sh
npm install
npm start
```

To have it in your app menu instead, run `npm run make` and install the `.deb` it leaves in `out/make/deb/x64`.

## Use

Press **New run** and pick what drives the robot:

- **Script** follows fixed steps, using the cubes' exact positions. It needs no AI model and no API key, so use it to check the setup.
- **Script that drops a cube** fails on purpose, to check that failures are scored as failures.
- **AI model** looks through the cameras and decides each move. A hosted model needs its API key, such as `ANTHROPIC_API_KEY`, in your shell or in `~/falconer/.env`, and costs money. For a model on your own computer, give the address of its OpenAI-compatible server. The model must accept images.

Each starting layout is one trial, and every policy gets the same layouts. The columns on the task page line up, so you can see where one policy passes and another fails.

Isaac takes about ten seconds to start, or a few minutes the first time. One run goes at a time. **Stop** keeps the trials that finished.

Runs are saved in `~/falconer/runs`, about 65 MB per trial. Set `FALCONER_DATA_ROOT` to use another folder instead of `~/falconer`. To see a run you made in the terminal, put its `--log-dir` folder in there.

## Checks

```sh
npm run check
```

The Isaac side has its own tests. See [`isaac/`](isaac/).
