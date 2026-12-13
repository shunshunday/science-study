# Character Art & Animation System

This document describes the character-only implementation for FIGHTING. The roster contains 78 fighter definitions; every roster ID has an explicit visual profile, body-proportion rig, idle personality, and signature effect family. The 72×92 pixel sprite renderer is shared by battle, portraits, selection, and the animation lab. Every one of the 78 roster entries now has a character-specific signature drawing layer and a character-specific pose profile; these sit on top of the shared animation-state system.

## Character pipeline

1. `src/catalog/fighters.js` is the source of fighter IDs, names, archetypes, stats, four-way move labels, and four base palette slots.
2. `src/render/fighter-visuals.js` maps all 78 IDs to visual profiles, including species, head, hair, gear, headgear, weapon/prop, tail/wings, individual marks, body rig and motion tuning. All 78 fighters now have three alternate-look records (234 total). The original 21 hand-authored costume sets remain; the other 57 use generated, character-profile-aware palette, gear, mark and effect combinations. These generated looks are not equivalent to 56 fully hand-drawn costume sheets.
3. `src/render/fighter-animation.js` maps live simulation state to named animation clips and frame timing.
4. `src/render/fighter-sprite.js` composes original pixel-art details into a 72×92 offscreen buffer. The renderer uses shared articulated animation foundations plus 78 character-specific base pose profiles; the expanded live atlas also has sixteen exact normal-attack states and four move-aware special directions per fighter. 31 use hand-authored keyframe arrays; 47 use individually tuned parameters to build their own tracks. Every fighter has an individualized rig and motion parameter set. The sprite pass now has explicit `drawBodyIdentity` and `drawFaceIdentity` rules for all 78 fighter IDs. The additions complete the previously missing body silhouettes for Yoshi, Kirby, Pikachu, Pichu, Ice Climbers, Mr. Game & Watch, Meta Knight, Sonic, Duck Hunt, Rayman, Tingle, Klonoa, Balloon Fighter and Sans; facial identity accents are also registered for all 78 IDs. Character-select portraits crop the upper 64×68 pixels into dedicated portrait frames; additional face accents distinguish several key human, creature and skeleton characters. Body lean, squash/stretch, arms, legs, weapon swing and wing spread are animated; held weapons follow the front wrist.
5. `src/render/renderer.js` uses the same sprite renderer for battle and portraits. Stage scenery is split into eight theme families, with named landmark scenes for a subset of stages, 24 reusable platform-layout bases plus named layout overrides, stage-ID-seeded landmark geometry in all 78 stages, and additional landmark branches mapped across 21 stage entries, stage palette accents, and a bevelled in-match timer/damage HUD. Stage geometry and scenery are distinct procedurally, but are not hand-painted background plates.
6. `src/render/hand-drawn-sprite-sheets.js` builds a separate 4×8, 72×92 SVG pixel-cel atlas for each fighter on demand, using that fighter's base glyph, palette, and eight generated action states. These are generated previews, not 32 individually hand-painted cels per character.
7. `animation-lab.html` previews all fighters, palette variants, and animation states in one page.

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

Visual profiles select an effect family, with character-specific overrides. Named projectiles for Goku, Vegeta and Sans now have unique Canvas silhouettes (Kamehameha, Galick Gun, Big Bang Attack, Final Flash, Spirit Bomb, Gaster Blaster, bone projectile and gravity field), rather than falling through to a generic circular shot. All 78 fighters now have custom keyframe profiles for idle, jab, smash, and four special directions: 31 profiles use hand-authored keyframe arrays and 47 use individually tuned parameters to build character-specific tracks. 312 direction-specific special-move effect slots are derived from the roster's move names and consumed by the sprite renderer. Move-name matching is a heuristic, so individual mappings still need visual review. Signature pixel-art details now cover all 78 roster IDs, including dedicated additions for Yoshi, Kirby, Mr. Game & Watch, Meta Knight, Tingle, Klonoa, Balloon Fighter and Sans. Existing character-specific layers include distinct headgear, silhouettes, clothing, armor, face marks, props and body details. The per-character drawing rules are still procedural original artwork, not imported official sprite sheets. The 78 per-fighter 32-cel SVG atlases are generated from low-resolution authored glyphs and pose transforms; they are not bespoke hand-painted frame sheets. The renderer includes periodic blinks for selected face groups. Current effect families include fire, quake, slash, plasma, nature, star, electric, wind, psychic, music, heart, ice, light, dark, ink, impact, tech, speed, aura, retro, ki, chaos, explosion, goo, glitch, objection, arcane, grid, metal, and blue magic.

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

