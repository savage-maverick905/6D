# 6D Engine 1.0.0-alpha.27

Run: `python -m http.server`, then open http://localhost:8000. Test: `node test.js`.

## Architecture
source -> parser -> syntax tree -> scene builder (geometry, materials, transforms) -> WebGL renderer -> camera controls

Phase 1 is one dependency-free file so a script tag is enough. It splits into ES modules (parser, geometry, renderer, api) plus a bundled `dist/` later. Three.js is not used.

## 6DL 1.0 specification

**Syntax.** UTF-8. One root, `<scene>` or `<model>`. Values are quoted. `<!-- comments -->`. `<x/>` is allowed in files. Inline `<sixd-scene>` needs explicit closing tags, because the browser's HTML parser ignores `/>`.

**Space.** Right-handed, Y up, 1 unit = 1 m, degrees. Local transform: scale, then rotate X, Y, Z, then translate. Parents apply after children.

**Types.** number; positive number; integer (3 to 256); vec3 `"x y z"`; color `#RGB` or `#RRGGBB`; boolean; string.

**Common defaults.** position `0 0 0`, rotation `0 0 0`, scale `1 1 1`, material `plastic`, visible `true`, segments `32`.

| Element | Attributes (defaults) |
|---|---|
| box | size, or width height depth (1) |
| plane | width depth (1) |
| sphere, circle | radius (1) |
| cylinder, cone, pyramid | radius (1), height (2) |
| capsule | radius (1), straight height (2) |
| prism | radius (1), height (2), sides (6) |
| torus | radius (1), tube (0.25) |
| ring, tube | radius (1), inner (ring 0.5r, tube 0.7r), tube height (2) |
| gear | teeth (16), radius (1), thickness (0.5), hole-radius (0), tooth-depth |
| camera | position (5 4 7), target (id or vec3), fov (45), projection (perspective, orthographic) |
| light | type (ambient, directional, point), intensity (1), color, direction, position |
| material | id, color, metallic (0), roughness (0.5), opacity (1), emissive (0) |

**Scripting (6DL Script), specified and run since Phase 2.**
`let` and `const`; numbers, strings, booleans, arrays; `+ - * / %`, comparisons, `&& || !`; `if/else`, `for`, `while`; `function`; `on event(target) { }`.
`move` and `rotate` add to the current value; `setPosition`, `setRotation`, `setScale` replace it. Scripts run in our own interpreter, never `eval`, with a step limit.

**Errors.** E101 syntax, E102 element, E103 attribute, E104 value, E105 duplicate id, E106 material, E107 missing target, E108 light, E109 file, E110 limits, E120 WebGL.

## Phase 2
`<import src as>`, `<instance model id>`. Inner ids are `instance.id`; scripts use `m1.rotor`.

`<animation id target property="rotation.y" from to duration="2s" loop easing autoplay keys="0:0 0.5:90 1:0">`. Methods: play, pause, reset, reverse, setSpeed. An animation inside a model is per instance and is controlled from scripts only if it has a scene-level id.

Events: initialize, update(dt), click, doubleClick, hover, pointerDown, pointerUp, animationEnd, and custom ones via `emit("name")`. `sin`, `cos`, `tan` take degrees.

Host API: play, pause, reset, on, emit, setView, resetCamera, fullscreen, destroy.

## Not yet implemented
drag and collision events, material/.6da/.6dc/.6dp files, export and saving, model parameters and model scripts; Studio (3); Academy (4); physics and engineering features (5); spot lights, shadows, grid, axes, focus, two-finger pan, quality presets.

## Phase 3: 6D Studio
Open `studio/index.html`. It has an editor with line numbers and error line, live preview, hierarchy, inspector, add, duplicate, delete, undo, redo, console, import, export, project backup and IndexedDB saving. Keep project files in one flat list; import paths are relative to them.

Not yet in Studio: syntax highlighting, autocomplete, asset library, material editor, animation timeline, documentation panel, renaming or removing files.

## Phase 4: 6D Academy
Open `academy/index.html`. Lessons 1 to 56 (Modules 1 to 8) are written, with progress tracking and an element reference. Lessons 57 to 70, the separate keyword, API, error and glossary references are not written yet.

## Phase 5 (first part)
`<part id label description explode="x y z">` groups a component. `<parameter id label min max value step unit>` plus `on change(id, value)`. Host: scene.parameters, setParameter, explode(0..1), on("partSelected"). See examples/lesson.html.

Not yet: physics, cross-sections, measurement, guided steps, extrude, lathe, custom meshes, booleans.

