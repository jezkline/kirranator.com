---
# Generated from Iconic's Documentation/README.md by scripts/sync-docs.mjs. Edit the original, not this copy.
title: "Settings"
---

## Preset
Saves everything below except Output (angle, framing, lights, background, border, shadow) under a name.
**Save As** creates or overwrites a preset, **Update** saves the current settings into the selected preset, and
**Delete** removes it. Presets live in an asset inside your project, so the whole team shares them in version control.

Starter presets: *Default* (transparent), *Badge - Circle*, *Tile - Squircle*, *Slot - Rounded Square*.

## Framing
- **Yaw / Pitch / Roll**: the camera angle around the object.
- **Fill**: the share of the icon the object fills. The object is measured from its renderers' bounds as seen
  from the current angle, so every object fills the same share whatever its size. Values above 1 crop it.

The camera is orthographic, so there is no perspective distortion.

## Key Light
The main light. Intensity, color, shadows (None / Hard / Soft) and direction. Set the direction with the sliders or
drag the dot on the pad to where the light should come from. Lights are placed relative to the camera, so an
icon lit "from the upper right" stays lit that way at any angle.

## Fill Light
Sits opposite the key light and lifts the shadows. Intensity and color.

## Rim Light
Lights the object from behind and gives it a colored edge that separates it from the background. Intensity, color
and direction.

## Background
- **Shape**: None (transparent), Square, Rounded Square, Squircle, Circle or Hexagon.
- **Size**: the share of the icon the shape covers.
- **Corner Radius** (Rounded Square only).
- **Color**, or turn on **Gradient** to blend from a top color to a bottom color.
- **Cut Object To Shape**: anything outside the shape becomes transparent. Turn it off to let the object poke out
  past the edge.

## Border
An outline on the inside edge of the background shape. Width and color. Width 0 means no border.

## Drop Shadow
A soft shadow of the object's silhouette, drawn onto the background. Opacity (0 = off), color, offset and softness.

## Output
Size (128, 256, 512 or 1024 px square), **Smoothing**, folder, file name, and **Assign to …** when the dropped
object supports it (see *Extending*).

**Smoothing** anti-aliases the object's edges. The object is rendered at 2x or 4x the icon size with MSAA, then
scaled down, so small icons don't come out jagged. 4x is the default. The background shape and border are always
smooth.
