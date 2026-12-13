import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {FIGHTERS} from '../src/catalog/fighters.js';
import {STAGES} from '../src/catalog/stages.js';
import {SPRITE_FRAMES_PER_STATE,SPRITE_FRAME_STATES,SPRITE_FRAMES_PER_FIGHTER,spriteFrameCountForFighter,SPRITE_FRAME_WIDTH,SPRITE_FRAME_HEIGHT,weaponTrailTypeForProp,poseTrackKeyFor,poseTrackForFighter,CHARACTER_POSE_TRACKS,FIGHTER_ATTACK_POSE_TRACKS} from '../src/render/fighter-sprite.js';
import {PIXEL_EFFECT_FAMILIES,PIXEL_EFFECT_PATTERN_COUNT,PIXEL_PROJECTILE_KINDS,PIXEL_PROJECTILE_SHAPES,PROJECTILE_BITMAPS,PIXEL_WEAPON_TRAIL_TYPES,drawPixelProjectile,drawPixelWorldEffect,drawPixelMoveEffect,drawPixelWeaponTrail,resolvePixelEffectFamily,pixelCharacterGlyphRows,drawPixelCharacterGlyph} from '../src/render/pixel-effects.js';
import {VISUALS} from '../src/render/fighter-visuals.js';
import {FIGHTER_CEL_IDS,PIXEL_CEL_STATES,HAND_DRAWN_PIXEL_CEL_COUNT,HAND_DRAWN_PIXEL_CELS_PER_FIGHTER,GENERATED_PIXEL_POSE_SAMPLE_COUNT,HAND_DRAWN_PIXEL_CEL_COVERAGE,drawAuthoredPixelCel} from '../src/render/hand-drawn-pixel-cels.js';
import {HAND_DRAWN_SPRITE_SHEETS,drawHandDrawnSpriteSheetCel} from '../src/render/hand-drawn-sprite-sheets.js';
import {HAND_DRAWN_CEL_ASSETS} from '../src/render/hand-drawn-cel-assets.js';
import {finalSmashSpec} from '../src/catalog/fighter-movesets.js';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const fighters = read('../src/catalog/fighters.js');
const sprite = read('../src/render/fighter-sprite.js');

const legStart=sprite.indexOf('function drawLegs(');
const legEnd=sprite.indexOf('function drawBody(',legStart);
const legSource=sprite.slice(legStart,legEnd);
for(const id of ['bowser','ridley','agumon','ryu','evil-ryu','chun-li','pikachu','pichu','mewtwo','lucario','donkey-kong','yoshi','crash','sonic','shadow','meta-knight','ice-climbers']){
 assert.ok(legSource.includes("v.id==='"+id+"'")||legSource.includes("['ryu','evil-ryu'].includes(v.id)")&&['ryu','evil-ryu'].includes(id),id+' must have dedicated foot or claw pixels');
}

const signatureStart=sprite.indexOf('function drawSignatureDetails');
const signatureEnd=sprite.indexOf('function drawFormDetails',signatureStart);
assert.ok(signatureStart>=0&&signatureEnd>signatureStart,'signature landmark renderer must be discoverable');
const signatureSource=sprite.slice(signatureStart,signatureEnd);

const propStart=sprite.indexOf('function drawProp(c');
const propEnd=sprite.indexOf('function drawFace(c',propStart);
const propSource=sprite.slice(propStart,propEnd);
assert.ok(propSource.includes("p==='dark-flame'"),'Nega-Shantae must render its animated dark-flame signature prop');
assert.ok(propSource.includes("p==='feet'"),'Jigglypuff must render its own foot design rather than an empty prop');
assert.ok(propSource.includes('Math.sin(phase*1.65)'), 'signature flames must animate across their pose frames');

const backStart=sprite.indexOf('function drawBack');
const backEnd=sprite.indexOf('function drawBodyWithRig',backStart);
const backSource=sprite.slice(backStart,backEnd);

assert.ok(backSource.includes("id==='duck-hunt'")&&backSource.includes('A separate duck rides behind the dog'),'Duck Hunt must render the dog and duck as separate silhouettes');
assert.ok(backSource.includes("id==='olimar'")&&backSource.includes('Three tiny Pikmin follow'),'Olimar must render distinct following Pikmin companions');

assert.ok(backSource.includes("Nana is a second, pink-parka silhouette")&&backSource.includes("c.translate(-4,-2)")&&backSource.includes("'#cc6a9a'"),'Ice Climbers must visibly distinguish Nana from Popo with separate costume colors and offset');
for(const id of ['mewtwo','tails','bowser','snivy','lucario','yoshi','agumon','sonic','shadow']){
 assert.ok(backSource.includes("v.id==='"+id+"'"),id+' must use its own animated tail silhouette');
}

const wingStart=backSource.indexOf('if(v.wings');
const wingEnd=backSource.indexOf("if(v.prop==='cape'",wingStart);
const wingSource=backSource.slice(wingStart,wingEnd);
for(const id of ['ridley','meta-knight','patamon','banjo-kazooie','balloon-fighter']){
 assert.ok(wingSource.includes("v.id==='"+id+"'"),id+' must use its own animated wing or balloon silhouette');
}



for(const id of FIGHTER_CEL_IDS){
 assert.ok(signatureSource.includes("id==='"+id+"'"),id+' must have a unique signature pixel-art landmark in the live renderer');

const faceStart=sprite.indexOf('function drawFaceIdentity');
const faceEnd=sprite.indexOf('function drawFaceExpression',faceStart);
const faceSource=sprite.slice(faceStart,faceEnd);

const expressionStart=sprite.indexOf('function drawFaceExpression');
const expressionEnd=sprite.indexOf('function drawSignatureDetails',expressionStart);
const expressionSource=sprite.slice(expressionStart,expressionEnd);
for(const id of ['bowser','ridley','yoshi','kirby','jigglypuff','gooey','pikachu','pichu','fox','falco','duck-hunt','meta-knight','mewtwo','goomba','pac-man','black-mage','geno','donkey-kong','peach','chun-li','shantae','ashley']){
 assert.ok(expressionSource.includes("id==='"+id+"'"),id+' must have animated fighter-specific facial expressions');
}

for(const id of FIGHTER_CEL_IDS){
 assert.ok(faceSource.includes("id==='"+id+"'"),id+' must have character-specific facial identity pixels');
}
}

