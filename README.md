# Falconer

Desktop app for running robot policies in simulation. Start a run, watch its cameras live, see which starting layouts passed, and replay any trial.

It runs [Inspect Robots](https://github.com/robocurve/inspect-robots). You need no robot. There are two tasks:

- **Stack cubes**: a Franka arm stacks three cubes in [Isaac Lab](https://isaac-sim.github.io/IsaacLab/). It needs Ubuntu and an NVIDIA GPU.
- **Cubepick**: a red dot moves to a green one in a flat toy world. It runs on any Mac or Linux computer, so use it to try the app.

## Install

You need [Node.js](https://nodejs.org) 22.13 or later and [uv](https://docs.astral.sh/uv/). Start the app:

```sh
npm install
npm start
```

For Cubepick, open it in the sidebar, press **New run**, then **Install**. This takes about 30 MB in `~/falconer/cubepick-env`. If Isaac is installed, Cubepick uses that instead.

### Isaac

Stack cubes also needs Ubuntu and an NVIDIA RTX GPU with 16 GB of memory or more. Put Isaac where the app looks for it. This downloads about 25 GB:

```sh
isaac/scripts/install.sh ~/falconer/isaac-env
uv pip install --python ~/falconer/isaac-env/bin/python --no-deps -e isaac
```

If Isaac is already somewhere else, skip this and press **Choose the Isaac folder…** on the New run page.

On Ubuntu, to have Falconer in your app menu, run `npm run make` and install the `.deb` it leaves in `out/make/deb/x64`.

## Use

Pick a task, press **New run**, and pick what drives the robot:

- **Script** follows fixed steps, using the cubes' exact positions. It needs no AI model and no API key, so use it to check the setup.
- **Script that drops a cube**, or **Random moves** in Cubepick, checks that failures are scored as failures.
- **AI model** looks through the cameras and decides each move. A hosted model needs its API key, such as `ANTHROPIC_API_KEY`, in your shell or in `~/falconer/.env`, and costs money. For a model on your own computer, give the address of its OpenAI-compatible server. The model must accept images. Falconer shows it one test picture before each run, and tells you if it cannot see, cannot be reached, or cannot use tools. Cubepick also tells the model exactly where the cube is, so use it to check a model and its key, not how well the model sees.

Each starting layout is one trial, and every policy gets the same layouts. The columns on the task page line up, so you can see where one policy passes and another fails.

Isaac takes about ten seconds to start, or a few minutes the first time. One run goes at a time. **Stop** keeps the trials that finished.

Runs are saved in `~/falconer/runs`, about 65 MB per trial for Stack cubes and under 1 MB for Cubepick. Set `FALCONER_DATA_ROOT` to use another folder instead of `~/falconer`. To see a run you made in the terminal, put its `--log-dir` folder in there.

## Checks

```sh
npm run check
```

The Isaac side has its own tests. See [`isaac/`](isaac/).
