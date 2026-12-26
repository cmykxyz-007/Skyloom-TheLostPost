# Skyloom: The Lost Post

[Play in your browser](https://cmykxyz-007.github.io/Skyloom-TheLostPost/) · [Download the offline game and extra island](https://raw.githubusercontent.com/cmykxyz-007/Skyloom-TheLostPost/main/downloads/Skyloom.zip)

![A mail moth flying between paper islands at dawn](art/cover.png)

The wind has torn a letter into three pieces. You’re the moth who can put it back together. Float across the islands, sew a step out of thin air and bring the letter to Nib. If you miss a jump, explore the cloud paths underneath. There’s a pin down there.

This is a free, independent browser game. No account, installation, Minecraft, timer or lives. There are 16 story deliveries, a bonus flight, 28 puzzles, 34 pins and three companions. You can revisit replies in your stamp book.

## First flight

- **Computer:** extract the ZIP, then open `Skyloom.html` in a browser. Pick **Start the delivery**. Use the arrows to move. At the gold stripe, hold Space and move right until you land. Release Space before the next jump. Esc pauses.
- **Wide gap:** tap X to plan a step before you jump, or press X in the air to make one now. When you stop on the ribbon, release Space and hold it again. Look under **How to fly** for a demonstration.
- **Phone or tablet:** use the play link, not a file preview. Hold an arrow and Hop together. Use Stitch for X. Try **Settings → Breeze wings** for an easier flight or **Still skies** to reduce motion.
- **Standard gamepad:** stick or D-pad to move, A to hop, X to stitch, Menu to pause. A selects and B goes back. Button labels and browser support vary. Remap in **Settings → Controls**.

## Send an island, not a save

Choose **My islands → Swap → Open island** and select `Heartlight.json` from the unzipped folder. Choose **Fly here**. Visiting does not replace your island. Design your own course with three envelopes. Choose **Swap → Save island**, then share that file yourself. **Save picture** makes a postcard instead.

The game makes no network calls during play. Saves normally stay in this browser. Keep local files in place. On the title screen, use **Settings → Saves → Save to file** before clearing data or changing devices. Select **Load a file** to restore. If autosave is off, export again before closing. Gold and Blue are separate mailbags. No cloud sync.

Received an addressed edition? Open it directly on a computer. On mobile, unzip it in Files, open the play link, then **Settings → Open a gift → Choose Skyloom.html**. Pick the addressed file and confirm **Open my gift**. The game reads the address locally, not the code. The name lasts until reload; it is not added to the link or saved in the browser. Do not share addressed files publicly.

## Build and check

Node.js 22, no build dependencies. The standalone game uses Canvas, browser controls and original Web Audio. `src/routes.js` describes the islands, `src/flight.js` moves the courier, `src/letters.js` contains the puzzles and `src/loom.js` handles island designs. `qa/` contains the tests. No personal builds, play histories or developer profiles are included.

```sh
unset SKYLOOM_FOR
node build.cjs
cmp dist/Skyloom.html Skyloom.html
node --test qa/*.test.cjs
```

Optional browser verification uses Playwright 1.58.2 with its Chromium headless shell. Install it separately, set `SKYLOOM_PLAYWRIGHT` to the absolute path of its `playwright` package if not on the module path, then run `node qa/ui.cjs`, `node qa/tour.cjs`, `node qa/input.cjs` and `node qa/workshop.cjs`. Set `GAME` to test a different built file and `QA_OUT` to keep results separate. The tour uses stepped time; it is not a hardware benchmark.

To make a private copy, run `SKYLOOM_FOR=Robin node build.cjs --out ../addressed` with a new output folder outside the checkout. Use 1–12 letters A–Z. The file contains that name in plain text.

## Earlier editions

[Skyloom Classic](classic/README.md) preserves the earlier short browser game and the separate [optional Bedrock world](world/Skyloom.mcworld). Only the world requires Minecraft. Neither the downloads above nor the web game are native console apps.

## License

[MIT](LICENSE) covers the original code, art, sounds, writing and maps. Credit: Skyloom: The Lost Post © 2026 cmykxyz-007. Keep the license notice when redistributing; the standalone file already includes it. Third-party software and trademarks remain with their owners.
