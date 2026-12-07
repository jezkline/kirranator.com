---
# Generated from Iconic's Documentation/README.md by scripts/sync-docs.mjs. Edit the original, not this copy.
title: "Your own asset types"
---

If your project keeps items in ScriptableObjects (for example an `ItemDefinition` with a model and an icon field),
write a small adapter so you can drop the item itself into the generator. Then the saved sprite can be assigned back
to it automatically.

Create a class that derives from `Iconic.IconicSourceAdapter` in any **editor** script. It is found
automatically; there is nothing to register.

```csharp
using Iconic;
using UnityEngine;

public class ItemDefinitionIconAdapter : IconicSourceAdapter
{
    public override bool CanHandle(Object source) => source is ItemDefinition;
    public override GameObject GetModel(Object source) => ((ItemDefinition)source).model;

    // Optional: lets the window write the saved sprite back to the item ("Assign to ..." toggle).
    public override bool CanAssignIcon(Object source) => true;
    public override void AssignIcon(Object source, Sprite icon) => ((ItemDefinition)source).icon = icon;

    // Optional: suggested name when saving a preset with this object loaded.
    public override string SuggestPresetName(Object source) => "Items";
}
```

Undo and saving the asset are handled for you. If several adapters handle the same object, the one with the highest
`Priority` wins.

If the assembly that holds your adapter uses an assembly definition, add a reference to `Iconic.Editor`.
