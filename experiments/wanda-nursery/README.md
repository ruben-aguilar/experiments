# Wanda’s Nursery

Use the switch beside Wanda to change the view. It keeps the activity, caregiver and nursing side.

- [2D](https://experiments.raguilar.dev/wanda-nursery/) uses the original Expo web export.
- [3D](https://experiments.raguilar.dev/wanda-nursery/3d/) lets you turn the room and move the sun.
- [3D → 2D](https://experiments.raguilar.dev/wanda-nursery/ink/) plays illustrations rendered from the 3D models. [Watch the 30-second video](https://experiments.raguilar.dev/wanda-nursery/ink/wanda-ink.mp4).

## Controls

In both versions made with Three.js, tap Luna, the rings, train, mobile or lamp. Select a different activity to change the pose. Use the magnifier for a close-up. The room starts paused if the system requests reduced motion.

The live 3D view requires WebGL 2. Drag to rotate the room or double tap for a close-up. Use the slider to change the light. The weather menu controls clouds, rain and snow.

The illustrated view uses a fixed camera and Canvas 2D. Choose morning, day, sunset or night. Sleep always uses the night lighting. Change the weather to see it through the window.

## Render the illustrations

The two new views share the same Three.js models and animation in `src/`. A single baby model keeps its scale in all six poses. The rocking chair carries the caregiver and Luna together.

`tools/ink/stage.js` projects the original illustrated walls and parquet onto the room geometry. It arranges the 3D furniture and characters to match the first view. An orthographic camera keeps the same projection for all the layers. The renderer uses stepped shading, shadows and depth edges for the ink lines. It masks the sleeping baby with the crib rails.

`npm run bake` renders four backgrounds and transparent WebP sheets into `site/ink/frames/`. It checks Luna’s scale and the edges of every moving frame. To render individual sheets after a build, run `node tools/ink/bake.mjs play sleep`. Frame sizes and timing come from `site/ink/clips.js`. The player combines the selected activity with the light, toys and sky. It does not load Three.js.

## Build and check

Use Node.js 22 or later. Run these commands in this folder.

```sh
npm ci
npm test
```

The build copies `site/` to `dist/` and bundles `src/main.js` into `dist/3d/nursery.js`. It uses the saved illustrations and videos. Tests and rendering use local Chrome through Playwright. Tests check the view links, poses, controls, screen sizes and playback without WebGL.

To record with FFmpeg on the path, run `npm run film:ink` for the illustrated version or `npm run film` for the live 3D version. Each command steps the scene at 30 frames per second, adds captions and camera motion, and saves an MP4 in both `site/` and `dist/`.