const renderer = read('../src/render/renderer.js');
const physics = read('../src/core/physics.js');
const stages = read('../src/catalog/stages.js');
const css = read('../styles.css');
const selectHtml = read('../index.html');
const main = read('../src/main.js');
const sound = read('../src/sound.js');
const match = read('../src/core/match.js');
const pixelEffects = read('../src/render/pixel-effects.js');
const animationLab = read('../animation-lab.html');
const celEditor = read('../cel-editor.html');
const spriteSheets=read('../src/render/hand-drawn-sprite-sheets.js');
const marioSheetBytes=readFileSync(new URL('../assets/hand-drawn-cels/mario-32-frames.png',import.meta.url));

assert.equal(FIGHTERS.length,78,'expected all 78 fighters for sprite frame baking');
assert.ok(SPRITE_FRAMES_PER_STATE>=32,'each animation state needs at least 32 raster frames');
assert.equal(SPRITE_FRAME_STATES.length,71,'the sprite atlas must cover all 71 playable animation states, including sixteen exact attack clips');
assert.equal(SPRITE_FRAMES_PER_FIGHTER,2272,'each fighter must have exactly 2,272 raster animation frames');

const attackPoseTracks={jab:'jab',jab2:'jab',jab3:'jab',rapid:'jab',dash:'dash-attack',ftilt:'strong',utilt:'strong-up',dtilt:'strong-down',fsmash:'smash',usmash:'smash-up',dsmash:'smash-down',nair:'air',fair:'air',bair:'air',uair:'air-up',dair:'air-down'};
for(const [move,track] of Object.entries(attackPoseTracks)){
 assert.equal(poseTrackKeyFor('attack-'+move),track,'live '+move+' must use its authored animation track');
}
assert.equal(poseTrackKeyFor('doubleJump'),'jump','double jumps must reuse the authored jump keyframes');
assert.equal(poseTrackKeyFor('roll'),'dodge','rolls must use the dodge animation track');
assert.ok(poseTrackForFighter('mario','attack-fsmash').length>=4,'live smash states must resolve to multi-keyframe poses');
assert.ok(poseTrackForFighter('mario','attack-dash').length>=4,'dash attacks must have a dedicated multi-keyframe pose track');
assert.equal(Object.keys(CHARACTER_POSE_TRACKS).filter(id=>FIGHTER_CEL_IDS.includes(id)).length,78,'every roster member must have an individually authored pose profile');
assert.equal(Object.keys(FIGHTER_ATTACK_POSE_TRACKS).length,78,'bespoke attack pose banks must cover all 78 roster members');
for(const id of FIGHTER_CEL_IDS){
 assert.ok(CHARACTER_POSE_TRACKS[id]?.jab?.length>=3,id+' must have authored jab keyframes');
 assert.ok(CHARACTER_POSE_TRACKS[id]?.smash?.length>=4,id+' must have authored smash keyframes');
 for(const [move,track] of Object.entries(attackPoseTracks)){
  const exact=CHARACTER_POSE_TRACKS[id]?.['attack-'+move];
  assert.ok(exact?.length>=3,id+' '+move+' must have its own generated move keyframes');
  assert.equal(poseTrackForFighter(id,'attack-'+move),exact,id+' '+move+' must render its exact move-specific keyframes, not the generic alias');
  assert.equal(FIGHTER_ATTACK_POSE_TRACKS[id]?.[move]?.length,exact.length,id+' '+move+' public move track must match its live renderer track');
  assert.ok(exact.every(frame=>Array.isArray(frame)&&frame.length===9),id+' '+move+' keyframes must contain the full body rig channels');
 }
}

assert.equal(SPRITE_FRAME_WIDTH,72,'atlas cells must preserve the native character drawing width without downsampling');
assert.equal(SPRITE_FRAME_HEIGHT,92,'atlas cells must preserve the native character drawing height without downsampling');
assert.deepEqual(FIGHTER_CEL_IDS,['mario','luigi','link','samus','yoshi','kirby','pikachu','sonic','donkey-kong','fox','bowser','peach','ness','captain-falcon','jigglypuff','marth','dr-mario','pichu','falco','ganondorf','mewtwo','mr-game-watch','meta-knight','wario','ice-climbers','snake','lucas','olimar','lucario','rob','toon-link','mega-man','ryu','ridley','banjo-kazooie','goku','ristar','toad','waluigi','evil-ryu','tails','knuckles','mach-rider','bomberman','krystal','saki','gooey','chun-li','shadow','geno','snivy','phoenix-wright','ashley','petey-piranha','tingle','crash','shantae','agumon','tetromino','sukapon','black-mage','heracross','goomba','patamon','little-mac','pac-man','duck-hunt','weegee','porky','rayman','klonoa','vegeta','dark-link','dante','balloon-fighter','scizor','sans','nega-shantae'],'the original pixel-art pass must cover all seventy-eight fighters');
assert.equal(HAND_DRAWN_PIXEL_CELS_PER_FIGHTER,1,'each fighter contributes one authored low-resolution base design');
assert.equal(HAND_DRAWN_PIXEL_CEL_COUNT,78,'count only the 78 authored base designs, not generated animation samples');
assert.equal(GENERATED_PIXEL_POSE_SAMPLE_COUNT,2496,'generated previews are tracked separately from hand-drawn cels');
assert.equal(PIXEL_CEL_STATES.length,8,'the pixel cel set must provide eight action families');
assert.equal(typeof drawAuthoredPixelCel,'function','live battle renderer must expose the original pixel cel drawing function');
assert.equal(typeof drawHandDrawnSpriteSheetCel,'function','battle renderer must load committed PNG sprite sheets');
assert.equal(HAND_DRAWN_CEL_ASSETS.format,'fighting-handdrawn-cels-v1','bundled hand-drawn cel asset format must be versioned');
assert.equal(HAND_DRAWN_CEL_ASSETS.width,72,'bundled cel width must match the native live renderer');
assert.equal(HAND_DRAWN_CEL_ASSETS.height,92,'bundled cel height must match the native live renderer');
assert.ok(HAND_DRAWN_CEL_ASSETS.cels&&typeof HAND_DRAWN_CEL_ASSETS.cels==='object','bundled cel registry must provide character overrides');
assert.ok(HAND_DRAWN_CEL_ASSETS.atlases&&typeof HAND_DRAWN_CEL_ASSETS.atlases==='object','bundled cel registry must provide full-fighter atlases');
assert.equal(SPRITE_FRAME_STATES.length,71,'a full-fighter atlas must include every animation state');
assert.equal(SPRITE_FRAMES_PER_STATE,32,'a full-fighter atlas must include all 32 frames per state');
assert.ok(sprite.includes('drawAuthoredAtlasFrame')&&sprite.includes('this.authoredAtlases'),'live gameplay renderer must draw imported full-frame atlases');