## Physics (optional: 6d-physics.js)
`<physics gravity ground>`, `<body target mass velocity bounce friction fixed collider>`, `<spring a b stiffness damping length>`. Scripts: applyForce (one frame), setVelocity, `on collision(id)`. Limits: top-level shapes only, `spin` (deg/s) and `torque` (N·m) rotate a body; `hinge="x y z"` with `axis="x|y|z"` pins it to a world point. Script `applyTorque(x,y,z)` lasts one frame. Host `measure(id, otherId)` gives size, center and distance in metres; `setSection("x"|"y"|"z", offset)` hides what lies beyond the offset (cut is open, not capped; picking and shadows ignore it), `setSection()` clears it. `<step label description target>` and `<question text options="a|b" answer>` drive `viewer.steps`, `showStep(i)`, `questions` and `answer(i, choice)`; see examples/guided.html. `<joint a b>` welds two non-rotating bodies at their starting offset (long chains are approximate). `<body hinge="x y z" mount="id">` carries a hinge along with a non-rotating body (the mount feels no reaction). Colliders do not rotate, hinged bodies ignore collisions and ground, free spin uses one averaged inertia, no body-to-body joints, sphere or axis-aligned box colliders, not scientifically validated.

## Procedural shapes
`<extrude points="x z, ..." height>` (simple outline, no holes), `<lathe points="radius y, ...">`, `<mesh vertices="x y z, ..." faces="0 1 2, ...">`, `<repeat count offset rotate>` (ids inside become id.0, id.1, ...). Not yet: holes in extrusions, parametric surfaces, booleans. See examples/parts.html.

## Loft
`<loft sections="x width bottom top roundness, ..." steps segments>` skins a smooth surface along X through cross-sections. Roundness is optional: 2 is an ellipse, higher is boxier (default 2.5, maximum 20). `<loft points="x y z, ..." ring="N">` lofts your own rings of N points each, in matching order. `steps` (1 to 32, default 6) sets smoothness between rings; `steps="1"` joins them straight. Ends are capped flat, and caps assume the end ring is convex. See examples/car.html.

## Holes and parametric surfaces
`<extrude points="..." holes="x z, x z, x z; x z, ...">` cuts holes, separated by `;`. Holes must be inside the outline and must not touch.

`<surface x="..." y="..." z="..." u="from to" v="from to" usteps vsteps>` draws a surface from formulas in `u` and `v` (defaults: x `u`, y `0`, z `v`, ranges -1 to 1, 32 steps). Operators `+ - * /`; functions sin cos tan (degrees) sqrt abs min max pow exp floor; constant pi. Surfaces have no thickness. See examples/surfaces.html.

## Booleans
`<union>`, `<subtract>` and `<intersect>` combine the solids inside them into one shape; `<subtract>` removes every later child from the first. The result takes the element's material or colour, else the first child's. Ids inside are used up, so animate or script the boolean itself. Operands must be closed (no plane, circle, ring or surface; lathe profiles must be closed; mesh faces consistently wound). See examples/car.html.

## Spot lights and shadows
`<light type="spot" position="0 5 0" direction="0 -1 0" angle="30" softness="0.2">`: `angle` is the half-angle of the cone (up to 80), `softness` 0 to 1 fades its edge. Up to 2 spot lights. Add `shadow` to one directional or spot light to cast shadows; only the first one marked is used. Transparent and wireframe shapes cast none. See examples/shadows.html.

## View tools and dragging
On `<scene>`: `grid`, `axes`, `selectable` (click selects, double-click or F focuses), `quality="low|medium|high"` (low turns shadows off). `draggable="true"` lets a shape or group be dragged in the view plane; scripts get `on dragStart(id)`, `on drag(id)`, `on dragEnd(id)`. Animations take `delay="1s"` (applies once, before the first run). Two fingers pan and zoom. Host: select, onSelect, focus, setGrid, setAxes, setQuality. See examples/tools.html.

## Scripts in models
A `<script>` inside a `<model>` runs once per instance. It uses the model's own ids, and `self` is the instance. From the scene, `car1.spin.play()` controls the animation `spin` of instance `car1`.

## Model parameters, file types and export
Inside a `<model>`, attributes may use `{expressions}` of its `<parameter>` values, such as `size="{w} 1 {w/2}"`. Set them per instance with `params="w 3, h 2"`. `<instance>` attributes themselves cannot use `{}`.

| File | Contents |
|---|---|
| `.6dmat` | `<materials>` of `<material>`, merged on import |
| `.6da` | `<animations>` of `<animation>`, merged on import; targets are ids in the importing file |
| `.6dc` | a component: a `<model>`, used with `<instance>` |
| `.6dp` | a project: JSON made by `SixD.packProject(files, main)` |

`.6dmat` and `.6da` imports need no `as`. After `const view = await SixD.load(...)`, use `view.export('obj' | '6d' | '6dp')` for text or `view.save('car.obj')` to download. `6d` is the original main source.

## Website and keys (Vercel)
Set ADMIN_PASSWORD and SIGNING_SECRET (24+ characters each) and redeploy. Revoke with REVOKED_KEYS=id,id.