## Alternate forms and selectable playstyles

The catalog contains 78 base fighter IDs, matching the 78 names visible in the Wiki's fighter list (38 Classic entries plus 40 visible Crusade entries, including Nega Shantae). The Wiki's prose says 77 base fighters and 88 when forms are counted, so the prose total is one lower than its visible list. This project follows the visible roster list and keeps Nega Shantae as a distinct selectable fighter.

Eight base fighter families have form/playstyle choices, exposed as 12 selections in the UI because the Solo Climber playstyle is offered under two selectable identities, Popo and Nana. This corresponds to 11 additional playstyle/form groups when Popo/Nana Solo is counted as one group:
- Ice Climbers: Popo Solo / Nana Solo. Both solo variants share the same power and movement tuning; Nana alone is lighter. Solo play includes a faster Ice Shot, a pull-in Blizzard and the Condor recovery, with a dedicated Condor drawing during the up-special.
- Marth: Spread / Centered. Standard Marth has a basic blade-tip damage region; Spread removes the tipper split and uses a consistent middle-to-tip power approximation, with the down-air meteor exception. Centered uses its own narrower/adjusted attack geometry.
- Mr. Game & Watch: Classic, with a monochrome LCD frame and stepped animation sampling.
- Lucario: Auraless, with a fixed power multiplier instead of the base aura scaling.
- Mega Man: Smash special set: Metal Blade, Crash Bomber, Rush Coil, Leaf Shield.
- Little Mac: Smash special set: Straight Lunge, Jolt Haymaker, Rising Uppercut, Slip Counter.
- Shantae: Monkey, Elephant and Harpy form profiles with different silhouettes, form-sized collision boxes, movement/weight/jump tuning and their own four-direction special sets. The sprite renderer and animation lab use the selected form's move labels and special-effect families.
- Agumon: Greymon. The base form has a digivolution meter; reaching the threshold through combat allows temporary Greymon transformation. Greymon is also directly selectable for preview/testing.

Nega Shantae remains a separate fighter. Her attack frames also switch to temporary Monkey-like, Elephant-like and Harpy-like drawing overlays; these overlays return to her base sprite when the attack state ends. Her side-special Monkey Bullet and up-special Harpy Ascent have dedicated behaviors.

Every form ID has a dedicated drawing branch and the code checks that all form parents, four-way move lists, visual profiles and hitbox scales are valid. These are original Canvas implementations and approximations of documented playstyle differences, not extracted official sprite sheets or exact frame-data copies. Some frame data and balance values still require in-game comparison. The 12 selectable entries are alternate playstyles/forms, not the game's 808 alternate color costumes; temporary Final Smash transformation sequences are a separate mechanic and are not counted as selectable forms here.

## Current renderer checks