const attackPoseStart=sprite.indexOf('function specializeAttackTrack');
const attackPoseEnd=sprite.indexOf('for(const def of FIGHTERS)',attackPoseStart);
const attackPoseBuilder=sprite.slice(attackPoseStart,attackPoseEnd);
assert.ok(attackPoseBuilder.includes('weaponTrailTypeForProp(prop)'), 'attack poses must resolve each fighter equipment archetype');
for(const type of ['sword','gun','staff','fan','hammer','club','claw','tail','wing','whip']){
 assert.ok(attackPoseBuilder.includes("weaponStyle==='"+type+"'"),type+' users must have a dedicated attack body silhouette');
}
assert.ok(attackPoseBuilder.includes('frame[3]+=.24*strike'), 'ranged attacks must pose their cannon or blaster arm');
assert.ok(attackPoseBuilder.includes('frame[6]-=.18*strike'), 'sword swings must pose the weapon arm distinctly');

const liveDrawStart=sprite.indexOf(' draw(ctx,f,elapsed){');
const liveDrawEnd=sprite.indexOf(' drawPortrait(ctx',liveDrawStart);
assert.ok(liveDrawStart>=0&&liveDrawEnd>liveDrawStart,'live fighter draw method must remain discoverable');
const liveDrawSource=sprite.slice(liveDrawStart,liveDrawEnd);
assert.ok(!liveDrawSource.includes('drawAuthoredPixelCel('),'generated 14x18 pose previews must not replace detailed in-game fighter drawings');
assert.ok(liveDrawSource.includes('this.renderBuffer(f,elapsed)')&&liveDrawSource.includes('snapSpritePixelGrid(this.b)'),'live custom fighter drawings must use the same crisp pixel-grid treatment as atlas frames');
const frameCellStart=sprite.indexOf(' drawFrameCell(');
const frameCellEnd=sprite.indexOf(' atlasFrame(',frameCellStart);
assert.ok(frameCellStart>=0&&frameCellEnd>frameCellStart,'sprite frame cell method must remain discoverable');
assert.ok(!sprite.slice(frameCellStart,frameCellEnd).includes('drawAuthoredPixelCel('),'generated pose preview glyphs must not override production sprite atlas frames');
assert.ok(celEditor.includes('id="importAtlas"')&&celEditor.includes('image.width!==width||image.height!==height'),'cel editor must validate and import full 2,272-frame fighter atlases');
assert.ok(celEditor.includes("atlases:'+JSON.stringify(atlases)"),'game bundle export must include full-fighter atlases');
assert.ok(sprite.includes("from './hand-drawn-cel-assets.js'")&&sprite.includes('HAND_DRAWN_CEL_ASSETS.cels'),'renderer must merge committed cel assets into its live cel store');
assert.ok(celEditor.includes('id="importSheet"')&&celEditor.includes('image.width===56*32&&image.height===72'),'cel editor must import horizontal 32-frame sprite strips');
assert.ok(celEditor.includes('image.width===56&&image.height===72*32'),'cel editor must import vertical 32-frame sprite strips');
assert.ok(celEditor.includes('id="exportModule"')&&celEditor.includes('HAND_DRAWN_CEL_ASSETS'),'cel editor must export distributable JS asset modules');
assert.deepEqual(HAND_DRAWN_SPRITE_SHEETS.mario,{url:new URL('../../assets/hand-drawn-cels/mario-32-frames.png',new URL('../src/render/hand-drawn-sprite-sheets.js',import.meta.url)).href,columns:4,rows:8,cellWidth:56,cellHeight:72,frames:32,states:8},'Mario must use a committed 32-cel 4x8 sprite sheet');
assert.equal(marioSheetBytes.subarray(0,8).equals(Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a])),true,'committed sprite sheet must be a real PNG file');
assert.equal(marioSheetBytes.readUInt32BE(16),224,'sprite sheet must contain four 56-pixel columns');
assert.equal(marioSheetBytes.readUInt32BE(20),576,'sprite sheet must contain eight 72-pixel rows');

assert.ok(spriteSheets.includes('function transparentEdgeMatte(source)'),'legacy Mario sprite sheet must remove its opaque edge matte');
assert.ok(spriteSheets.includes('pixels[index*4]-18')&&spriteSheets.includes('pixels[index*4+1]-28')&&spriteSheets.includes('pixels[index*4+2]-44'),'Mario sheet matte key must target only its known background palette colour');
assert.ok(spriteSheets.includes('const visited=new Uint8Array(total),queue=new Int32Array(total)'),'matte removal must flood-fill only edge-connected pixels and preserve internal dark outlines');

