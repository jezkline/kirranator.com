---
# Generated from Iconic's Documentation/README.md by scripts/sync-docs.mjs. Edit the original, not this copy.
title: "Notes and troubleshooting"
---

- **Scripts on the object don't run.** The object is copied into a private preview scene with its scripts disabled.
- **Changing scenes** breaks a reference to a scene object. Drag the object in again.
- **"Shader 'Hidden/Iconic/Composite' is missing"**: backgrounds and shadows need the shader in
  `Iconic/Editor/IconicComposite.shader`. Re-import the package.
- **Your settings are per project.** The last-used settings, output folder and preview size are remembered per
  project on your machine. Presets are shared through the presets asset.