- 78 fighter IDs with 78 visual profiles and explicit character identity drawing layers.
- 78 rig profiles, 78 individual motion profiles, and 78 character-specific pose profiles.
- 71 atlas states, including sixteen exact normal-attack clips. Each fighter has 1,248 normal-attack pose tracks across the roster (78 × 16) and four move-aware special pose tracks (78 × 4); the legacy base pose templates remain shared.
- 78 alternate-look sets with 3 palette/gear combinations each (234 records). The original 21 hand-authored costume sets remain; the other 57 use generated profile-aware combinations.
- 312 direction-specific special-effect slots (78 fighters × 4 directions).
- Character select now renders large portrait-led P1–P6 panels below the roster, with per-player character, costume, form and CPU controls. Signature projectiles for Goku, Vegeta and Sans have dedicated silhouettes (Kamehameha, Galick Gun, Big Bang Attack, Final Flash, Spirit Bomb, Gaster Blaster, bone projectile and gravity field).
- Form-selection coverage: 8 fighter families, 12 selectable form/playstyle entries representing 11 additional playstyle groups (Popo/Nana share the Solo Climber group), plus Nega Shantae as a separate fighter with temporary attack-form visuals.
- The sprite module checks at startup that every roster ID has a pose profile; the visual module checks that every roster ID has an explicit visual design. CI now also runs `tests/art-coverage-smoke.mjs`, which asserts all 78 IDs have explicit body and face rules and validates stage/layout references, themed platforms and signature projectile renderers. All 12 current form IDs have corresponding drawing branches. The form catalog validates parent IDs, unique form IDs, four-direction move-list length, required visual profiles and positive hitbox scales.
- The earlier 2,718,642-pass mock-Canvas run was performed before Nega Shantae and the current form system were added. It is historical baseline data, not validation of the current 78-fighter/forms branch.
- Full real-browser screenshots, form-by-form visual review and frame-data comparison against Crusade have not yet been completed. The code coverage checks do not establish pixel-level resemblance or perfect gameplay parity.


## Latest implementation update — 2026-12-11 (fighting-rebuild)

This section supersedes the older variant and animation counts above where they differ.

- **Costumes:** The selector and animation lab now expose eight looks per fighter (base plus seven alternate slots), for 624 roster/appearance combinations. Existing hand-authored alternate-look sets are preserved; additional looks are original generated palette, gear, mark and effect combinations. These are not 624 independently hand-painted costume designs and are not a reproduction of Crusade's full costume catalog.
- **Body proportions:** All 78 fighters now receive a rig. Hand-authored overrides are retained; generated rigs use species-specific body templates, size/bulk information and small deterministic ID-level proportion variation. The profiles vary width, height, head, torso, arms, legs and stance. They are still procedural rig values, not 78 manually sculpted skeletal meshes.
- **Animation coverage:** The live atlas now covers 71 states, including dedicated `attack-*` states for all 16 normal attacks, jab 1/2/3, rapid attack, downed and get-up variants. A complete track dictionary is created for every fighter from individual motion/rig parameters, with the earlier hand-authored tracks taking precedence where they exist. Move timing is normalized against attack, special, hit, dodge, get-up and Final Smash durations. This provides per-fighter parameterized tracks for every current clip; it does not mean every frame has been drawn by hand.
- **Normal combat:** The move catalog now has 16 ground/air attack profiles per fighter (jab 1/2/3, rapid, dash, three tilts, three smashes and five aerial choices). The punch input can advance through the jab chain, and rapid attacks can re-hit after a timed interval. Hitboxes change position/size through the active swing and scale damage across the swing phase. Grabs, pummels and directional throws remain part of the combat system; downed landings now branch into stand-up, roll and get-up attack options.
- **Special moves:** All 78 fighters still have four named special slots. Eight more fighters received dedicated four-direction behavior branches this round (Sonic, Mewtwo, Geno, Link variants, Samus, Yoshi, Meta Knight and Toad). Other fighters use their existing custom branches or a move-name/archetype role system. The move-name classifier now supplies 16 effect families, and the renderer draws family marks plus named Canvas silhouettes for the added projectile types. It is not yet true that all 312 specials have individually authored animation sheets, hitbox timelines and bespoke gameplay code.
- **Final Smash:** Fourteen fighters have named signature Final Smash overrides and dedicated visual branches; the full roster has a generated named Final Smash and a signature effect-family layer derived from its special kit. The renderer now adds a character-family burst, camera shake, hitstop and screen flash on activation. The remaining 64 are not bespoke cinematic sequences yet; those are visual/gameplay variations layered over the existing archetype-based Final Smash system.
- **Character presentation:** Intro, three taunt directions, victory, hurt/launch, KO, get-up, transformation and weapon-swing presentation have additional character-specific drawing accents. Sword/staff/hammer/claw trails use attack progress. Portraits use species-specific backgrounds, crop, accent frames and costume color; the selection screen now has a compact 14-column roster, six player panels, keyboard focus/navigation and responsive layouts.
- **Audio:** Original Web Audio effects are synchronized to attacks, specials, guard, dodge, jumps, hit, KO, grab, pummel, throws, ledge, landing, respawn, taunts, intros, Final Smash and victory. Fighter ID, weapon family and move identity alter the synthesized base timbre and layered overtones. These are original synthesized cues, not original Crusade voice clips or music.

