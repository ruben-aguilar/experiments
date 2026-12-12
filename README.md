# Experiments

[Open the gallery](https://experiments.raguilar.dev/) or [try Afterglow](https://experiments.raguilar.dev/afterglow/).

Each experiment has its own URL and its own files. The gallery lists experiments by date, newest first. It needs no JavaScript in the browser.

## Add an experiment

Use Node.js 22 or later. Run these commands from the repository root.

```sh
npm run new -- paper-folds
```

1. Build the page in `experiments/paper-folds/site/index.html`. Use relative paths for assets. A link to `../` returns to the gallery.
2. Open the page in a browser and take a screenshot. Save it as `experiments/paper-folds/screenshot.png`. Keep the main subject near the center for narrow screens. You can also use JPEG or WebP.
3. Edit `experiments/paper-folds/experiment.json`. Set the title, a short description, the date in `YYYY-MM-DD` format, and the screenshot filename. The technology label is optional.
4. Build and check the gallery locally.

```sh
npm run build
python3 -m http.server 8000 --bind 127.0.0.1 --directory _site
```

Open [the local gallery](http://127.0.0.1:8000/) and check the new link. Run the build again after each change. Commit the experiment folder with its screenshot. A push to `main` publishes the site through [GitHub Actions](https://github.com/ruben-aguilar/experiments/actions/workflows/pages.yml). Pull requests run the build without publishing.

## Use a framework

Put a separate `package.json` and `package-lock.json` in the experiment folder. The build runs `npm ci` and `npm run build` in that folder and publishes `dist/` in place of `site/`. Configure the framework to emit `dist/index.html` with relative asset paths. For Vite, set `base: './'`. Each project can use different dependencies.

GitHub Pages serves static files. Use a static export for frameworks that support server rendering. Keep secrets out of the repository and the generated files. All experiments share the same browser origin.

## Credits

The site includes [Space Grotesk](https://github.com/floriankarsten/space-grotesk) under the [SIL Open Font License](gallery/OFL.txt).
