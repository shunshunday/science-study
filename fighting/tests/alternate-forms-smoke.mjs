import assert from 'node:assert/strict';
import { FIGHTERS } from '../src/catalog/fighters.js';
import { FIGHTER_FORMS, formsForFighter, getFormDefinition } from '../src/catalog/fighter-forms.js';
import { VISUALS, visual, variantLabel } from '../src/render/fighter-visuals.js';

const ids = FIGHTERS.map((fighter) => fighter.id);
assert.equal(ids.length, 78, 'The current visible roster should contain 78 IDs, including Nega Shantae.');
assert.equal(new Set(ids).size, ids.length, 'Roster IDs must be unique.');
assert.ok(ids.includes('sans'));
assert.ok(ids.includes('goku'));
assert.ok(ids.includes('nega-shantae'));

assert.equal(Object.keys(VISUALS).length, FIGHTERS.length, 'Every roster fighter must have a visual profile.');
for (const fighter of FIGHTERS) {
  assert.ok(VISUALS[fighter.id], `Missing visual profile for ${fighter.id}`);
  assert.equal(visual(fighter.id).id, fighter.id);
  const rig=VISUALS[fighter.id].rig;
  for(const key of ['width','height','head','torsoWidth','torsoHeight','armLength','armWidth','legLength','legWidth','legSpread']){
    assert.ok(Number.isFinite(rig[key])&&rig[key]>.6&&rig[key]<1.6, `Invalid ${key} body rig for ${fighter.id}`);
  }
  const labels=[];
  for(let variant=0;variant<8;variant++){
    const look=visual(fighter.id,variant);
    assert.ok(look.color&&look.accent, `Missing costume appearance for ${fighter.id} / ${variant}`);
    assert.ok(variantLabel(fighter.id,variant), `Missing costume label for ${fighter.id} / ${variant}`);
    labels.push(variantLabel(fighter.id,variant));
  }
  assert.equal(new Set(labels).size,8, `Costume names must be unique for ${fighter.id}`);
}

const rigSignatures=FIGHTERS.map(fighter=>JSON.stringify(VISUALS[fighter.id].rig));
assert.ok(new Set(rigSignatures).size>=70,'fighter rigs should be individually tuned rather than only species-shared');

const expectedParents = [
  'ice-climbers',
  'marth',
  'mr-game-watch',
  'lucario',
  'mega-man',
  'little-mac',
  'shantae',
  'agumon'
].sort();
assert.deepEqual(Object.keys(FIGHTER_FORMS).sort(), expectedParents);

const selectableForms = Object.values(FIGHTER_FORMS).flat();
const selectableIds = selectableForms.map((form) => form.id);
assert.equal(selectableIds.length, 12, 'Popo and Nana are separate picker choices inside the one Solo Climber playstyle.');
assert.equal(new Set(selectableIds).size, selectableIds.length, 'Form IDs must be unique.');

for (const [fighterId, forms] of Object.entries(FIGHTER_FORMS)) {
  assert.ok(ids.includes(fighterId), `Unknown form parent: ${fighterId}`);
  for (const form of forms) {
    assert.ok(getFormDefinition(fighterId, form.id), `Form lookup failed: ${fighterId}/${form.id}`);
    assert.equal(visual(fighterId, 0, form.id).formId, form.id, `Form visual not applied: ${fighterId}/${form.id}`);
    if (form.moves) assert.equal(form.moves.length, 4, `Form must define four directional special moves: ${form.id}`);
  }
}

assert.equal(getFormDefinition('lucario', 'auraless').mechanics.aura, false);
assert.equal(visual('lucario', 0, 'auraless').mark, 'none', 'Auraless Lucario must not render the base aura mark.');
assert.equal(getFormDefinition('agumon', 'greymon').mechanics.digivolution, 'greymon');
assert.deepEqual(formsForFighter('shantae').map((form) => form.id), ['monkey', 'elephant', 'harpy']);
assert.equal(getFormDefinition('mega-man', 'mega-man-smash').moves.join('|'), 'Metal Blade|Crash Bomber|Rush Coil|Leaf Shield');
assert.equal(getFormDefinition('little-mac', 'little-mac-smash').moves.join('|'), 'Straight Lunge|Jolt Haymaker|Rising Uppercut|Slip Counter');

process.stdout.write(
  `Alternate-form smoke test passed: ${ids.length} fighters, 8 costume slots per fighter, ${selectableForms.length} form choices, ${Object.keys(VISUALS).length} visual/body-rig profiles.\n`
);