### Move-specific attack, special and stage systems — 2026-12-11

- All sixteen normal attacks now resolve to their own animation state and per-fighter pose tuning. This yields **1,248 normal-attack pose tracks** (78 fighters × 16 moves) in addition to the ordinary movement states.
- The four special directions now produce **312 move-aware pose tracks**. Each uses the fighter, move name, effect family, direction and move intensity to shape the original pose track.
- The 312 special definitions now declare ten projectile/movement trajectory classes (linear, returning, homing, lob, orbit, wave, dash, mobility, field and arc). Homing, returning, orbit, wave and arc positions are handled in the live projectile simulation; returning boomerangs also have an owner catch phase.
- Final Smash signatures now use fourteen live choreography patterns, with a separate deterministic phase, frequency, amplitude and travel-speed envelope for each of the 78 fighters. The new spiral, cross, column, bounce and drill patterns each have their own pixel motion motif and matching hitbox path; the individual parameters also change the real hitbox trajectory.
- Stage data now maps the 78 arenas to thirteen possible hazard types. New live effects include gravity wells, conveyors, disappearing and spring platforms, moving platforms, laser sweeps, shockwaves and meteor rain. Battlefield, Final Destination and Training Room remain hazard-free. This is procedural stage behavior, not a frame-perfect port of every reference stage.
- Audio uses eight synthesized timbre groups with weapon-family profiles and layered overtones; fighter/move identity is passed into attack and special cues. These are not original game recordings.

### Latest frame-atlas implementation — 2026-12-11

- The renderer now defines **71 playable animation states × 32 sampled raster frames = 2,272 frame images per fighter** (177,216 raster frames across the 78 base roster entries when each is baked once).
- Each base fighter, costume, and selectable form is assigned a separate lazy-built atlas key. The atlas is baked in small animation-frame batches to avoid freezing the battle loop; up to six atlases are kept in memory for six-player matches.
- Every pose is now stored in a 72×92 atlas cell matching the renderer's native drawing buffer; atlas baking no longer downsamples each pose to 56×72 before live display. Live battle drawing samples the corresponding cell by animation state and normalized clip phase; before the atlas is ready it uses the normal live Canvas render.
- The 2,272 count is the number of generated raster animation frames, **not 2,272 separately hand-pixeled drawings**. They are sampled from this project's original per-character drawing rules, rigs and pose tracks. The new atlas system does not turn the existing shared procedural body construction into 78 hand-authored sprite sheets, and it does not establish visual parity with Crusade.
- CI now checks the 2,272-frame count for every roster entry, confirms the atlas is consumed by the live renderer, and verifies the pixel-grid pass is part of baking. This is structural/source coverage; an actual browser screenshot review is still required.

### Remaining quality gates

