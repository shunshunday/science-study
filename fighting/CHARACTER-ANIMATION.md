# Character Art & Animation System

This document describes the character-only implementation for FIGHTING. The roster contains 77 fighter definitions; every roster ID has an explicit visual profile and is rendered by the same low-resolution sprite renderer.

## Character pipeline

1. `src/catalog/fighters.js` is the source of fighter IDs, names, archetypes, stats, move labels, and four palette variants.
2. `src/render/fighter-visuals.js` maps every fighter ID to a visual profile: species silhouette, head shape, hair, costume, headgear, weapon/prop, tail or wings, signature marks, body scale, and FX family.
3. `src/render/fighter-animation.js` maps live simulation state to named animation clips and frame timing.
4. `src/render/fighter-sprite.js` composes pixel-art body parts into a 36×46 offscreen buffer. Artwork is drawn at 72×92 logical coordinates, reduced to low resolution, then enlarged with smoothing disabled for a crisp pixel look.
5. `src/render/renderer.js` uses the same sprite renderer for the battle scene and lower fighter HUD. `src/main.js` uses it for character-select portraits.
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

One-shot clips clamp to the final frame rather than looping to their first frame. Idle, movement, guard, and ledge states loop. Attack clips are driven by attack age; special clips by the simulation special timer; landing, hit, respawn, and KO clips use local timers.

## Signature effects

Visual profiles select an effect family, with character-specific overrides. Current families include fire, quake, slash, plasma, nature, star, electric, wind, psychic, music, heart, ice, light, dark, ink, impact, tech, speed, aura, retro, ki, chaos, explosion, goo, glitch, objection, arcane, grid, metal, and blue magic.

## Adding a fighter

- Add the fighter to `src/catalog/fighters.js` with a stable unique ID.
- Add a matching key to the design map in `src/render/fighter-visuals.js`. Set a distinctive species, head, gear, mark, prop, tail/wings, and optional size. Do not rely on color alone.
- Add an fxOverrides entry when the character's signature effect should differ from its archetype.
- Check every palette in character select and open `animation-lab.html` to inspect movement, all attacks, specials, guard, damage, KO, and victory.
- Add a new drawing rule in `fighter-sprite.js` only when the profile uses a new silhouette or equipment type.

## Local preview

From the repository root, serve the files over HTTP:

~~~sh
python -m http.server 8000
~~~

Open `http://localhost:8000/fighting/animation-lab.html`. ES modules require an HTTP server; do not open the HTML as `file://`.

The artwork is procedural original Canvas work and is not a sprite rip or extracted sprite sheet from Crusade or another game.