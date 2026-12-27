# 6DL element reference

Elements and their attributes. 6DL is parsed, never evaluated as JavaScript.

## <animation>

id, target, property, from, to, keys, duration, loop, easing, autoplay, delay

## <animations>

No attributes.

## <body>

mount, spin, torque, hinge, axis, target, mass, velocity, bounce, friction, fixed, collider

## <box>

id, position, rotation, scale, visible, label, description, explode, draggable, color, material, opacity, wireframe, segments, width, height, depth, size

## <camera>

position, target, fov, projection

## <capsule>

id, position, rotation, scale, visible, label, description, explode, draggable, color, material, opacity, wireframe, segments, radius, height

## <circle>

id, position, rotation, scale, visible, label, description, explode, draggable, color, material, opacity, wireframe, segments, radius

## <cone>

id, position, rotation, scale, visible, label, description, explode, draggable, color, material, opacity, wireframe, segments, radius, height

## <cylinder>

id, position, rotation, scale, visible, label, description, explode, draggable, color, material, opacity, wireframe, segments, radius, height

## <extrude>

id, position, rotation, scale, visible, label, description, explode, draggable, color, material, opacity, wireframe, segments, points, holes, height

## <gear>

id, position, rotation, scale, visible, label, description, explode, draggable, color, material, opacity, wireframe, segments, teeth, radius, thickness, hole-radius, tooth-depth

## <group>

id, position, rotation, scale, visible, label, description, explode, draggable

## <import>

src, as

## <instance>

id, position, rotation, scale, visible, label, description, explode, draggable, model, params

## <intersect>

id, position, rotation, scale, visible, label, description, explode, draggable, color, material, opacity, wireframe

## <joint>

a, b

## <lathe>

id, position, rotation, scale, visible, label, description, explode, draggable, color, material, opacity, wireframe, segments, points

## <light>

type, intensity, color, position, direction, angle, softness, shadow

## <loft>

id, position, rotation, scale, visible, label, description, explode, draggable, color, material, opacity, wireframe, segments, sections, points, ring, steps

## <material>

id, color, metallic, roughness, opacity, emissive

## <materials>

No attributes.

## <mesh>

id, position, rotation, scale, visible, label, description, explode, draggable, color, material, opacity, wireframe, segments, vertices, faces

## <model>

name, version

## <parameter>

id, label, type, min, max, value, step, unit

## <part>

id, position, rotation, scale, visible, label, description, explode, draggable

## <physics>

gravity, ground

## <plane>

id, position, rotation, scale, visible, label, description, explode, draggable, color, material, opacity, wireframe, segments, width, depth

## <prism>

id, position, rotation, scale, visible, label, description, explode, draggable, color, material, opacity, wireframe, segments, radius, height, sides

## <pyramid>

id, position, rotation, scale, visible, label, description, explode, draggable, color, material, opacity, wireframe, segments, radius, height

## <question>

id, text, options, answer

## <repeat>

count, offset, rotate

## <ring>

id, position, rotation, scale, visible, label, description, explode, draggable, color, material, opacity, wireframe, segments, radius, inner

## <scene>

name, version, background, id, class, style, grid, axes, selectable, quality

## <script>

No attributes.

## <sphere>

id, position, rotation, scale, visible, label, description, explode, draggable, color, material, opacity, wireframe, segments, radius

## <spring>

a, b, stiffness, damping, length

## <step>

id, label, description, target

## <subtract>

id, position, rotation, scale, visible, label, description, explode, draggable, color, material, opacity, wireframe

## <surface>

id, position, rotation, scale, visible, label, description, explode, draggable, color, material, opacity, wireframe, segments, x, y, z, u, v, usteps, vsteps

## <torus>

id, position, rotation, scale, visible, label, description, explode, draggable, color, material, opacity, wireframe, segments, radius, tube

## <tube>

id, position, rotation, scale, visible, label, description, explode, draggable, color, material, opacity, wireframe, segments, radius, inner, height

## <union>

id, position, rotation, scale, visible, label, description, explode, draggable, color, material, opacity, wireframe

## Textures (alpha.30)
`<material id="wall" color="#c4553a" texture="brick" scale="1"/>`

Built in: brick, wood, checker, metal, stone. Any other value is loaded as an image path (relative to the page), URL or data URL. The image is tinted by `color` and projected from three sides, so no UVs are needed. `scale` is the size of one tile in metres. Images are resized to 512 × 512.