1. Replace procedural body construction with 78 independently authored pixel-art character sprite sheets and per-action frame art. The 72×92 Canvas composition remains the live renderer.
2. Review every fighter and every costume visually in a real browser, then tune silhouettes, facial details, poses, weapon placement, crops and selection portraits against the user-provided reference.
3. Implement and frame-review bespoke behavior, active frames, collision volumes, hitlag, recovery, effects and camera sequences for every one of the 312 directional specials and 78 Final Smashes. The role-based fallbacks are not equivalent to fully character-authored movesets.
4. Compare stage backgrounds, animation timing, hitboxes, UI sizing and HUD behavior in side-by-side gameplay. No pixel-level or frame-data parity claim is made until this review is completed.


### Pixel-art move effects pass — 2026-12-11

- Replaced smooth circular/blurred special-move overlays and vector weapon arcs with bitmap effects built from discrete pixel cells. The effect renderer has 24+ named families, including fire, explosion, ice, electric, slash, psychic, wind, tech, nature, star, water, poison, dark, light, metal, ink, glitch and retro.
- Every family has a hand-authored 12×12 bitmap silhouette with palette ramps, dark outline pixels, bright core pixels and animated pixel debris. Fighter ID, move state, direction, palette and pose phase alter placement, flip and burst timing.
- Sword, staff, hammer and claw trails use stepped pixel clusters rather than anti-aliased Canvas arcs. Signature marks used by special projectiles and Final Smash are also bitmap stamps.
- Animation density is 71 live states ×32 samples = **2,272 raster frames per fighter**. Each atlas is a 32-column sheet with 72×92 native-resolution cells. The existing committed Mario 32-cel strip remains a legacy 56×72 asset and is scaled with nearest-neighbor sampling. Six appearance atlases remain the memory cap and generation is batched.
- These are procedural pixel-art bitmap compositions generated from authored patterns and the existing fighter-specific pose renderer. They are not 1,760 separately hand-drawn full-body images and do not prove visual parity with Crusade. Full browser screenshot review is still required.


### Named projectile and world-effect pixel pass — 2026-12-11

- All `drawShot` projectile kinds now receive a final opaque bitmap-art pass after their existing per-kind shape branch. Beam-like shots use snapped stepped pixel ribbons and a pixel core; arrow, egg, bomb, skull/blaster, bone and POW props use explicit 12×12 pixel silhouettes; other projectile classes use their mapped bitmap family.
- KO and Final Smash world-space burst effects now use hard-edged pixel spokes, square fragments and bitmap family marks instead of smooth antialiased circles.
- The older per-kind Canvas shapes are still present underneath this opaque pixel pass in some projectile branches. The visible projectile finish is pixel-stamped, but source cleanup and real browser screenshot review remain outstanding; this is not a claim that every effect is independently hand-animated frame art.


### Projectile renderer cleanup — 2026-12-11

- Removed the old smooth Canvas-gradient/orb/antialiased path pipeline from `drawShot`. Each projectile now renders only through the pixel projectile renderer: a family bitmap stamp, a named silhouette for special props, or a snapped beam ribbon plus pixel core.
- This removes the old vector/glow underpainting rather than merely hiding it beneath pixels. The named effect family chooses its palette; signature Final Smash styles are also classified into their corresponding bitmap family.

### Pixel VFX quality pass — 2026-12-11

- Expanded the bitmap effect vocabulary from 26 to **38 families** (456 12-row motif lines). New dedicated motifs include quake, ki, smoke, crystal, bubble, rune, sand, sonic, spectral, magma, steam and shard.
- Rebuilt attack VFX as six-phase animated pixel compositions. Each family now adds a matching accent treatment: stepped slash arcs, rising flame tongues, forked electric branches, ground fractures, crystal spikes, speed chevrons, rune rings, leaf/dust clusters or blocky smoke.
- Replaced the one-radius-fits-all weapon sweep with five pixel-specific trail designs: sword arcs, hammer impact blocks, staff-tip orbit rings, triple claw cuts and compact fist bursts.
- Added named bitmap projectile silhouettes for boomerangs, missiles, charge capsules, turnips, spores, tornadoes, spring rings, stars, meteors, blades, shields, fireballs and hammers, alongside arrows, eggs, bombs, bones, skulls and POW blocks.
- Fixed the effect-family resolver so named ki and quake move families do not fall back to the generic impact art. The KO stripe now uses the active canvas height rather than assuming 720 pixels.
- CI now renders every family and every named projectile shape into a recording context, and checks that all five weapon trail styles emit pixel clusters.

