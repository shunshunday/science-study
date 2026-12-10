# Character Art & Animation System

This document describes the character-only implementation for FIGHTING. The roster contains 77 fighter definitions; every roster ID has an explicit visual profile, body-proportion rig, idle personality, and signature effect family. The 72×92 pixel sprite renderer is shared by battle, portraits, selection, and the animation lab. Every one of the 77 roster entries now has a character-specific signature drawing layer and a character-specific pose profile; these sit on top of the shared animation-state system.

## Character pipeline

1. `src/catalog/fighters.js` is the source of fighter IDs, names, archetypes, stats, four-way move labels, and four base palette slots.
2. `src/render/fighter-visuals.js` maps all 77 IDs to visual profiles, including species, head, hair, gear, headgear, weapon/prop, tail/wings, individual marks, body rig and motion tuning. All 77 fighters now have three alternate-look records (231 total). The original 21 hand-authored costume sets remain; the other 56 use generated, character-profile-aware palette, gear, mark and effect combinations. These generated looks are not equivalent to 56 fully hand-drawn costume sheets.
3. `src/render/fighter-animation.js` maps live simulation state to named animation clips and frame timing.
4. `src/render/fighter-sprite.js` composes original pixel-art details into a 72×92 offscreen buffer. The renderer uses 30 shared articulated state tracks plus character-specific custom keyframe sets for all 77 fighters (idle, jab, smash and four special directions). 28 use hand-authored keyframe arrays; 49 use individually tuned parameters to build their own tracks. Every fighter has an individualized rig and motion parameter set. The sprite pass now combines torso/armor/clothing identity layers and signature head/accessory details so all 77 fighters have at least one explicit character-specific drawing layer. Body lean, squash/stretch, arms, legs, weapon swing and wing spread are animated; held weapons follow the front wrist.
5. `src/render/renderer.js` uses the same sprite renderer for battle and portraits. Stage scenery is split into eight theme families, with named landmark scenes for a subset of stages, 16 reusable platform-layout bases plus named layout overrides, stage-ID-seeded landmark geometry in all 78 stages, named landmark scenes for selected stages, stage palette accents, and a bevelled in-match timer/damage HUD. Stage geometry and scenery are distinct procedurally, but are not hand-painted background plates.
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

Visual profiles select an effect family, with character-specific overrides. All 77 fighters now have custom keyframe profiles for idle, jab, smash, and four special directions: 28 profiles use hand-authored keyframe arrays and 49 use individually tuned parameters to build character-specific tracks. 308 direction-specific special-move effect slots are derived from the roster's move names and consumed by the sprite renderer. Move-name matching is a heuristic, so individual mappings still need visual review. Signature pixel-art details now cover all 77 roster IDs, including dedicated additions for Yoshi, Kirby, Mr. Game & Watch, Meta Knight, Tingle, Klonoa, Balloon Fighter and Sans. Existing character-specific layers include distinct headgear, silhouettes, clothing, armor, face marks, props and body details. The per-character drawing rules are still procedural original artwork, not imported official sprite sheets. The renderer includes periodic blinks for selected face groups. Current effect families include fire, quake, slash, plasma, nature, star, electric, wind, psychic, music, heart, ice, light, dark, ink, impact, tech, speed, aura, retro, ki, chaos, explosion, goo, glitch, objection, arcane, grid, metal, and blue magic.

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

- 77 fighter IDs with 77 visual profiles and 77 explicit signature drawing layers.
- 77 rig profiles and 77 idle/animation personality profiles.
- 30 animation clips and 30 shared pose tracks; all 77 fighters have character-specific pose profiles, including 28 hand-authored keyframe sets and 49 parameter-built profiles based on individually tuned stance and strike values.
- 77 rig profiles, 77 individual motion profiles and 77 character-specific pose profiles; 77 alternate-look sets with 3 looks each (231 records).
- 308 direction-specific special-effect slots (77 fighters × 4 move directions), with 73 fighters receiving at least one effect category different from their base fallback.
- An expanded mock-Canvas harness sampled every clip frame at 8 sub-frame positions across 77 fighters × 4 variants: 386,848 state samples, 2,321,088 mirrored/scaled sprite draws, and 9,240 portrait checks.
- The same harness rendered all 78 stages at 3 viewports with 6 fighters, items, projectiles, target markers, hit effects and HUD: 234 stage draws.
- Total: 2,718,642 mocked render passes and 608,896,642 mocked Canvas API operations, with zero state mismatches and zero thrown errors. This validates code paths under a mocked Canvas API, not the visual pixels or real-browser output.
- A real Chrome/browser screenshot pass and frame-by-frame comparison against Crusade is still required. The current code-path tests cannot establish indistinguishability or visual fidelity.