for(const id of FIGHTER_CEL_IDS)assert.equal(HAND_DRAWN_PIXEL_CEL_COVERAGE[id].length,8,id+' must cover all eight authored cel actions');
assert.equal(PIXEL_EFFECT_FAMILIES.length,38,'effect atlas must include the full 38-family pixel vocabulary');
assert.ok(PIXEL_EFFECT_PATTERN_COUNT>=450,'38 families must carry 12-row bitmap motifs, not a single generic mark');
assert.equal(typeof drawPixelProjectile,'function','every named projectile needs a pixel-art renderer');
assert.equal(typeof drawPixelWorldEffect,'function','screen effects need a pixel-art renderer');
assert.ok(PIXEL_PROJECTILE_KINDS.length>=50,'pixel registry must explicitly cover named move and Final Smash projectiles');
assert.equal(Object.keys(PIXEL_PROJECTILE_SHAPES).length,PIXEL_PROJECTILE_KINDS.length,'every registered projectile must have a bitmap silhouette assignment');
assert.ok(Object.keys(PROJECTILE_BITMAPS).length>=35,'projectile art bank must contain at least 35 dedicated bitmap silhouettes');
for(const [shape,rows] of Object.entries(PROJECTILE_BITMAPS)){
 assert.equal(rows.length,12,'projectile bitmap must use twelve pixel rows: '+shape);
 for(const row of rows)assert.ok(row.length>=10&&row.length<=16&&/^[.BAKWS]+$/.test(row),'projectile bitmap row must contain a bounded pixel palette: '+shape+' / '+row);
}
assert.deepEqual(PIXEL_WEAPON_TRAIL_TYPES,['sword','staff','hammer','claw','fist','gun','whip','club','tail','wing','fan'],'weapon trails must cover eleven distinct equipment archetypes');
assert.equal(typeof drawPixelMoveEffect,'function','animated pixel move-effect renderer missing');
assert.equal(typeof drawPixelWeaponTrail,'function','weapon-specific pixel trail renderer missing');

const spriteLiveAttackFace=sprite.includes("attack=state.startsWith('attack-')");
assert.ok(spriteLiveAttackFace,'live attack-* states must trigger expressive fighter faces');
assert.ok(sprite.includes("if(state.startsWith('attack-')||state==='jab'||state.startsWith('smash')"),'Mr. Game & Watch attack props must recognize live attack-* states');
assert.ok(sprite.includes("const attackMove=state.startsWith('attack-')?state.slice(7):state;"),'Nega-Shantae form changes must classify live move keys');

const pixelRecorder={ops:0,imageOps:0,depth:0,save(){this.depth++;},restore(){this.depth--;assert.ok(this.depth>=0,'pixel renderer must not pop caller context state');},translate(){},scale(){},fillRect(){this.ops++;},drawImage(){this.imageOps++;}};
const authoredOpsStart=pixelRecorder.ops;

const trailOpsStart=pixelRecorder.ops;
drawPixelWeaponTrail(pixelRecorder,{phase:4,progress:.62,color:'#e7f4ff',light:'#fff',weapon:'sword',state:'attack-fsmash'});
assert.ok(pixelRecorder.ops>trailOpsStart,'live attack-fsmash must render its sword trail');
const rapidTrailOps=pixelRecorder.ops;
drawPixelWeaponTrail(pixelRecorder,{phase:3,progress:.45,color:'#e7f4ff',light:'#fff',weapon:'fist',state:'attack-rapid'});
assert.ok(pixelRecorder.ops>rapidTrailOps,'live attack-rapid must render its attack trail');

for(const id of FIGHTER_CEL_IDS)for(const state of PIXEL_CEL_STATES)for(const sample of [0,8,16,24])assert.equal(drawAuthoredPixelCel(pixelRecorder,id,state,sample,0,0,56,72),true,id+' '+state+' must render every authored pixel pose');
assert.ok(pixelRecorder.ops-authoredOpsStart>=GENERATED_PIXEL_POSE_SAMPLE_COUNT*12,'generated cel-review samples must render visible pixel clusters');
const previousImage=globalThis.Image;
globalThis.Image=class{constructor(){this.complete=true;this.naturalWidth=224;this.naturalHeight=576;}set src(value){this._src=value;}};
drawHandDrawnSpriteSheetCel(pixelRecorder,'mario','idle',0,0,0,56,72);
for(let frame=0;frame<32;frame++){drawHandDrawnSpriteSheetCel(pixelRecorder,'mario','idle',frame,0,0,56,72);}
globalThis.Image=previousImage;
assert.equal(pixelRecorder.imageOps,32,'every individually authored Mario PNG cel must be drawn by the sprite-sheet runtime');
for(const family of PIXEL_EFFECT_FAMILIES){
 drawPixelMoveEffect(pixelRecorder,family,2.75,'#cdeeff','#ffffff','mario','special-side');
 drawPixelWorldEffect(pixelRecorder,{x:0,y:0,life:.55,max:1,effectFamily:family,id:'pixel-test'});
}
assert.ok(pixelRecorder.ops>=PIXEL_EFFECT_FAMILIES.length*45,'every effect family must emit animated attack and expanding hit pixels');
for(const fighter of FIGHTERS){
 const fin=finalSmashSpec(fighter.id);
 assert.ok(fin.name&&fin.effect&&fin.effectFamily,'every fighter must carry a complete Final Smash visual spec: '+fighter.id);
 assert.ok(PIXEL_EFFECT_FAMILIES.includes(resolvePixelEffectFamily(fin.effectFamily)),'Final Smash family must resolve to a pixel motif: '+fighter.id+' / '+fin.effectFamily);
 drawPixelWorldEffect(pixelRecorder,{x:0,y:0,life:.35,max:1,type:'final-smash',effectFamily:fin.effectFamily,color:fin.color});
 drawPixelProjectile(pixelRecorder,{r:fin.radius||18,life:.32,age:.68,pattern:fin.pattern,color:fin.color,effect:fin.effect,effectFamily:fin.effectFamily,vx:8,vy:0},'final-smash');
 const look=VISUALS[fighter.id];
 assert.ok(look,'fighter must have an identity effect profile: '+fighter.id);
 assert.ok(PIXEL_EFFECT_FAMILIES.includes(resolvePixelEffectFamily(look.fx)),'base effect must resolve to a pixel motif: '+fighter.id+' / '+look.fx);
 for(const [direction,family] of Object.entries(look.specialFx||{})){
  assert.ok(PIXEL_EFFECT_FAMILIES.includes(resolvePixelEffectFamily(family)),'special '+direction+' must resolve to a pixel motif: '+fighter.id+' / '+family);
  drawPixelMoveEffect(pixelRecorder,family,3.25,look.accent,look.light,fighter.id,'special-'+direction);
 }
}
for(const [kind,shape] of Object.entries(PIXEL_PROJECTILE_SHAPES)){
 assert.ok(PIXEL_PROJECTILE_KINDS.includes(kind),'projectile shape must map to a registered live projectile: '+kind);
 assert.ok(shape,'projectile silhouette key must not be empty: '+kind);
 assert.ok(PROJECTILE_BITMAPS[shape],'every named projectile must resolve to an actual bitmap: '+kind+' -> '+shape);
 drawPixelProjectile(pixelRecorder,{r:18,life:.3,kind,vx:7,vy:-2},kind);
}
for(const weapon of PIXEL_WEAPON_TRAIL_TYPES)drawPixelWeaponTrail(pixelRecorder,{phase:2,progress:.55,weapon,state:'smash'});
for(const [prop,weapon] of Object.entries({
 'sword-shield':'sword','thin-sword':'sword','staff':'staff','crystal-staff':'staff',
 'ice-hammer':'hammer','claws':'claw','arm-cannon':'gun','twin-pistols':'gun',
 'long-hair':'whip','scarf':'whip','tail-blade':'tail','bolt-tail':'tail',
 'bird-wing':'wing','bat-wings':'wing','parasol':'fan','wind-ring':'fan',
 'bat':'club','legal-file':'club','flat-tool':'club'
})){
 assert.equal(weaponTrailTypeForProp(prop),weapon,'equipment must route to its own pixel trail: '+prop);
}
for(const fighter of FIGHTERS){
 const look=VISUALS[fighter.id];
 if(look.prop){
  const trail=weaponTrailTypeForProp(look.prop);
  if(trail)drawPixelWeaponTrail(pixelRecorder,{phase:3,progress:.7,weapon:trail,color:look.accent,light:look.light,state:'smash'});
 }
}
drawPixelWorldEffect(pixelRecorder,{x:0,y:0,life:.3,max:1,type:'ko'});

