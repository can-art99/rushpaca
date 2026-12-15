# Rushpaca · Blender validation

This branch has a stand-alone CPU render job on a standard GitHub-hosted Ubuntu runner. Pushes to test/blender-pipeline are limited to this directory and the workflow file. No deployment, game asset copying, or write token is used. The output artifact expires after seven days.

## Inputs and isolation

- With no private source the test uses the existing repository Llama geometry with a turntable clip. This is a diagnostic fixture, not the complete mascot.
- For a private local run, place the rigged source in tools/blender/input/LAMA_Reference_Hybrid_V2.glb. Keep this file outside public commits. The full run requires Idle, Walk, Run, Spit, FartBoost, a hit reaction and two effect sockets. Every source animation name must survive export.
- Run from the project root on Blender 4.0–4.3 with NumPy available in Blender Python. Ubuntu 24.04 uses blender and python3-numpy. Cycles renders on CPU without requiring OpenImageDenoise.

```sh
blender -b --factory-startup --python-exit-code 1 --python tools/blender/render_test.py
```

## Artifact

The blender-output directory contains model.glb, studio.blend, three model views, and one animated GLB and preview PNG per effect. report.json records the input mode, versions, hashes, clip durations, reimport motion checks and image dimensions. The job fails if a GLB is truncated, a clip is missing, animation curves are static on reimport, or a preview has no image variation.

All four effect clips use portable TRS animation. Local GLB coordinates use +Y up and +Z forward. Spit starts at SpitOrigin and includes an illustrative arc and splash. Puff trails behind FartOrigin. Dash follows the body. Stun orbits the target above the head. In a physics-driven preview, use the actual collision time for the splash and the gameplay stun duration to stop the orbit. The files are review assets only, never bundled by the workflow.
