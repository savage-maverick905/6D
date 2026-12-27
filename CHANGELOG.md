# Changelog

## 1.0.0-alpha.30
- Materials take `texture` (brick, wood, checker, metal, stone, or an image path or URL) and `scale` (metres per tile).
- Faster drawing: one world matrix per node per frame, shared buffers for identical shapes, off-screen shapes skipped, lower resolution when frames are slow (only if the scene sets no quality).
- Studio: new log panel with filters, copy and jump to line; parameter sliders; refreshed look.
## 1.0.0-alpha.7
Core renderer, 6DL parser and scripting, imports and instances, animation, Studio, Academy lessons 1-13, parts and parameters, optional physics, procedural shapes.

## 1.0.0-alpha.8
Academy lessons 14-29; script errors now show in the Academy.

## 1.0.0-alpha.9
Academy lessons 30-42 (animation and reusable models).

## 1.0.0-alpha.10
Academy lessons 43-56 with sliders and part descriptions; fixed forces being lost on high refresh rate screens.

## 1.0.0-alpha.11
Landing page and API keys in the main project; the old demo is now demo.html.

## 1.0.0-alpha.12
`<loft>` for smooth curved surfaces, with a rounded car example.

## 1.0.0-alpha.13
Holes in extrusions and parametric surfaces.

## 1.0.0-alpha.14
Union, subtract and intersect; wheel arches on the car; extrusion faces now wound outward. Phase 1 complete.

## 1.0.0-alpha.15
Spot lights and shadows.

## 1.0.0-alpha.16
Grid, axes, selection, focus, two-finger pan, quality presets, dragging and animation delay. Phase 2 complete.

## 1.0.0-alpha.17
Scripts in models, script control of instance animations, fix for imports when the source path starts with "../".

## 1.0.0-alpha.18
Model parameters, .6dmat/.6da/.6dc/.6dp files, export and save. Fixed materials defined inside models. Phase 3 complete.

## 1.0.0-alpha.19
Phase 4, part 1: body spin, constant torque and world hinges.

## 1.0.0-alpha.20
`applyTorque` in scripts, host `measure` and `setSection` (cross-section view).

## 1.0.0-alpha.21
Guided `<step>` and quiz `<question>` elements, with an example page including section and measurement controls.

## 1.0.0-alpha.22
Fixed `<joint>` between non-rotating bodies; coupe example.

## 1.0.0-alpha.23
Hinges can `mount` on a moving body; Studio cross-section and Measure controls.

## 1.0.0-alpha.24
Studio camera views, focus, grid, explode, Delete and Ctrl+D shortcuts.

## 1.0.0-alpha.25
Supercar example and Academy glossary.

## 1.0.0-alpha.26
Lessons 57-70, element reference, ES module entry, offline cache, device checklist.

## 1.0.0-alpha.27
Restyled pages, installable app, Studio Run and Live, keyless limited keys, default admin password, showcase scene.

## 1.0.0-alpha.28
Design tokens, phone-first Studio with panel tabs, desktop IDE grid, 6DL highlighting, new hero text.

## 1.0.0-alpha.29
Studio IDE layout: menus, viewport tool shelves with SVG icons, outliner, grouped properties, editor tab, status bar.
