---
# Generated from Iconic's Documentation/README.md by scripts/sync-docs.mjs. Edit the original, not this copy.
title: "Iconic"
---

Turn any 3D model into a clean, consistent UI icon without leaving the Unity Editor. Drop in a prefab, model or
scene object, orbit it, light it, put it on a background and save. The PNG is imported straight into your project
as a ready-to-use Sprite.

- **Consistent framing.** Every object fills the same share of the icon, whatever its size, and the lights follow
  the camera. Presets keep a whole category of icons matching.
- **Studio lighting.** Key, fill and rim lights, with a drag pad to place the key light.
- **Backgrounds and frames.** Transparent, or a Square, Rounded Square, Squircle, Circle or Hexagon background
  with a solid color or gradient, a border and a drop shadow.
- **Clean edges.** Smoothing renders the object at up to 4x the icon size and scales it down.
- **Works with your data.** A small C# adapter lets you drop your own item assets in and assigns the saved sprite
  back to them.

Requires **Unity 6000.3** or newer with the **Universal Render Pipeline**. No third-party dependencies.

Open it from **Tools > Iconic > Sprite Generator**.

## Setup

None. After importing, Iconic sets itself up:

- A presets asset with starter presets is created at `Assets/IconicData/IconicPresets.asset`. You can move it
  anywhere in the project; Iconic finds it by type.
- Icons are saved to `Assets/Icons` by default. The folder is created the first time you save.

Iconic is editor-only (its own `Iconic.Editor` assembly) and adds nothing to your builds.

## Making an icon

1. Open **Tools > Iconic > Sprite Generator**.
2. Drag a prefab, a model file (FBX, OBJ, …) or a scene object into the **Object** field.
3. Drag in the preview to orbit the object, or use the sliders under **Framing**.
4. Adjust the lights and the background (see [Settings](/products/iconic/settings/)), or pick a **Preset**.
5. Choose a size, folder and file name under **Output**, then press **Capture and Save Icon**.

The PNG is imported as a **Sprite** (alpha is transparency, no mipmaps), ready for UI Images.

Every PNG carries standard text metadata: `Software: Iconic by Kirranator` and `Title: <object name>`. You can read
these in most image viewers, Finder's Get Info, or `exiftool`.

Drag the bar under the preview to make the preview bigger or smaller. Each settings section folds open and closed,
and the window remembers which sections were open.

## Contact and support

Questions, bug reports or feature requests: **contact@kirranator.com**

More tools and updates: [kirranator.com](https://kirranator.com)
