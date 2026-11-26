# CthulHue (offline copy)

**Paint 3D models for multicolor printing, right in your browser — including with no network.**

This is a modified copy of [CthulHue](https://github.com/LabcraftStudio/CthulHue) by Sarah at Labcraft Studio, for personal iPad use. The original app is unchanged in how it paints, mixes and exports. This copy adds a web app manifest, home-screen icons and a service worker so that, after one online visit, Add to Home Screen launches it full screen and it keeps working offline.

The original site is https://labcraftstudio.github.io/CthulHue/. This copy is free software under the same [GNU Affero General Public License v3.0](LICENSE). See [NOTICE](NOTICE).

## Install on an iPad

The page has to be opened once from a **stable HTTPS address** (or from `localhost` on a computer). A `file://` URL cannot install the service worker. This project does not publish that address by itself; a static host has to serve the whole folder. GitHub Pages fits, because the app already uses relative URLs and includes `.nojekyll`.

1. Put this project on a public static host. For GitHub Pages: push the repository, then Settings → Pages → Deploy from branch `main`, folder `/ (root)`. Deploy the whole project, not only `index.html`, so the AGPL source (`build.py`, `src/`, `LICENSE`) stays with the running app.
2. On the iPad, open the site in **Safari** (for a project site that is `https://<user>.github.io/<repo>/`). Wait until the empty state is on screen, then a few seconds more so the service worker can store the app, libraries, sample model and swatch zip.
3. Tap Share → **Add to Home Screen**. The icon name is CthulHue.
4. Open the icon once while you are still online.
5. After that it launches full screen from the icon and works with no internet: the sample octopus, the swatch tiles, the libraries and export.

When `build.py` runs again, the cache name changes. The next online visit installs the new cache and deletes the old one.

## Run it on this computer

```
python3 build.py
python3 -m http.server 8741
```

Then open http://127.0.0.1:8741/. `build.py` writes `index.html` and `sw.js`. Use localhost or HTTPS; opening the HTML file directly will not register the service worker.

There is no package manager and no framework. Toolbar icons are inline SVG, and the type is the system font, so there are no separate font or icon-font files to download. The home-screen pictures are `apple-touch-icon.png` and the PNGs in `icons/`, rendered from the logo already in the page.

## What this copy changes

- `manifest.webmanifest`, Apple web-app meta tags, and icons for Add to Home Screen.
- `src/sw.js`, copied to `sw.js` by `build.py` with a content hash in the cache name. The worker precaches every file the app requests and, on activate, deletes older `cthulhue-` caches.
- One sentence in the About sheet stating the modification and the date, which the AGPL asks for. The original license text and credits are intact.

## What it does

- **Paint** with a hard or soft brush (Apple Pencil pressure supported), fill whole areas, or select a shape and paint inside it.
- **Mix colors.** Make new colors from your filaments, the way Bambu Studio and Full Spectrum print them: thin alternating layers. Start from Bambu's measured mixes or from predicted mixes of your own filaments.
- **Shade.** Soft brush and gradient fills turn into printable shading made of mixes.
- **Project images** onto the model and turn them into your filament colors.
- **Export** a ready-to-print project for:
  - **Bambu Studio** (AMS printers like the H2C and H3C), with Bambu's mixed filaments
  - **Snapmaker Orca** 2.3.3 or newer (Snapmaker U1) with Full Spectrum mixed filaments. The file also opens in the [Full Spectrum fork](https://github.com/ratdoux/OrcaSlicer-FullSpectrum), for other toolchangers like the Flashforge Creator 5.
- **Swatch tiles:** printable, numbered tiles for all 290 Bambu PLA Palette (CMYKW) mixes, with frames. In the app: New mix → "Print these as swatch tiles".

## Your files stay with you

Everything runs on your device. Models and images are never uploaded, and the app doesn't track you. Settings (your palette, theme and printer) are saved in your browser only.

## Quick start

1. **Open a model:** an STL, or a Bambu Studio 3MF (its paint and filaments come with it). Or tap *Try a sample*.
2. **Choose your printer** at the bottom of the Filaments panel: *Bambu AMS* or *Toolchanger*.
3. **Set your filaments.** *+ Add filament* has Bambu PLA and Polymaker Panchroma colors, or any custom color. *+ New mix* makes a mixed color.
4. **Paint.** Pick a color in the Filaments panel, then use Brush, Fill, Image or Select. Pencil paints; fingers turn and zoom. The view cube in the corner snaps to front, side and top views.
5. **Export 3MF** and open the file in your slicer. Set your real filament presets there before printing.

Tips:
- Mixed colors look best on walls and slopes. On flat tops and undersides you mostly see the outermost layer.
- For toolchangers, thin layers (0.08–0.12 mm) and translucent filaments blend best.
- Mix colors are predictions. Print the swatch tiles to see the real thing.

## Built on

- [three.js](https://threejs.org) (MIT), [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) by Garrett Johnson (MIT), [JSZip](https://stuk.github.io/jszip/) (MIT). Copies are in `lib/` with their licenses.
- [Bambu Studio](https://github.com/bambulab/BambuStudio) by Bambu Lab (AGPL-3.0): measured mix colors, Bambu filament names and colors, the mixed-filament 3MF format.
- FilamentMixer color mixing by Justin Hayes (MIT), as included in Bambu Studio and Snapmaker Orca.
- Polymaker Panchroma colors as published by Polymaker.
- The sample octopus (`samples/octopus.zip`) was modeled by Sarah at Labcraft Studio.

Not affiliated with or endorsed by Bambu Lab, Snapmaker, Flashforge or Polymaker. Product names are their owners' trademarks.

Designed by Sarah at Labcraft Studio. Built with Claude, an AI model made by Anthropic.

## For developers

CthulHue is plain JavaScript with no framework and no package manager. `index.html` and `sw.js` in the repository root are generated: edit the files in `src/`, then run

```
python3 build.py
python3 -m http.server 8741
```

`src/sw.js` holds `__CACHE_VERSION__` and `__PRECACHE__`. `build.py` replaces them with a hash of the app files and the URL list, and writes `sw.js`. Home-screen PNGs are rendered from the logo in `src/app.html` by `scripts/make-icons.mjs` (needs `@resvg/resvg-js`); the PNGs are already in the tree, so a normal build does not need Node.

### How the code is organized

| File | What it does |
| --- | --- |
| `src/app.html` | Page shell: markup and CSS for every panel and sheet. Night mode overrides the CSS colour variables. Also the manifest link, Apple web-app tags and service-worker registration. |
| `src/sw.js` | Offline cache. `build.py` writes the site-root `sw.js` from this file. |
| `manifest.webmanifest` | Web app manifest: standalone display, name, theme, icons. |
| `src/js/core.js` | No-UI functions (`LabCore`): STL/3MF import, the `paint_color` codec, mesh topology and refinement, editing filament settings, shading patterns and 3MF export. Runs in Node too. |
| `src/js/app.js` | The interface: 3D view (three.js), tools, palette and mix editor, undo, image projection, Bambu and Snapmaker export. Starts with a map of its sections. |
| `src/js/mixer.js` | Mix colour prediction (`LabMix`): Bambu's measured mixes, then the FilamentMixer formula that Bambu Studio and Snapmaker Orca also use. |
| `src/js/sample.js` | Backup "Try a sample" octopus, built procedurally if `samples/octopus.zip` can't load. |
| `src/data/` | Data, not to be edited by hand: Bambu's measured mixes, filament catalogs, swatch tile numbers and the Bambu Studio and Snapmaker Orca project templates. Each file says where it came from. |
| `lib/` | three.js, three-mesh-bvh and JSZip, with their licenses. |

### Things that are easy to get wrong

- **Slicers only load mixes from their own projects.** Bambu Studio needs the 3MF's Application
  metadata to start with `BambuStudio-`, Snapmaker Orca with `Snapmaker_Orca-`. Anything else
  silently loads mixes as plain filaments.
- **Paint is one 1-based filament slot per triangle**, written as `paint_color` codes (slot 1 = `4`,
  2 = `8`, 3+ = `<n-3>C`). Bambu requires every real spool before every mix, so adding a filament
  renumbers the paint (`remapSlots` in app.js).
- **Mixes:** Bambu stores them in the filament arrays (`filament_is_mixed`, up to 3 filaments, 64
  mixes). Snapmaker Orca stores them in `mixed_filament_definitions`, numbered after the 4 heads.
- **Shading prints as patterns of mixes**: horizontal stripes on walls and dots on flat faces
  (`shadeThreshold` in core.js), because tiny specks printed bumpy.
- **The Outline and Parts tools** are still in the code but have no toolbar buttons since v1.

Contributions to the original project are welcome under the same license. Please [open an issue](https://github.com/LabcraftStudio/CthulHue/issues) there first for big changes.

## License

CthulHue is free software under the [GNU Affero General Public License v3.0](LICENSE). You may use, study, change and share it. If you share a changed version, including running it as a website, you must share its source code under the same license.

The app is a single page, `index.html`. The swatch tile files are in `swatches/`.
