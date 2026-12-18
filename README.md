# POCKET / 01

An independent 3D portable music player concept. This project is separate from
`record-music`: it has its own source tree and dependencies and does not use that
application's database, storage, environment variables, or deployment settings.

## Phase 01: 3D form study

- Original multi-part player enclosure with front, edge, and back details.
- Drag or swipe to rotate; scroll or pinch to zoom.
- Use the Front, Side, and Back presets or Reset view to return to the initial angle.
- The display artwork and physical controls are visual concept details at this
  stage. Functional playback and controls are planned for Phase 02.

## Development

```sh
npm install
npm run dev
```

Quality checks:

```sh
npm run build
npm run lint
```

The 3D scene uses React Three Fiber, Three.js, and Drei. No backend or external
product assets are required for this phase.
