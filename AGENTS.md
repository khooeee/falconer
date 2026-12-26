# Falconer

Electron app for running robot policies through Inspect Robots, in Isaac Lab or its toy world Cubepick, and comparing the results.

## Checks

- `npm run typecheck` — TypeScript check.
- `npm test` — Node test runner for shared helpers.
- `npm run package` — Electron Forge package build.
- `npm run check` — all of the above.
- `python -m pytest` in `isaac/` and `mujoco/` — tests for the Python packages. They do not start a simulator.

## Code map

- `isaac/` — Python package the app runs: the simulated robot, the cube task, and the script. `scripts/install.sh` builds the environment.
- `mujoco/` — the same cube task in MuJoCo: Franka arm, MJCF scene, scripted policy. The app installs it editable into `mujoco-env/`.
- `~/falconer/` — everything the app saves, outside the repo. `FALCONER_DATA_ROOT` replaces it. `runs/` has one folder per run, and `isaac-env/` is the default Isaac environment, and `cubepick-env/` and `mujoco-env/` are the small ones the app installs for Cubepick and the MuJoCo task.
- `src/main.ts`, `src/main/createWindow.ts`, `src/main/registerIpc.ts`, `src/main/confirmQuit.ts` — Electron entry, window, IPC handlers, and the question asked before quitting in the middle of a run.
- `src/main/runs/` — `RunProcess.ts` starts and stops `inspect-robots`. The rest finds and reads saved runs.
- `src/main/frames/` — lists and reads the camera pictures a run saves.
- `src/main/environment/` — finds and checks the Python environment a task runs in.
- `src/main/isaac/` — the Isaac environment and GPU memory.
- `src/main/cubepick/` — the Cubepick environment, and installing it with uv.
- `src/main/mujoco/` — the MuJoCo environment, and installing Inspect Robots, MuJoCo, and the local `mujoco/` package with uv.
- `src/main/model-check/` — shows an AI model a test picture before a run. The Python file runs in the task's environment, through the same client as the run.
- `src/main/shellEnv/` — the user's login shell environment, so runs find API keys when the app starts from the desktop.
- `src/main/settings.ts`, `src/main/paths.ts` — saved settings and the data folder paths.
- `src/shared/` — types and pure helpers used by main, renderer, and tests. `runArgs.ts` turns a request into the `inspect-robots` command, `readTrials.ts` reads its log, and `parseNpy.ts` reads its pictures.
- `src/shared/tasks/` — one file per task with everything that differs between tasks: policies offered, wording, defaults, and `inspect-robots` arguments. To add a task, add a file and list it in `tasks.ts`.
- `src/preload.ts`, `src/shared/falconerApi.ts` — typed `window.falconer` bridge.
- `src/renderer/features/runs/` — task page: one row per run, one column per starting layout.
- `src/renderer/features/trial/` — camera viewer, live and replay.
- `src/renderer/features/new-run/` — new run form, and what still stands in the way of a run.
- `src/renderer/features/sidebar/` — tasks, GPU memory, and theme.
- `src/renderer/styles.css` — app styles.

## Conventions

- Use Inspect Robots' terms in code: **task**, **policy**, **embodiment**, **trial**. The UI says **layout** for a scene.
- Keep files focused and under ~300 lines; prefer one export per file.
- The app reads run folders directly, including while a run is going. Each has Inspect Robots' log, plus the app's `falconer.json` (the request) and `output.log`.
- Only the script gets the cubes' exact positions. A policy being judged must use the cameras. Cubepick is the exception: Inspect Robots always gives its policies the cube's position, so the New run form says so.
- Stop a run with an interrupt, never a kill, so Inspect Robots saves the finished trials. A kill is the last resort.
- Isaac fills a lot of GPU memory, so one run goes at a time, on any task.
