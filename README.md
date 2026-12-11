# Urban Quarter — prototype 0.1

An original free-roaming urban district, based on the movement rules and flat-road vehicle physics from the supplied Hit & Run browser project. This is a separate Vite/Three.js project, not a complete fork or replacement of the original campaign. The original GitHub repository is unchanged.

## Publish to GitHub Pages (no local Node.js needed)

1. Confirm rights to publicly distribute all included third-party models and textures (see asset notes below).
2. Create a new repository named `Urban-Quarter` on GitHub. On a free account it must be public for Pages. Use `main` as its default branch.
3. Use GitHub Desktop to clone the repository, copy the contents of this extracted package into the clone (including `.github`, `.gitignore` and `vite.config.js`), commit, and push. The Honda GLB exceeds the browser upload limit of 25 MiB but is below the normal Git 100 MiB limit, so use GitHub Desktop rather than the website uploader. On macOS press Command+Shift+Period in Finder to reveal hidden files.
4. In the repository on GitHub, select Settings → Pages → Source → GitHub Actions.
5. Open Actions → Deploy Urban Quarter → Run workflow (main). The included workflow installs dependencies, builds with Vite and publishes the dist folder. Once successful, Settings → Pages shows the live link. For `lunarcit0/Urban-Quarter` the expected URL is https://lunarcit0.github.io/Urban-Quarter/ .

The relative Vite base supports project Pages paths. The workflow is configured but has not been executed here. Optional Blender models still require local conversion and upload. No repository has been created or published from this environment.

## Run on macOS

Requires Node.js 22+ and an internet connection for the first npm install. In Terminal, `cd` into this extracted folder, then run:

```sh
npm install
npm run dev
```

Open the local URL shown by Vite (normally http://localhost:5173). Click **Explore the district**. For a production build use `npm run build` and `npm run preview`. Run `npm test` to exercise movement and flat-road vehicle behavior. The initial prototype does not need Blender to start; the built-in placeholder character, props, and original Honda GLB are used.

## Controls

| Key | Action |
|---|---|
| W/A/S/D or arrow keys | Walk / steer and drive |
| Shift | Run on foot |
| Space | Jump / double jump near apex; handbrake in vehicle |
| E | Enter/exit car, enter/leave apartment, use phone, operate garage shutter |
| Mouse drag | Orbit camera |
| C | Change camera distance |
| N | Toggle day/night lighting |
| R | Reset player and car |

The Honda is parked just ahead of the spawn point. The payphone is at the eastern sidewalk near the spawn; its message gives a garden exploration objective. Doors are available along the apartment blocks. A single demonstration apartment is reused for accessible buildings.

## Import your uploaded Blender assets

The original model archives remain on your computer and are not duplicated in this ZIP. Install a Blender version compatible with your `.blend` files. Run the importer in the project folder, giving the directory where the original downloads are stored (it searches recursively):

```sh
python3 tools/convert_assets.py ~/Downloads
```

For a different Blender location:

```sh
python3 tools/convert_assets.py ~/Downloads --blender /Applications/Blender.app/Contents/MacOS/Blender
```

The tool extracts each asset into a temporary directory, repairs missing facade texture references where possible, caps texture sizes, simplifies selected very dense scanned meshes, and exports GLB files to `public/assets`. It does not modify the source archives. `--force` regenerates existing outputs. Reload the browser after conversion. The loader automatically replaces the built-in character, trees, lamp, payphone, table and adds other optional models. If an import fails, the project retains its fallback where present. Review Blender warnings and visual results; the converter has not been run here, and unusual Blender node graphs or rigs may need manual preparation. Phil's original animations are used only if they export with recognizable idle/walk/run/jump names; no new character rig or animation has been created.

### Assets actually included

- Honda N600 GLB from the uploaded archive: 488 meshes, 183 embedded images, four separately named wheel sets. The original GLB is preserved.
- Uploaded plaster diffuse, normal and roughness maps; a cropped, matched trim-map set for the procedural building geometry; additional facade atlases retained for the optional Blender kit.
- Wet asphalt albedo, normal and roughness maps; damaged road, embedded concrete and rocky terrain diffuse maps.
- Uploaded Lane Hut HDRI reduced to 1024 × 512, used for environment lighting/reflections.
- Textures downsampled to at most 1024px for this initial prototype.

### Optional assets converted locally

`facade.glb`, `phil.glb`, `tree.glb`, `dandelion.glb`, `boulder.glb`, `rocks.glb`, `shutter_window.glb`, `shutter_door.glb`, `table.glb`, `covered_car.glb`, `lamp.glb`, `camera.glb`, `hydrant.glb`, `payphone.glb`. The imported facade kit is displayed as a sample in the garden, not automatically assembled into the main buildings. The main architecture is generated from new geometry and the supplied plaster/trim textures. The cast-iron grate archive is not yet integrated (nested model archive); the Cube Diorama ZIP contains a manifest only. Uploaded material archives are represented by their extracted surface maps, not by converted Blender material scenes.

## Implementation and verification status

The district is approximately 160 × 160 meters, with 12 procedural apartment blocks/buildings, a street grid, public garden, a reusable interior, minimap, basic obstacle collisions and a simple exploration objective. The building geometry is instanced by material for fewer draw calls. Walking and double-jump rules derive from the repository's `src/player-movement.ts`. The new flat-road vehicle controller adapts `src/vehicle-physics.ts` force and steering rules, without the original suspension, BVH terrain, native mission logic or full vehicle collision system. The original campaign, NPC AI, traffic, police systems and copyrighted Simpsons assets are not included. No multiplayer or save system yet.

All JavaScript files passed `node --check`. The Blender conversion scripts passed Python syntax compilation. The Honda GLB header and embedded resource declarations were inspected. **The full game has not been launched or browser-tested in the creation environment**: DNS/network access blocked GitHub cloning and npm installation, and Blender is not installed there. The included runtime tests have not been executed with Three.js. Camera, vehicle handling, converted models and performance require local playtesting. The original assets' licenses and attribution requirements should be confirmed before publishing publicly, especially the Honda and wet asphalt downloaded from third-party archives.

Upstream source: https://github.com/lunarcit0/Hit-Run-for-DS-emulator- ; upstream project described at https://github.com/Vheissu/hit-and-run-web . Original MIT notice in `LICENSE-upstream`. Uploaded asset files retain their respective licenses; no new rights to third-party assets are granted.