These improvements increase visual distinction and confirm that the pixel drawing routines actually emit pixels. They do not imply that every one of the 312 specials has a fully bespoke hand-drawn storyboard, nor do they prove visual parity with Crusade; screenshots and in-browser review remain a separate gate.

### Equipment-linked attack trails and impact polish — 2026-12-11

- Expanded the trail renderer from five to **eleven** types: sword, staff, hammer, claw, fist, gun, whip, club, tail, wing and fan.
- Added a character-equipment resolver so arm cannons, blasters, rifles and pistols create muzzle streaks; long hair, scarves, headbands and yo-yos create whip-like sweeps; tails and wings leave their own segmented cuts; parasols and wind rings use radial fan arcs; bats, files and flat tools use club impacts.
- Projectile tails now depend on projectile velocity, animation age and damage family. Fire leaves ember tongues, electricity and ki forked pixels, wind creates stepped speed streaks, ice leaves shard fragments, and psychic/arcane effects orbit as runic particles.
- World impact effects now expand as three broken pixel rings, then scatter 32 hard-edged fragments around a family-specific central motif. Quake and sand impacts also emit ground chips.
- Added a roster pass that renders each fighter's base effect and four special-effect directions into a recording canvas, alongside tests for the equipment resolver and all eleven trail styles.

The above are code-rendering and deterministic smoke checks, not screenshot-based art direction. They do not certify that every frame or each of the 312 specials has an independently hand-authored, original storyboard.

### Complete named projectile silhouette coverage — 2026-12-11

- The projectile registry now contains **56 named move/Final Smash projectiles**, and all 56 have an explicit mapping to an actual bitmap silhouette.
- The bitmap bank now has **35 shapes**, including beams, lightning, beast-roar, ghost, maze, fist, gem, mask, aura, wave, halo and sonic-speed motifs in addition to arrows, eggs, bombs, boomerangs, missiles, capsules, turnips, spores, tornadoes, stars, meteors, blades, shields and hammers.
- The art coverage test fails if any registered projectile has no silhouette mapping, references a missing bitmap, or fails to emit drawn pixels.

### Grapple, throw and recovery attack VFX — 2026-12-11

- Added pixel impact particles to grabs, pummels, throws, get-up attacks and ledge attacks. Grapple impacts use a dedicated impact family instead of incorrectly inheriting elemental special-move effects.
- Weapon trails now remain active for pummels and throws where a character has a recognized piece of equipment.
- CI checks every bitmap silhouette has twelve rows with bounded dimensions and a valid pixel palette, in addition to testing all 56 projectile mappings.


### Fighter-specific pixel VFX seals — 2026-12-11

- Added a deterministic 16×16 pixel glyph generator for all 78 roster IDs. The glyph combines a family/state-specific silhouette with a seven-bit roster mark, so each of the 78 base fighter IDs has a distinct encoded pattern.
- The glyph is composited over each fighter's special-move bitmap, over named projectile bitmaps when the projectile carries its source fighter ID, and over hit/grab/throw/KO world effects when the simulation passes that ID through.
- Coverage tests render all 78 base marks and all 312 directional-special marks, validate 16×16 pixel dimensions, and assert the 78 base patterns are distinct.
- This is procedural pixel-art identity detail, not a substitute for 78 individually hand-drawn attack-effect sheets or a screenshot-level visual comparison against Crusade.


### Initial authored pixel-grid sprite pass — 2026-12-13