for(const move of ['jab','jab2','jab3','rapid','dash','ftilt','utilt','dtilt','fsmash','usmash','dsmash','nair','fair','bair','uair','dair'])assert.ok(SPRITE_FRAME_STATES.includes('attack-'+move),'atlas must bake a dedicated normal attack state: '+move);
const glyphRowsByFighter=new Map(),specialGlyphRows=new Set(),specialGlyphCount={value:0},finalSmashGlyphRows=new Set(),finalSmashNames=new Set(),finalSmashEffects=new Set(),finalSmashPatterns=new Set();
for(const fighter of FIGHTERS){
 const look=VISUALS[fighter.id],family=look.fx||'impact';
 const rows=pixelCharacterGlyphRows(fighter.id,family,'signature',0);
 assert.equal(rows.length,16,'character glyph must contain sixteen pixel rows: '+fighter.id);
 for(const row of rows)assert.equal(row.length,16,'character glyph rows must be sixteen pixels wide: '+fighter.id);
 glyphRowsByFighter.set(fighter.id,rows.join(''));
 assert.equal(drawPixelCharacterGlyph(pixelRecorder,fighter.id,family,'signature',1,-8,-8,1,null,.9),true,'character glyph must draw: '+fighter.id);
 for(const direction of ['neutral','side','up','down']){
  const specialFamily=look.specialFx?.[direction]||family;
  const specialRows=pixelCharacterGlyphRows(fighter.id,specialFamily,'special-'+direction,1.25);
  assert.equal(specialRows.length,16,'special VFX glyph missing: '+fighter.id+' / '+direction);
  specialGlyphRows.add(specialRows.join(''));specialGlyphCount.value++;
  drawPixelCharacterGlyph(pixelRecorder,fighter.id,specialFamily,'special-'+direction,1.25,-8,-8,1,null,.9);
 }
 const fin=finalSmashSpec(fighter.id);
 assert.ok(fin.name&&fin.name.length>=5,'each fighter needs a dedicated Final Smash name: '+fighter.id);
 assert.ok(fin.effect&&fin.effectFamily,'each fighter needs a named Final Smash effect and bitmap family: '+fighter.id);
 assert.ok(['beam','rush','wave','sweep','orbit','boomerang','rain','burst','arc','spiral','cross','column','bounce','drill'].includes(fin.pattern),'each fighter needs a supported Final Smash choreography: '+fighter.id);
 assert.ok(PIXEL_EFFECT_FAMILIES.includes(fin.effectFamily),'Final Smash must use a registered pixel effect family: '+fighter.id+' / '+fin.effectFamily);
 assert.ok(!finalSmashNames.has(fin.name),'Final Smash names must be fighter-specific: '+fighter.id);
 assert.ok(!finalSmashEffects.has(fin.effect),'Final Smash effect IDs must be fighter-specific: '+fighter.id);
 finalSmashNames.add(fin.name);finalSmashEffects.add(fin.effect);finalSmashPatterns.add(fin.pattern);
 const finalRows=pixelCharacterGlyphRows(fighter.id,fin.effectFamily,'final-smash-'+fin.effect,2.5);
 assert.equal(finalRows.length,16,'Final Smash pixel seal missing: '+fighter.id);
 finalSmashGlyphRows.add(finalRows.join(''));
 drawPixelCharacterGlyph(pixelRecorder,fighter.id,fin.effectFamily,'final-smash-'+fin.effect,2.5,-8,-8,1,null,.95);
}
assert.equal(new Set(glyphRowsByFighter.values()).size,78,'each roster fighter must have a distinct encoded pixel glyph');
assert.equal(specialGlyphCount.value,312,'all 312 fighter/direction special-move seals must be generated and rendered');
assert.ok(specialGlyphRows.size>=78,'directional-special seal bank must retain fighter-specific identity across the roster');
assert.equal(finalSmashGlyphRows.size,78,'all 78 Final Smash seals must be visually distinct at the bitmap level');
assert.equal(finalSmashNames.size,78,'all 78 fighters must have individually named Final Smashes');
assert.equal(finalSmashEffects.size,78,'all 78 Final Smashes must have unique effect identifiers');
assert.equal(finalSmashPatterns.size,14,'Final Smash choreography must cover fourteen distinct motion patterns');
for(const pattern of ['spiral','cross','column','bounce','drill'])assert.ok(finalSmashPatterns.has(pattern),'Final Smash must include the '+pattern+' choreography');
assert.ok(match.includes("p.pattern==='spiral'")&&match.includes("p.pattern==='cross'")&&match.includes("p.pattern==='column'")&&match.includes("p.pattern==='bounce'")&&match.includes("p.pattern==='drill'"),'all Final Smash patterns must change the live hitbox path');
assert.ok(pixelEffects.includes("p.pattern==='spiral'")&&pixelEffects.includes("p.pattern==='cross'")&&pixelEffects.includes("p.pattern==='column'")&&pixelEffects.includes("p.pattern==='bounce'")&&pixelEffects.includes("p.pattern==='drill'"),'all Final Smash patterns must have dedicated pixel choreography');
assert.ok(match.includes("fighterId:f.id")&&match.includes("effectFamily:shot.effectFamily||shot.effect||'impact'"),'Final Smash world effects must carry their fighter identity into the pixel renderer');
assert.ok(match.includes("fighterId:holder.id")&&match.includes("fighterId:f.id")&&match.includes("fighterId:p.fighterId"),'live hit, grab, projectile and KO effects must preserve source-fighter identity');
assert.ok(pixelEffects.includes('drawPixelCharacterGlyph(ctx,id,family,state,phase'),'special move pixels must overlay the fighter-specific maker mark');
assert.ok(pixelEffects.includes('if(p.fighterId)drawPixelCharacterGlyph'),'projectile pixels must carry the source fighter glyph');
assert.ok(pixelEffects.includes('if(e.fighterId)drawPixelCharacterGlyph'),'world hit pixels must carry the source fighter glyph');

