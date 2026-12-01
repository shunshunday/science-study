# M4 first-person model and animation pack

The game looks for the model at either of these paths (raw GLB is tried first):

- `shooting/assets/m4/M4.glb`
- `shooting/assets/m4/M4.glb.gz` (recommended web-optimized package; gzip is decompressed in the browser)

The compact `M4.glb.gz` package is derived from the supplied model. It retains the same 86-node hierarchy, 11 meshes, 1 skinned rig, and all five named clips, with reduced texture/animation data for faster delivery.

The GLB contains the complete first-person M4, both operator arms/hands, glove meshes, and these five animation clips. Keep their names unchanged:

- `Draw` — equip the rifle when deploying or switching back to it
- `Fire` — firing/recoil motion
- `Reload` — reload while the magazine still has rounds
- `Reload_Empty` — empty-magazine reload
- `Holster` — stow the rifle before switching away

The game scales the clips to FPS timings while preserving the original keyframe motion. The animation set was inspected in the supplied GLB; the five exact clip names above are present.

## Asset credit

“M4 - FPS Weapon Animations Pack (v.1)” by BarcodeGames  
Source: https://sketchfab.com/3d-models/m4-fps-weapon-animations-pack-v1-662fc74dda2646cfb48fc610705768ef  
License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)

The web-optimized model variant may use resized/re-encoded texture images and reduced animation keyframe samples, while keeping the same five named clips and skeletal rig.
