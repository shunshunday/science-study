# Character Art & Animation System

This document describes the character-only implementation for FIGHTING. The roster contains 77 fighter definitions; every roster ID has an explicit visual profile, body-proportion rig, idle personality, and signature effect family. The 72×92 pixel sprite renderer is shared by battle, portraits, selection, and the animation lab.

## Character pipeline

1. `src/catalog/fighters.js` is the source of fighter IDs, names, archetypes, stats, four-way move labels, and four base palette slots.
2. `src/render/fighter-visuals.js` maps all 77 IDs to visual profiles, including species, head, hair, gear, headgear, weapon/prop, tail/wings, individual marks, body rig and motion tuning. 21 fighters have custom alternate-look data; the others currently use character-specific palette variations rather than fully hand-built alternate costumes.
3. `src/render/fighter-animation.js` maps live simulation state to named animation clips and frame timing.
4. `src/render/fighter-sprite.js` composes original pixel-art details into a 72×92 offscreen buffer. The renderer uses 30 shared articulated state tracks plus custom state tracks for 14 signature fighters (idle, jab, smash and selected specials). Other fighters use archetype pose tracks with per-fighter idle and attack offsets. Body lean, squash/stretch, arms, legs, weapon swing and wing spread are animated; held weapons follow the front wrist.
5. `src/render/renderer.js` uses the same sprite renderer for battle and portraits. Stage scenery is procedurally categorized into nature, castle, city, space, water, forge, dream and sky families; platform materials and the in-match stage/timer/damage HUD follow the same presentation.
6. `animation-lab.html` previews all fighters, palette variants, and animation states in one page.

## Animation clips

| State | Use |
|---|---|
| Idle | Breathing and character-specific idle motion |
| Walk / Run / Dash | Three speed bands with leg swing and directional afterimages |
| Jump / Double jump / Fall | Take-off, second launch, and falling poses |
| Land / Respawn | Landing recovery and invulnerable re-entry pose |
| Jab / Strong / Strong up / Strong down | Ground weak and directional strong attacks |
| Air / Air up / Air down | Neutral and directional aerial attacks |
| Smash / Smash up / Smash down | Heavy finishers and direction-specific wind-up |
| Special neutral / side / up / down | Four character-specific special directions |
| Guard / Dodge | Shield stance and evasive roll |
| Hurt / Launch | Hit reaction and high-speed knockback pose |
| Ledge | Hanging from the stage edge |
| Victory / KO | Winner pose and stock-loss animation |

One-shot clips clamp to the final frame rather than looping to their first frame. Idle, movement, guard, and ledge states loop. Attack clips are driven by attack age; special clips by the simulation special timer; landing, hit, respawn, and KO clips use local timers. Clip rates were adjusted against the current move timer values so the animation reaches its end at approximately the same time as the move.

## Signature effects

Visual profiles select an effect family, with character-specific overrides. Attack pose offsets are specialized by archetype and dozens of fighters have individual idle/attack tuning. Fourteen fighters have hand-authored keyframe tracks for core attacks and idle stance. Signature pixel-art details were expanded for additional fighters including Ness, Lucas, Jigglypuff, Ice Climbers, Wario, Snake, Olimar, Lucario, Mega Man, Pac-Man, Duck Hunt, Chun-Li, Banjo-Kazooie, Goku, Ridley, Rayman, Geno and others. The renderer includes periodic blinks for selected face groups. Current effect families include fire, quake, slash, plasma, nature, star, electric, wind, psychic, music, heart, ice, light, dark, ink, impact, tech, speed, aura, retro, ki, chaos, explosion, goo, glitch, objection, arcane, grid, metal, and blue magic.

## Adding a fighter

- Add the fighter to `src/catalog/fighters.js` with a stable unique ID.
- Add a matching key to the design map in `src/render/fighter-visuals.js`. Set a distinctive species, head, gear, mark, prop, tail/wings, and optional size. Do not rely on color alone.
- Add an fxOverrides entry when the character's signature effect should differ from its archetype.
- Check all four variants in character select and open `animation-lab.html` to inspect movement, all attacks, specials, guard, damage, KO, and victory. `variantLabel()` supplies individual costume names for characters with custom alternates.
- Add a new drawing rule in `fighter-sprite.js` only when the profile uses a new silhouette or equipment type.

## Local preview

From the repository root, serve the files over HTTP:

~~~sh
python -m http.server 8000
~~~

Open `http://localhost:8000/fighting/animation-lab.html`. ES modules require an HTTP server; do not open the HTML as `file://`.

The artwork is procedural original Canvas work and is not a sprite rip or extracted sprite sheet from Crusade or another game.

## Current renderer checks

- 77 fighter IDs with 77 visual profiles.
- 77 rig profiles and 77 idle/animation personality profiles.
- 30 animation clips and 30 shared articulated pose tracks, plus fighter-specific pose keyframes for 14 signature fighters.
- 21 fighters currently have custom alternate costume data beyond tint-only changes.
- A code-level render harness exercised all 77 × 4 variants × 30 states (9,240 character render passes) with zero thrown rendering errors.
- A second harness drew all 78 stage definitions with zero thrown rendering errors.
- These mock-Canvas checks validate code paths only. They do not inspect rendered pixels or prove the visuals match Crusade.
- A real Chrome/browser screenshot pass and frame-by-frame aesthetic review are still required before merging this branch into `main`.