assert.ok(pixelRecorder.ops>12000,'all family hits, fighter specials, projectile tails and KO strips must draw bitmap pixels');
assert.equal(pixelRecorder.depth,0,'pixel effects must restore the caller canvas state after every attack');
assert.ok(renderer.includes('drawPixelProjectile(c,p,kind)'), 'all projectiles must use the pixel-only renderer');
assert.ok(!renderer.includes('const orb=(r,core,halo)=>'), 'legacy smooth projectile glow renderer must be removed');
assert.ok(renderer.includes('drawPixelWorldEffect(c,e)'), 'KO and Final Smash screen effects must use pixel-art rendering');
for(const fighter of FIGHTERS){
 assert.equal(spriteFrameCountForFighter(fighter.id),SPRITE_FRAMES_PER_FIGHTER,'each fighter needs its own full sprite-frame atlas: '+fighter.id);
}


const seed = fighters.match(/const seed = \[([\s\S]*?)\n\];\nconst moveSets/);
assert.ok(seed, 'fighter seed catalog must exist');
const ids = [...seed[1].matchAll(/^\s*\[\s*\n\s*"([a-z0-9-]+)",/gm)].map((m) => m[1]);
assert.equal(ids.length, 78, 'expected the 78-entry fighter catalog');
assert.equal(new Set(ids).size, ids.length, 'fighter IDs must be unique');

function functionBody(source, name, nextName) {
  const start = source.indexOf('function ' + name + '(');
  assert.notEqual(start, -1, 'missing function ' + name);
  const end = source.indexOf('\nfunction ' + nextName + '(', start + 10);
  assert.notEqual(end, -1, 'missing function boundary after ' + name);
  return source.slice(start, end);
}
const bodyIdentity = functionBody(sprite, 'drawBodyIdentity', 'drawGear');
const faceIdentity = functionBody(sprite, 'drawFaceIdentity', 'drawSignatureDetails');
const hasIdentity = (source, id) => source.includes("'" + id + "'") || source.includes('"' + id + '"');
for (const id of ids) {
  assert.ok(hasIdentity(bodyIdentity, id), 'missing body identity drawing: ' + id);
  assert.ok(hasIdentity(faceIdentity, id), 'missing face identity drawing: ' + id);
}

const stageNames = stages.match(/const names=\[([\s\S]*?)\n\];/);
assert.ok(stageNames, 'stage name catalog must exist');
const names = [...stageNames[1].matchAll(/^\s*"([^"]+)",?$/gm)].map((m) => m[1]);
assert.equal(names.length, 78, 'expected 78 stage entries');
assert.equal(new Set(names).size, names.length, 'stage names must be unique');

const layouts = stages.match(/const layouts=\[([\s\S]*?)\n\];\nconst specialLayouts/);
assert.ok(layouts, 'platform layout catalog must exist');
const layoutCount = [...layouts[1].matchAll(/^\s*\[\{x:/gm)].length;
assert.equal(layoutCount, 24, 'expected 24 reusable platform formations');
for (const match of stages.matchAll(/layouts\[(\d+)\]/g)) {
  assert.ok(Number(match[1]) < layoutCount, 'stage references invalid layout index ' + match[1]);
}

const signatureShots = [
  'kamehameha', 'galick-gun', 'big-bang-attack', 'final-flash',
  'spirit-bomb', 'gaster-blaster', 'bone-rush', 'dark-curse'
];
for (const kind of signatureShots) {
  assert.ok(PIXEL_PROJECTILE_KINDS.includes(kind), 'pixel projectile registry missing signature projectile ' + kind);
  assert.ok(renderer.includes('drawPixelProjectile(c,p,kind)'), 'signature projectile must use pixel-only renderer: ' + kind);
}

const characterProjectiles = [
  'mewtwo-shadow-ball','mewtwo-confusion','geno-beam','geno-flash',
  'hero-arrow','hero-boomerang','hero-bomb','samus-charge-shot',
  'samus-missile','samus-screw','yoshi-egg','meta-tornado',
  'toad-turnip','toad-spore','spin-charge','spring-ring'
];
for (const kind of characterProjectiles) {
  assert.ok(PIXEL_PROJECTILE_KINDS.includes(kind), 'pixel projectile registry missing character projectile ' + kind);
  assert.ok(renderer.includes('drawPixelProjectile(c,p,kind)'), 'character projectile must use pixel-only renderer: ' + kind);
}
assert.ok(sprite.includes('function drawMaterialHighlights'), 'material shading pass missing');
assert.ok(sprite.includes('scheduleFrameAtlas(f)'), 'fighter render loop must schedule real raster sprite-frame baking');
assert.ok(sprite.includes('ctx.drawImage(atlas.canvas,sx,sy,SPRITE_FRAME_WIDTH,SPRITE_FRAME_HEIGHT'), 'live animation must sample the baked per-fighter atlas');
assert.ok(sprite.includes('SPRITE_ATLAS_BATCH_SIZE'), 'sprite atlas generation must be split into safe animation-frame batches');
assert.ok(sprite.includes('SPRITE_FRAME_WIDTH'), 'atlas must use compact nearest-neighbor pixel-art cells');
assert.ok(sprite.includes('Math.round(pixels[i]/8)*8')&&sprite.includes('Math.round(pixels[i+1]/8)*8')&&sprite.includes('Math.round(pixels[i+2]/8)*8'),'atlas color quantization must preserve more shade steps');
assert.ok(sprite.includes('getFrameAtlasStatus(f)')&&sprite.includes('drawFrameCell(ctx,f,state,sampleIndex'),'frame-by-frame cel review must access exact stored atlas samples');
assert.ok(sprite.includes('drawAuthoredFrameIndex(ctx,f,state,sampleIndex')&&sprite.includes('fighting-handdrawn-cels-v1'),'saved hand-drawn cels must override atlas frames in battle rendering');
assert.ok(!sprite.includes('drawAuthoredPixelCel(')&&sprite.includes('this.renderBuffer(f,elapsed)')&&sprite.includes('snapSpritePixelGrid(this.b)'),'generated low-resolution cel previews must not replace detailed fighter-specific battle sprites');
assert.ok(sprite.includes('drawHandDrawnSpriteSheetCel(ctx,f.id,state')&&sprite.includes('drawAuthoredAtlasFrame(ctx,f,state'),'committed PNG sheets and complete authored atlases must override text-grid art in live gameplay');
assert.ok(celEditor.includes('72 × 92')&&celEditor.includes('fighting-handdrawn-cels-v1')&&celEditor.includes('canvas.toDataURL(\'image/png\')'),'hand-drawn cel editor must save independent native 72x92 character/state/frame PNG cels');
assert.ok(celEditor.includes('const CW=SPRITE_FRAME_WIDTH,CH=SPRITE_FRAME_HEIGHT')&&celEditor.includes('legacyHorizontal')&&celEditor.includes('legacyVertical'),'cel editor must use native frame dimensions while retaining legacy 56x72 sheet import');
for(const control of ['frame','brush','eraser','undo','copyPrev','exportJson','importJson','save'])assert.ok(celEditor.includes("getElementById('"+control+"')"),'cel editor missing control '+control);
for(const control of ['importSheet','importAtlas','exportAtlas','exportModule','onionSkin'])assert.ok(celEditor.includes('id="'+control+'"'),'cel editor missing atlas/drawing workflow control '+control);
assert.ok(celEditor.includes('ctx.globalAlpha=.22')&&celEditor.includes('前コマ透かし'),'cel editor must provide onion-skin frame tracing for hand-drawn animation');
assert.ok(celEditor.includes('177,216')&&celEditor.includes('updateProgress()'),'cel editor must track authored frame coverage across all 78 fighters');
for(const control of ['frameRange','framePrev','frameNext','frameReadout','saveFrame','drawFrameCell(c,actor,reviewState(),reviewFrame'])assert.ok(animationLab.includes(control),'animation lab missing exact frame-review control '+control);
assert.ok(animationLab.includes('id="saveAtlas"')&&animationLab.includes('scheduleFrameAtlas(actor)'),'animation lab must export complete 2,272-frame work sheets');
assert.ok(animationLab.includes('toDataURL(\'image/png\')'),'animation lab must export the selected frame as a PNG');
assert.ok(sprite.includes('drawPixelMoveEffect(c,family,phase'), 'fighter attacks and specials must use bitmap pixel-art effects');
assert.ok(sprite.includes('drawPixelWeaponTrail(c,'), 'weapon trails must use discrete pixel clusters');
assert.ok(renderer.includes('drawPixelEffectMark(c,p)'), 'signature marks must use bitmap pixel art');
assert.ok(sprite.includes('function snapSpritePixelGrid'), 'baked sprites must be quantized onto a crisp pixel-art grid');
assert.ok(sprite.includes('snapSpritePixelGrid(this.b)'), 'every generated atlas frame must pass through pixel-grid rasterization');
assert.ok(sprite.includes('frameAtlasCache.size>6'), 'sprite atlas cache must stay bounded for multi-player memory use');

assert.ok(sprite.includes('function drawWeaponTrail'), 'weapon trail renderer missing');
for(const state of ["state==='grab'","state==='pummel'","state==='throw'","state==='getup-attack'","state==='ledge-attack'"]){
 assert.ok(sprite.includes(state),'pixel hit effects must cover grapple and recovery action '+state);
}
assert.ok(pixelEffects.includes('state==="throw"')&&pixelEffects.includes('state==="pummel"'),'equipped weapon trails must animate during throws and pummels');
assert.ok(animationLab.includes('f.specialDuration=.58'), 'animation lab special preview must use normalized timing');
for (const token of ['value="7"','value="jab2"','value="jab3"','value="rapid"','value="downed"','value="getup-attack"','value="getup-roll"']) {
  assert.ok(animationLab.includes(token), 'animation lab missing preview state or costume ' + token);
}
for (const token of ['select-arcade-top','select-start-bar','select-players']) {
  assert.ok(selectHtml.includes(token), 'fighter select markup missing ' + token);
}
assert.ok(css.includes('repeat(14,minmax(0,1fr))'), 'desktop roster should use a fourteen-column grid');
assert.ok(css.includes('grid-template-columns:repeat(6,minmax(0,1fr))'), 'desktop roster should provide six player panels');
for (const token of ['select-arcade-top','fighter-roster','player-select','player-select-portrait']) {
  assert.ok(css.includes(token), 'fighter select styling missing ' + token);
}
for (const token of ['Digit[1-6]','ArrowLeft','ArrowRight']) {
  assert.ok(main.includes(token), 'roster keyboard navigation missing ' + token);
}
assert.ok(sound.includes("play(name,intensity=1,signature=''"), 'sound bank should support per-fighter timbre');
assert.ok(sound.includes('export function soundTimbreFor(signature)'), 'sound bank must resolve each fighter and move to a timbre profile');
assert.ok(sound.includes('const timbre=soundTimbreFor(signature)'), 'sound pitch must use the fighter-specific timbre profile');
assert.ok(sound.includes('const timbres={')&&sound.includes('layerGain.gain.linearRampToValueAtTime'), 'weapon classes must have distinct overtone layers');
assert.ok(main.includes("f.id+':'+(f.attack.moveKey||f.attack.kind)"), 'normal attack sound must use its exact move identity');
assert.ok(main.includes("f.id+':'+(f.specialMoveName||f.specialDirection||'special')"), 'special sound must use its move identity');
assert.ok(main.includes("sound.play('win',1,game.winner.id)"), 'winner sound should use the winning fighter identity');
assert.ok(main.includes("renderer.flash=Math.max(renderer.flash||0,1)"), 'Final Smash activation should trigger a full-screen flash');
for (const token of ['intro','taunt','attack','smash','special','guard','dodge','grab','hit','ko','ready','win','land','ledge','respawn','throw','pummel','downed']) {
  assert.ok(sound.includes(token), 'sound bank missing event cue ' + token);
}
const allowedHazards=new Set(['none','moving-platform','wind','falling-rocks','energy-sweep','rise-water','gravity-well','conveyor','meteor-rain','vanishing-platform','spring-platform','laser-sweep','shockwave']);
assert.equal(STAGES.length,78,'the stage roster must contain all 78 arenas');
for(const stage of STAGES){
 assert.ok(stage.layout.length>=1,'every arena needs at least one collision platform: '+stage.name);
 assert.ok(allowedHazards.has(stage.hazard),'stage hazard must have a live simulation: '+stage.name+' / '+stage.hazard);
 assert.ok(stage.hazardEvery>0&&[-1,1].includes(stage.hazardDirection),'stage hazard timing and direction must be deterministic: '+stage.name);
}
assert.ok(new Set(STAGES.map(stage=>stage.hazard)).size>=10,'stage roster must provide at least ten distinct gameplay hazard systems');
assert.ok(STAGES.every(stage=>Number.isInteger(stage.visualSeed)),'each stage must carry a deterministic scenery seed');
assert.equal(new Set(STAGES.map(stage=>stage.visualSeed)).size,STAGES.length,'all arena scenery seeds must be unique');
assert.ok(renderer.includes('stage?.visualSeed'),'renderer must consume the stage-specific scenery seed');
for(const safeStage of ['Battlefield','Final Destination','Training Room'])assert.equal(STAGES.find(stage=>stage.name===safeStage)?.hazard,'none',safeStage+' must remain a hazard-free competitive arena');
assert.ok(match.includes("hazard==='gravity-well'"),'stage gameplay simulation missing hazard gravity-well');
assert.ok(match.includes("hazard==='conveyor'"),'stage gameplay simulation missing hazard conveyor');
assert.ok(match.includes("hazard==='wind'"),'stage gameplay simulation missing hazard wind');
assert.ok(match.includes("hazard==='falling-rocks'"),'stage gameplay simulation missing hazard falling-rocks');
assert.ok(match.includes("hazard==='laser-sweep'"),'stage gameplay simulation missing hazard laser-sweep');
assert.ok(match.includes("hazard==='moving-platform'"),'stage gameplay simulation missing hazard moving-platform');
assert.ok(match.includes("hazard==='vanishing-platform'"),'stage gameplay simulation missing hazard vanishing-platform');
assert.ok(match.includes("hazard==='spring-platform'"),'stage gameplay simulation missing hazard spring-platform');
assert.ok(match.includes("hazard==='shockwave'"),'stage gameplay simulation missing hazard shockwave');
assert.ok(match.includes("hazard==='meteor-rain'"),'stage gameplay simulation missing hazard meteor-rain');
assert.ok(match.includes("hazard==='rise-water'"),'stage gameplay simulation missing hazard rise-water');
assert.ok(physics.includes('if(p.hidden||f.drop>0)continue;')&&physics.includes('if(p.spring)'), 'hidden and spring platforms must affect actual collision physics');
assert.ok(renderer.includes('if(!p.hidden)this.drawPlatform')&&renderer.includes('if(p.spring)'), 'stage platform visibility and spring state must be rendered');
assert.ok(renderer.includes('const hazardNames={')&&renderer.includes('HAZARDS OFF')&&renderer.includes('NO HAZARDS'),'battle HUD must identify the current arena hazard state');
for (const theme of ['nature', 'castle', 'city', 'space', 'forge', 'water', 'dream']) {
  assert.ok(renderer.includes("kind==='" + theme + "'"), 'platform material theme missing: ' + theme);
}
const braces = (css.match(/{/g) || []).length - (css.match(/}/g) || []).length;
assert.equal(braces, 0, 'stylesheet braces must balance');

console.log('Art coverage passed: 78 fighters, portraits, unique rigs, costume selectors, six-player select layout, 2,272 raster animation frames per fighter, eight-costume animation lab, special projectiles, material shading, weapon trails, weapon-specific timbres, 78 stage hazard profiles and themed stages are wired.');