- Added original 14×18 pixel-grid character designs for Mario, Luigi, Link, Samus, Yoshi, Kirby, Pikachu, Sonic, Donkey Kong, Fox, Bowser, Peach, Ness, Captain Falcon, Jigglypuff, Marth, Dr. Mario, Pichu, Falco, Ganondorf, Mewtwo, Mr. Game & Watch, Meta Knight, Wario, Ice Climbers, Snake, Lucas, Olimar, Lucario, R.O.B., Toon Link, Mega Man, Ryu, Ridley, Banjo-Kazooie, Goku, Ristar, Toad, Waluigi, Evil Ryu, Tails, Knuckles, Mach Rider, Bomberman, Krystal, Saki, Gooey, Chun-Li, Shadow, Geno, Snivy, Phoenix Wright, Ashley, Petey Piranha, Tingle, Crash, Shantae, Agumon, Tetromino, Sukapon, Black Mage, Heracross, Goomba, Patamon, Little Mac, Pac-Man, Duck Hunt, Weegee, Porky, Rayman, Klonoa, Vegeta, Dark Link, Dante, Balloon Fighter, Scizor, Sans and Nega Shantae.
- The roster contains **78 hand-specified 14×18 base pixel glyphs** (one per fighter). Eight action-family previews are produced from those base glyphs by shared row-shift/recoil transforms; the 2,496 resulting samples are **generated previews, not 2,496 hand-drawn key-pose cels**. They remain useful as design-review material, but they no longer replace the production full-body fighter renderer.
- The live renderer prefers the pixel-grid art for these covered actions, then user-saved individual PNG cels, then the generated atlas / procedural drawing for unsupported states. Covered fighters no longer spend time baking a generated atlas just to replace it.
- The key-pose data is hand-authored original low-resolution pixel art. The four poses are sampled across the 32 animation phases; they are **not** 32 independently hand-painted frames for every action. The full 78-fighter roster now has an individual original pixel-grid design and eight action families. Each action has four authored key-pose variations sampled across 32 phases; 32 fully hand-painted independent images per action are not yet complete.

### Frame-by-frame inspection pipeline — 2026-12-13

- The animation lab can select a fighter, scrub the 32 stored samples of the selected animation state, step one sample backward/forward, and export the currently displayed cel as PNG.
- The renderer exposes the exact stored atlas cell through `drawFrameCell` and reports whether an appearance atlas is missing, building or ready. The smoke test checks that attack names resolve to their true `attack-*` atlas state.
- This is an inspection/export workflow for individual generated cels. It does **not** mean the full roster's 177,216 cels have been independently hand-drawn. Replacing generated body poses with independently authored pixel drawings remains a separate art-production task and requires visual review of each fighter and action.

### Higher-detail raster atlas cells — 2026-12-11

- Historical note: sampled animation atlas cells were increased from 48×62 to **56×72 pixels** at that stage. The 2026-12-13 native-resolution update below supersedes that intermediate size. Color quantization now rounds in 8-step increments instead of 17-step increments, retaining finer highlights and shadows.
- Expanded the atlas from 55 to 71 states and from 1,760 to 2,272 raster samples per base fighter and six-atlas cache ceiling; this raises worst-case six-atlas pixel storage by about 44%, so it remains a deliberate quality/memory trade-off rather than a free increase.
- CI now asserts the larger frame dimensions. This remains generated raster animation, not 2,272 independent hand-drawn frames per fighter.


### Final Smash and directional-special seal coverage — 2026-12-11

- Extended the bitmap-art test to require **312 distinct special-move seals** (78 fighters × four directions) and **78 distinct Final Smash seals**, not merely the existence of 16×16 images.
- The test also verifies that the live Final Smash world-effect event carries its fighter ID and effect family into the pixel renderer, connecting the tested mark to the actual simulation event.
- These checks validate encoded pixel identity and rendering calls; they do not prove hand-drawn originality, visual quality, or one-to-one similarity with Crusade.


### Complete fighter atlas editing and runtime integration — 2026-12-13

