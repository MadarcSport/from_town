# FROM · Town Atlas

An unofficial, stylized 3D reconstruction of the town in FROM. The main street follows [this fan account of the order of buildings](https://www.reddit.com/r/FromTVShow/comments/1gczmsk/). The hill, clinic, spacing, dimensions and architecture are interpretive. The scene mixes the intact Matthews house with the later bus. It covers the town and its immediate surroundings.

## Open immediately

Download the repository, extract it, and open **index.html** in a browser with WebGL enabled. The offline viewer needs no server, accounts or external assets.

## Next.js

Use Node 22 or newer. Run `npm install` and `npm run dev`, then open http://localhost:3000. Use `npm run build` for a production build.

The React Three Fiber view in app/page.tsx and the offline WebGL viewer use the same procedural geometry (town.js), shaders, camera and label controls (map.js). Geometry is batched and the renderer draws on demand.

- Drag to orbit. Right-drag or Shift-drag to pan. Scroll to zoom.
- On touch screens use a single finger to orbit or two fingers to pan and pinch.
- Pick a label or use Locations to focus on a landmark. Home or Escape restores the overview.
- Toggle Labels for an unobstructed view. Night changes the palette and lights selected windows.

## Model export

Run `node export.cjs` from the repository root, even before npm install. This generates **from-town.glb** with separate nodes for terrain, buildings, vegetation and props. The exporter overwrites the generated file on subsequent runs. Keep edits in a separate file.

The model uses vertex colors (COLOR_0), double-sided surfaces and approximate metre units. Use a vertex-color-aware material if your DCC imports it grey. Camera controls, fog, night lighting and HTML labels are viewer effects. No interiors or remote forest landmarks are included.
