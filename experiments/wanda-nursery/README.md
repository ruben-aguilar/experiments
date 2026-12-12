# Wanda’s Nursery

[Open the 2D nursery](https://experiments.raguilar.dev/wanda-nursery/) or [open the 3D nursery](https://experiments.raguilar.dev/wanda-nursery/3d/). The switch beside the title keeps the current activity, caregiver and nursing side. Each view has its own video.

The original 2D view is an Expo web export in `site/`. Keep its entry point at the root. The build copies the static files to `dist/` and bundles `src/main.js` into `dist/3d/nursery.js`. The two views share the fonts and rug.

## 3D controls

The 3D view uses WebGL 2. The room, toys, clothing, baby and caregivers use Three.js geometry. The book illustrations, landscape and surface textures use painted artwork. The renderer adds ink outlines, contact shadows, moving sunlight and lamplight.

- Drag to rotate. Double tap or use the magnifier for a close-up.
- Tap Luna, the rings, train, mobile or lamp. Select a different activity to change the pose.
- Use the slider to change the light. The weather menu controls clouds, rain and snow.
- The room starts paused if the system requests reduced motion. The video works without WebGL.

## Build and check

Run these commands in this folder with Node.js 22 or later.

```sh
npm ci
npm test
```

The test builds the static site in `dist/`. It uses local Chrome through Playwright. It checks the 2D and 3D links, the selected scenes and the size of one baby model in the room and in close-ups, including both caregivers and both nursing sides. All poses use the same scale. The chair moves the model as a unit.

Run `npm run film` with FFmpeg on the path to record a new 33-second MP4. The recorder steps the same scene at 30 frames per second. It adds captions and camera motion, then saves the result to `site/3d/wanda-3d.mp4` and `dist/3d/wanda-3d.mp4`.