- The animation lab can build a starter atlas for one selected fighter by baking all 71 animation states × 32 samples into a **2,304×6,532 PNG** (32 columns; rows follow `SPRITE_FRAME_STATES`). It can also export an individual 72×92 native-resolution sample.
- The cel editor accepts a complete 2,304×6,532 native-resolution atlas PNG, validates its exact dimensions, previews the selected state/frame, and can export the imported atlas back to PNG. It also accepts one-action strips in either 2,304×92 or 72×2,944 layouts, plus legacy 1,792×72 and 56×2,304 sheets.
- Full atlases are stored as one PNG data URL per fighter rather than thousands of separately encoded files. During battle rendering, an explicitly saved individual cel takes priority, then the fighter's full atlas cell, then the existing starter pixel-sheet/key-pose artwork and procedural fallback.
- The editor can export `HAND_DRAWN_CEL_ASSETS` as a JavaScript module. Replacing `src/render/hand-drawn-cel-assets.js` with that module commits the artwork into the game bundle, so it is not restricted to the browser's local storage.
- The Chromium smoke test imports a 2,272-cell atlas, decodes it, draws a selected frame through the live renderer, exports the JS asset module, and checks the PNG work-sheet dimensions from the animation lab.
- The generated work sheet is a **reference/template**, not a claim that all of its frames are hand-drawn. A frame becomes an independently authored cel only after it has been drawn and imported as actual pixel art. The current repository still does not contain 177,216 separately hand-painted frames for all 78 fighters.

### Character-specific move motion and impact pass — 2026-12-13

- Every one of the 1,248 normal attacks (78 fighters × 16 move keys) now carries its own pose timing, anticipation, strike, follow-through, recoil, trail length, hitbox timeline, knockback scale, stun scale, launch style, hitstop scale, and camera-shake scale. The live attack pose-track builder consumes those motion values rather than only using the earlier archetype-level pose.
- All 312 directional specials now carry per-move trajectory amplitude, frequency, phase, speed, radius, return timing, split count, ricochet count, hitstop and shake signatures. The same metadata is passed into character-specific projectile branches as well as the generic special path.
- Projectile hits now trigger impact-weighted hitstop, camera shake, and move-identified pixel impact effects. Final Smashes also have per-fighter impact/launch profiles and a stronger hitstop ceiling.
- Combat smoke tests execute all 312 special inputs and validate projectile metadata, all 78 Final Smash impact profiles, all 1,248 normal-attack signatures, and all 177,216 fighter/state/frame actor combinations.
- Chromium QA renders the 5,538 fighter/state combinations (78 × 71) and separately tests a complete 2,272-cell atlas import, rendering, and export. The cel editor now includes onion-skin tracing and a 177,216-frame registration counter to help manage independent frame authoring.
- These are substantial move-system and verification improvements, but the atlas samples are still generated starter frames until replaced by hand-drawn cels. The repository still does **not** contain 177,216 individually hand-drawn frames, 312 completely bespoke special cinematics, or 78 unique Final Smash cutscenes.


### Native-resolution pixel-art frames — 2026-12-13

- Public Crusade pages and credits describe a 2D pixel-sprite workflow and identify individual sprite/animation artists, but do not publish one fixed width×height for every fighter frame. The roster includes character-specific resprites, so a universal official cell size cannot be asserted from the available documentation.
- This project now uses **72×92 pixels per frame**, exactly matching its native fighter drawing buffer. The previous 56×72 atlas cell downsampled every pose before storing it; the new 72×92 atlas removes that avoidable loss. The battle renderer draws at 72×92 source dimensions and keeps nearest-neighbor scaling.
- The cel editor, PNG strip importer, full-atlas importer, bundled asset metadata, and CI checks now share the 72×92 standard. Legacy 56×72 Mario artwork and strips remain importable as lower-resolution legacy art.
- This is a resolution/pipeline improvement, not proof of hand-drawn art completion. The 78 individual sprite sheets and per-state frame art still need to be drawn and visually reviewed; generated raster samples are not counted as hand-drawn cels.
