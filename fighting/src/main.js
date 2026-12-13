import {FIGHTERS,FIGHTER_BY_ID,fighter} from './catalog/fighters.js';
import {STAGES,stage} from './catalog/stages.js';
import {createMatch,updateMatch,resetTraining,addTargets} from './core/match.js';
import {Renderer} from './render/renderer.js';
import {FighterSpriteRenderer} from './render/fighter-sprite.js';
import {variantLabel} from './render/fighter-visuals.js';
import {formsForFighter,formLabel} from './catalog/fighter-forms.js';
import {ArenaSocket} from './net/client.js';
import {SoundBank} from './sound.js';
import {$,screen,toast} from './ui.js';

const el=id=>document.getElementById(id),canvas=el('arena'),renderer=new Renderer(canvas),previewSprites=new FighterSpriteRenderer(),net=new ArenaSocket(),sound=new SoundBank();
let currentMode='versus',config={},slots=[],selectedSlot=0,selectedStage=STAGES[0].id,game=null,online=false,mySlot=0,host=false,remoteInputs={},lastTime=0,frameId=0,snapshotClock=0,paused=false,classicRound=0,profile=loadProfile(),touch={},keyState={},currentRoom=null,onlineSelection=[],rosterFocusIndex=0;
const mappings=[
 {left:['KeyA'],right:['KeyD'],up:['KeyW'],down:['KeyS'],jump:['KeyW'],dash:['ShiftLeft','ShiftRight'],punch:['KeyJ'],kick:['KeyK'],special:['KeyL'],shield:['KeyI'],dodge:['KeyU'],grab:['KeyO'],taunt:['Digit1'],finalSmash:['KeyP']},
 {left:['ArrowLeft'],right:['ArrowRight'],up:['ArrowUp'],down:['ArrowDown'],jump:['ArrowUp'],dash:['Numpad0'],punch:['Numpad1'],kick:['Numpad2'],special:['Numpad3'],shield:['Numpad4'],dodge:['Numpad5'],grab:['Numpad6'],taunt:['Numpad7'],finalSmash:['Numpad8']}
];
window.addEventListener('keydown',e=>{
 sound.unlock();keyState[e.code]=true;
 const selectScreen=el('screen-select');
 if(selectScreen?.classList.contains('active')){
  if(/^Digit[1-6]$/.test(e.code)){
   const slot=Number(e.code.slice(5))-1;
   if(selectionSlots().some(s=>s.slot===slot)){selectedSlot=slot;renderFighterSelect();e.preventDefault();}
  }else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)&&document.activeElement?.classList?.contains('fighter-card')){
   const root=el('fighter-roster'),cards=[...root.querySelectorAll('.fighter-card:not(.locked)')],current=cards.indexOf(document.activeElement);
   if(current>=0&&cards.length){
    const columns=Math.max(1,getComputedStyle(root).gridTemplateColumns.split(' ').length);
    const delta=e.code==='ArrowLeft'?-1:e.code==='ArrowRight'?1:e.code==='ArrowUp'?-columns:columns;
    const next=Math.max(0,Math.min(cards.length-1,current+delta));
    cards[next].focus();rosterFocusIndex=next;e.preventDefault();
   }
  }
 }
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code))e.preventDefault();
});
window.addEventListener('pointerdown',()=>sound.unlock(),{passive:true});
window.addEventListener('keyup',e=>keyState[e.code]=false);
document.querySelectorAll('[data-input]').forEach(btn=>{
 const name=btn.dataset.input;btn.addEventListener('pointerdown',e=>{e.preventDefault();touch[name]=true;});
 ['pointerup','pointercancel','pointerleave'].forEach(ev=>btn.addEventListener(ev,()=>touch[name]=false));
});
function loadProfile(){try{return JSON.parse(localStorage.getItem('fighting-arena-profile')||'{"coins":0,"wins":0,"kos":0,"matches":0,"damage":0}');}catch{return {coins:0,wins:0,kos:0,matches:0,damage:0};}}
function saveProfile(){localStorage.setItem('fighting-arena-profile',JSON.stringify(profile));}
function unlockedFighter(d){return d.unlockAt===0||profile.coins>=d.unlockAt;}
function unlockedStage(s){return s.unlockAt===0||profile.coins>=s.unlockAt;}
function setStatus(text,active=false){el('status-text').textContent=text;el('status-dot').classList.toggle('online',active);}
function show(name){screen(name);}
document.querySelectorAll('[data-screen]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.screen)));
document.querySelectorAll('[data-mode]').forEach(btn=>btn.addEventListener('click',()=>openMode(btn.dataset.mode)));
function openMode(mode){
 currentMode=mode;
 if(mode==='versus'){config={mode:'versus'};show('setup');el('setup-title').textContent='VS BATTLE';el('setup-eyebrow').textContent='BATTLE SETTINGS';}
 else if(mode==='online'){show('online');el('network-message').textContent='';el('room-panel').classList.add('hidden');}
 else if(mode==='classic')show('classic');
 else if(mode==='training')show('training');
 else if(mode==='stadium')show('stadium');
 else if(mode==='records'){renderRecords();show('records');}
 else if(mode==='options')show('options');
}
function makeRules(){
 const rm=el('rule-mode').value;
 return {mode:rm==='team'?'team':'ffa',stocks:rm==='time'?99:Number(el('stocks').value),time:rm==='stock'?0:Number(el('time-limit').value),items:el('items').value,hazards:el('hazards').checked};
}
function makeLocalSlots(count){
 const next=[{slot:0,kind:'human',level:0,fighterId:'mario',team:0,variant:0,formId:'base'}],cpuFill=el('cpu-fill').checked;
 for(let i=1;i<count;i++)next.push({slot:i,kind:i===1&&!cpuFill?'human':'cpu',level:Number(el('cpu-level').value)||5,fighterId:FIGHTERS[(i*7)%FIGHTERS.length].id,team:i%2,variant:i%4,formId:'base'});
 return next;
}
el('setup-next').addEventListener('click',()=>{
 slots=makeLocalSlots(Number(el('player-count').value));
 config={mode:'versus',rules:makeRules(),players:slots,stageId:selectedStage};
 renderFighterSelect();show('select');
});
function selectionSlots(){return currentMode==='online'?onlineSelection:slots;}
function renderFighterSelect(){
 const container=el('select-players');container.innerHTML='';
 selectionSlots().forEach(slot=>{
  const d=fighter(slot.fighterId),card=document.createElement('div');
  card.className='player-select player-slot-'+(slot.slot+1)+(selectedSlot===slot.slot?' editing':'');
  const title=document.createElement('b');title.className='player-select-heading';
  title.textContent='P'+(slot.slot+1)+' · '+(slot.kind==='cpu'?'CPU Lv.'+slot.level:slot.kind==='online'?'ONLINE':'PLAYER');
  const portrait=document.createElement('canvas');portrait.className='player-select-portrait';portrait.width=88;portrait.height=100;
  previewSprites.drawPortrait(portrait.getContext('2d'),{id:slot.fighterId,variant:slot.variant||0,formId:slot.formId||'base',alive:true,koTimer:0,ledge:0,dodge:0,stun:0,shield:0,specialTimer:0,specialClock:0,attack:null,grounded:true,landTimer:0,vx:0,vy:0,animClock:0,facing:1},0,0,88,0);
  const info=document.createElement('div');info.className='player-select-info';
  const fighterName=document.createElement('strong');fighterName.className='player-select-name';fighterName.textContent=d.name;
  const fighterTitle=document.createElement('small');fighterTitle.className='player-select-title';fighterTitle.textContent=d.title;
  const controls=document.createElement('div');controls.className='player-select-controls';
  const choose=document.createElement('select');choose.dataset.slot=slot.slot;choose.setAttribute('aria-label','P'+(slot.slot+1)+' character');
  if(currentMode==='online'&&slot.kind==='online'&&slot.slot!==mySlot)choose.disabled=true;
  if(currentMode==='online'&&slot.kind==='cpu'&&!host)choose.disabled=true;
  FIGHTERS.filter(unlockedFighter).forEach(fighterData=>{const opt=document.createElement('option');opt.value=fighterData.id;opt.textContent=fighterData.name;opt.selected=fighterData.id===slot.fighterId;choose.append(opt);});
  choose.addEventListener('change',()=>{slot.fighterId=choose.value;slot.formId='base';if(currentMode==='online'&&slot.slot===mySlot)net.character(slot.fighterId,slot.variant||0,slot.formId);renderFighterSelect();});
  const colors=document.createElement('select');colors.setAttribute('aria-label','P'+(slot.slot+1)+' costume');
  [0,1,2,3,4,5,6,7].forEach(i=>{const o=document.createElement('option');o.value=i;o.textContent=variantLabel(slot.fighterId,i);o.selected=(slot.variant||0)===i;colors.append(o);});
  colors.addEventListener('change',()=>{slot.variant=Number(colors.value);if(currentMode==='online'&&slot.slot===mySlot)net.character(slot.fighterId,slot.variant,slot.formId||'base');renderFighterSelect();});
  const forms=document.createElement('select');forms.className='fighter-form-select';forms.setAttribute('aria-label','P'+(slot.slot+1)+' form');
  const baseForm=document.createElement('option');baseForm.value='base';baseForm.textContent='通常形態';forms.append(baseForm);
  formsForFighter(slot.fighterId).forEach(form=>{const option=document.createElement('option');option.value=form.id;option.textContent=form.label;forms.append(option);});
  forms.value=slot.formId||'base';
  forms.disabled=!!(currentMode==='online'&&slot.kind==='online'&&slot.slot!==mySlot)||!!(currentMode==='online'&&slot.kind==='cpu'&&!host);
  forms.addEventListener('change',()=>{slot.formId=forms.value;if(currentMode==='online'&&slot.slot===mySlot)net.character(slot.fighterId,slot.variant||0,slot.formId);renderFighterSelect();});
  if(slot.kind==='cpu'){
   const level=document.createElement('select');level.setAttribute('aria-label','CPU level');
   for(let lv=1;lv<=9;lv++){const o=document.createElement('option');o.value=lv;o.textContent='CPU Lv.'+lv;o.selected=Number(slot.level)===lv;level.append(o);}
   level.disabled=currentMode==='online'&&!host;level.addEventListener('change',()=>{slot.level=Number(level.value);renderFighterSelect();});controls.append(level);
  }
  const active=document.createElement('button');active.textContent=selectedSlot===slot.slot?'編集中':'このPを編集';active.className='player-select-edit'+(selectedSlot===slot.slot?' active':'');active.addEventListener('click',()=>{selectedSlot=slot.slot;renderFighterSelect();});
  controls.append(choose,colors,forms);
  info.append(fighterName,fighterTitle,active,controls);
  card.append(title,portrait,info);container.append(card);
 });
 if(!selectionSlots().some(s=>s.slot===selectedSlot))selectedSlot=selectionSlots().find(s=>s.slot===(currentMode==='online'?mySlot:0))?.slot??0;
 renderRoster();
}
function renderRoster(){
 const root=el('fighter-roster');root.innerHTML='';
 const activeSlots=selectionSlots();
 const slot=activeSlots.find(s=>s.slot===selectedSlot)||activeSlots.find(s=>s.kind!=='cpu')||activeSlots[0];
 const search=el('fighter-search').value.toLowerCase(),filter=el('fighter-filter').value;let shown=0,lastWorld='';
 const worldCounts=FIGHTERS.reduce((a,d)=>(a[d.world]=(a[d.world]||0)+1,a),{});
 const seriesOrder=[...new Set(FIGHTERS.map(d=>d.world))].filter(w=>worldCounts[w]>=2);
 const ordered=[...FIGHTERS].sort((a,b)=>{
  const ga=seriesOrder.includes(a.world)?seriesOrder.indexOf(a.world):seriesOrder.length;
  const gb=seriesOrder.includes(b.world)?seriesOrder.indexOf(b.world):seriesOrder.length;
  return ga-gb||FIGHTERS.indexOf(a)-FIGHTERS.indexOf(b);
 });
 for(const d of ordered){
  const unlocked=unlockedFighter(d),haystack=(d.name+' '+d.title+' '+d.world+' '+d.archetype).toLowerCase();
  if(filter==='starter'&&d.unlockAt>0)continue;
  if(filter==='unlock'&&unlocked)continue;
  if(['aerial','brawler','zoner','heavy','sword','rush','engineer','trickster','beast','gunner','support'].includes(filter)&&d.archetype!==filter)continue;
  if(search&&!haystack.includes(search))continue;
  const worldGroup=seriesOrder.includes(d.world)?d.world:'GUEST SERIES';
  if(worldGroup!==lastWorld){
   lastWorld=worldGroup;
   const heading=document.createElement('div');heading.className='fighter-series-heading';
   const label=document.createElement('span');label.textContent=worldGroup.toUpperCase();
   const rule=document.createElement('i');heading.append(label,rule);root.append(heading);
  }
  const chosen=activeSlots.filter(s=>s.fighterId===d.id);
  const b=document.createElement('button');b.className='fighter-card'+(slot&&slot.fighterId===d.id?' selected':'')+(chosen.length?' used':'')+(!unlocked?' locked':'');b.type='button';
  const sw=document.createElement('div');sw.className='fighter-swatch';sw.style.background=d.color;
  const portrait=document.createElement('canvas');portrait.className='fighter-portrait';portrait.width=76;portrait.height=82;
  const portraitCtx=portrait.getContext('2d');
  previewSprites.drawPortrait(portraitCtx,{id:d.id,variant:slot?.fighterId===d.id?(slot.variant||0):0,formId:slot?.fighterId===d.id?(slot.formId||'base'):'base',alive:true,koTimer:0,ledge:0,dodge:0,stun:0,shield:0,specialTimer:0,attack:null,grounded:true,landTimer:0,vx:0,vy:0,animClock:0,facing:1},5,0,66,0);
  const name=document.createElement('strong');name.textContent=d.name;
  const small=document.createElement('small');small.textContent=unlocked?d.title:'🔒 '+d.unlockAt;
  b.append(sw,portrait,name,small);
  if(chosen.length){
   const tokens=document.createElement('span');tokens.className='fighter-token-stack';
   chosen.forEach(p=>{const token=document.createElement('i');token.className='fighter-token';token.textContent='P'+(p.slot+1);tokens.append(token);});
   b.append(tokens);
  }
  b.setAttribute('aria-label',d.name+' '+d.title);
  b.addEventListener('click',()=>{
   if(!unlocked){toast('コインが足りません。対戦でコインを獲得しよう。');return;}
   if(!slot)return;slot.fighterId=d.id;slot.formId='base';const chooser=el('select-players').querySelector('select[data-slot="'+slot.slot+'"]');if(chooser)chooser.value=d.id;
   if(currentMode==='online'&&slot.slot===mySlot)net.character(d.id,slot.variant||0,slot.formId);renderFighterSelect();
  });
  root.append(b);shown++;
 }
 el('select-count').textContent=shown+' / '+FIGHTERS.length;
 const d=slot?fighter(slot.fighterId):null,detail=el('fighter-detail');
 const selectedForm=slot?.formId||'base',formInfo=formsForFighter(slot?.fighterId||'').find(form=>form.id===selectedForm);
 detail.innerHTML=d?'<strong>'+d.name+' — '+d.title+'</strong><br><b>形態：</b>'+formLabel(d.id,selectedForm)+(formInfo?'<br><span>'+formInfo.description+'</span>':'')+'<br><b>タイプ：</b>'+d.archetype+'　<b>パッシブ：</b>'+d.passive+'<br><b>必殺技：</b> N '+(formInfo?.moves||d.moves)[0]+' ／ 横 '+(formInfo?.moves||d.moves)[1]+' ／ 上 '+(formInfo?.moves||d.moves)[2]+' ／ 下 '+(formInfo?.moves||d.moves)[3]:'ファイターを選択してください';
 if(document.activeElement===document.body){
  const selected=root.querySelector('.fighter-card.selected:not(.locked)');
  if(selected)selected.focus({preventScroll:true});
 }
}
el('fighter-search').addEventListener('input',renderRoster);
el('fighter-filter').addEventListener('change',renderRoster);
el('select-next').addEventListener('click',showStageSelect);
function showStageSelect(){
 const root=el('stage-roster');root.innerHTML='';const q=el('stage-search').value.toLowerCase();let count=0;
 const previewCanvas=document.createElement('canvas');previewCanvas.width=320;previewCanvas.height=180;
 const previewRenderer=new Renderer(previewCanvas);
 STAGES.forEach(s=>{
  if(q&&!s.name.toLowerCase().includes(q))return;
  const unlocked=unlockedStage(s),b=document.createElement('button');b.className='stage-card'+(s.id===selectedStage?' selected':'')+(!unlocked?' locked':'');
  b.style.setProperty('--a',s.palette[0]);b.style.setProperty('--b',s.palette[1]);
  const thumb=document.createElement('canvas');thumb.className='stage-thumb';thumb.width=320;thumb.height=180;
  previewRenderer.canvas=thumb;previewRenderer.ctx=thumb.getContext('2d');
  previewRenderer.draw({stage:s,players:[],platforms:s.layout,waterY:null,items:[],projectiles:[],targets:[],effects:[],elapsed:17.4,remaining:0,shake:0,rules:{mode:'ffa'},mode:'versus',finished:false,winner:null});
  const title=document.createElement('b');title.textContent=s.name;const note=document.createElement('span');
  note.textContent=unlocked?(s.hazard==='none'?'ギミックなし':'ギミック：'+s.hazard):'🔒 '+s.unlockAt+' COINS';
  b.append(thumb,title,note);b.addEventListener('click',()=>{if(!unlocked){toast('このステージはまだ解放されていません。');return;}selectedStage=s.id;showStageSelect();});
  root.append(b);count++;
 });
 el('stage-count-select').textContent=count+' / 78 STAGES';show('stages');
}
el('stage-search').addEventListener('input',showStageSelect);
async function onlineReady(){
 if(!net.connected){toast('オンラインルームに接続されていません');return;}
 const mine=onlineSelection.find(s=>s.slot===mySlot);if(mine)net.character(mine.fighterId,mine.variant||0,mine.formId||'base');
 if(host)net.sendConfig({stageId:selectedStage,rules:config.rules||{mode:'ffa',stocks:3,time:300,items:'low',hazards:true},mode:'online',cpuSlots:onlineSelection.filter(p=>p.kind==='cpu').map(p=>({slot:p.slot,fighterId:p.fighterId,level:p.level,team:p.team,variant:p.variant||0,formId:p.formId||'base'}))});
 net.ready();el('network-message').textContent='全員の準備が整うと試合が始まります。';show('online');
}
el('match-start').addEventListener('click',()=>{
 if(el('stage-random').checked){const avail=STAGES.filter(unlockedStage);selectedStage=avail[Math.floor(Math.random()*avail.length)].id;}
 if(currentMode==='online'){onlineReady();return;}
 config.stageId=selectedStage;config.players=slots;startGame(config);
});
function startGame(cfg){
 online=cfg.mode==='online';paused=false;remoteInputs={};snapshotClock=0;game=createMatch(cfg);
 if(cfg.mode==='targets')addTargets(game,12);
 if(cfg.mode==='training'){game.rules.items='off';game.players[0].stocks=99;}
 if(cfg.mode==='multiman')game.players[0].stocks=5;
 el('game-mode-label').textContent=cfg.mode.toUpperCase();el('game-stage-name').textContent=game.stage.name;
 el('game-overlay').classList.add('hidden');show('game');setStatus(online?'ONLINE':'LOCAL',online);
 el('game-pause').disabled=online;lastTime=performance.now();if(frameId)cancelAnimationFrame(frameId);frameId=requestAnimationFrame(loop);
}
function currentInput(slot){
 const preset=localStorage.getItem('fighting-control-preset')||'wasd';const primaryIsWASD=preset!=='arrows';const map=mappings[(slot===0)===primaryIsWASD?0:1],input={};
 Object.entries(map).forEach(([k,codes])=>input[k]=codes.some(code=>keyState[code])||false);
 if(slot===0)Object.keys(touch).forEach(k=>input[k]=input[k]||touch[k]);
 const pads=navigator.getGamepads?.()||[],pad=pads[slot]||null;
 if(pad){input.left=input.left||pad.axes[0]<-.35||pad.buttons[14]?.pressed;input.right=input.right||pad.axes[0]>.35||pad.buttons[15]?.pressed;input.jump=input.jump||pad.buttons[0]?.pressed;input.punch=input.punch||pad.buttons[2]?.pressed;input.kick=input.kick||pad.buttons[1]?.pressed;input.special=input.special||pad.buttons[3]?.pressed;input.shield=input.shield||pad.buttons[6]?.pressed;input.dodge=input.dodge||pad.buttons[4]?.pressed;input.grab=input.grab||pad.buttons[5]?.pressed;input.finalSmash=input.finalSmash||pad.buttons[7]?.pressed;input.taunt=input.taunt||pad.buttons[8]?.pressed;input.up=input.up||pad.axes[1]<-.5;input.down=input.down||pad.axes[1]>.5;}
 return input;
}
function step(dt){
 if(!game||paused||game.finished)return;
 if(online&&!host){net.input(currentInput(mySlot));return;}
 const inputs={};
 for(const f of game.players){if(f.kind==='cpu')continue;inputs[f.slot]=online?(f.slot===mySlot?currentInput(f.slot):(remoteInputs[f.slot]||{})):currentInput(f.slot);}
 const before=game.players.map(f=>({slot:f.slot,attack:f.attack,special:f.specialTimer,finalSmash:f.finalSmashTimer,damage:f.damage,stocks:f.stocks,grounded:f.grounded,shield:f.shield,jumps:f.jumps,dodge:f.dodge,grabbing:f.grabbing,fsMeter:f.fsMeter,tauntTimer:f.tauntTimer,introTimer:f.introTimer,animClock:f.animClock,ledge:f.ledge,spawnTimer:f.spawnTimer,throwTimer:f.throwTimer,pummelTimer:f.pummelTimer,downed:f.downed}));
 updateMatch(game,inputs,dt);
 for(let i=0;i<game.players.length;i++){
  const f=game.players[i],old=before[i];if(!old)continue;
  if(!f._introSoundPlayed&&old.animClock===0&&old.introTimer>0){sound.play('intro',1,f.id);f._introSoundPlayed=true;}
  if(f.tauntTimer>old.tauntTimer)sound.play('taunt',1,f.id);
  if(f.grounded&&!old.grounded)sound.play('land',1,f.id);
  if(f.ledge>0&&old.ledge<=0)sound.play('ledge',1,f.id);
  if(f.spawnTimer>old.spawnTimer)sound.play('respawn',1,f.id);
  if(f.throwTimer>old.throwTimer)sound.play('throw',1,f.id);
  if(f.pummelTimer>old.pummelTimer)sound.play('pummel',1,f.id);
  if(f.downed&&!old.downed)sound.play('downed',1,f.id);
  if(f.attack&&f.attack!==old.attack){
   const smash=f.attack.kind==='smash'||String(f.attack.moveKey||'').includes('smash')||f.attack.kind==='jab3';
   sound.play(smash?'smash':'attack',Math.min(1.2,(f.attack.damage||5)/14),f.id+':'+(f.attack.moveKey||f.attack.kind));
   if(smash)renderer.flash=Math.max(renderer.flash||0,.32);
  }
  if(f.specialTimer>0&&old.special<=0)sound.play('special',1,f.id+':'+(f.specialMoveName||f.specialDirection||'special'));
  if(f.finalSmashTimer>old.finalSmash){sound.play('special',1.2,f.id+':final-smash');renderer.flash=Math.max(renderer.flash||0,1);}
  if(f.damage>old.damage+.1)sound.play('hit',Math.min(1.2,(f.damage-old.damage)/12),f.id);
  if(f.stocks<old.stocks)sound.play('ko',1.15,f.id);
  if(f.dodge>old.dodge)sound.play('dodge',1,f.id);
  if(f.jumps>old.jumps)sound.play('jump',.75,f.id);
  if(f.grabbing>=0&&old.grabbing<0)sound.play('grab',1,f.id);
  if(f.shield>0&&old.shield<=0)sound.play('guard',1,f.id);
  if(f.fsMeter>=100&&old.fsMeter<100)sound.play('ready',1,f.id);
 }
 if(game.finished&&game.winner&&!game._winSoundPlayed){sound.play('win',1,game.winner.id);game._winSoundPlayed=true;}
 if(online&&host){snapshotClock+=dt;if(snapshotClock>=.04){snapshotClock=0;net.snapshot(makeSnapshot());}}
 if(game.finished)finishMatch();
}
function makeSnapshot(){
 return {elapsed:game.elapsed,remaining:game.remaining,players:game.players.map(f=>({...f,attack:f.attack?{...f.attack,hit:undefined,hitAt:undefined}:null,prev:{}})),projectiles:game.projectiles.map(p=>({...p,hit:undefined})),items:game.items,effects:game.effects,targets:game.targets,finished:game.finished,winnerSlot:game.winner?.slot??null,shake:game.shake};
}
function applySnapshot(s){
 if(!game||!s)return;game.elapsed=s.elapsed;game.remaining=s.remaining;
 for(const src of s.players){const dst=game.players.find(f=>f.slot===src.slot);if(dst)Object.assign(dst,src);}
 game.projectiles=s.projectiles||[];game.items=s.items||[];game.effects=s.effects||[];game.targets=s.targets||[];game.shake=s.shake||0;
 if(s.finished&&!game.finished){game.finished=true;game.winner=game.players.find(f=>f.slot===s.winnerSlot)||null;finishMatch();}
}
function loop(now){
 if(!game)return;const dt=Math.min(.034,(now-lastTime)/1000||.016);lastTime=now;step(dt);
 if(game.finished)game.visualElapsed=(game.visualElapsed||0)+dt;
 renderer.draw(game);
 el('game-clock').textContent=fmtTime(game.rules.time>0?game.remaining:game.elapsed);
 if(!game.finished||game.visualElapsed<.85)frameId=requestAnimationFrame(loop);
}
function fmtTime(t){t=Math.max(0,Math.floor(t));return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');}
function finishMatch(){
 if(!game||game._recorded)return;game._recorded=true;const me=game.players.find(f=>f.slot===mySlot)||game.players[0];
 profile.matches++;profile.kos+=me?.kos||0;profile.damage+=me?.dealt||0;
 const win=game.winner&&(game.winner.slot===mySlot||(!online&&game.winner.kind==='human'));
 if(win){profile.wins++;profile.coins+=250;}profile.coins+=(me?.kos||0)*50;saveProfile();
 if(online&&host)net.snapshot(makeSnapshot());showResults();
}
function showResults(){
 const overlay=el('game-overlay');overlay.innerHTML='';const box=document.createElement('div');box.className='overlay-card';
 const h=document.createElement('h2');h.textContent=game.winner?'WINNER · '+fighter(game.winner.id).name:'RESULT';box.append(h);
 const p=document.createElement('p');p.textContent=game.players.slice().sort((a,b)=>b.stocks-a.stocks||b.kos-a.kos).map((f,i)=>(i+1)+'位 '+fighter(f.id).name+' / '+Math.floor(f.damage)+'% / KO '+f.kos+' / 残機 '+f.stocks).join('　');box.append(p);
 const desc=document.createElement('p');desc.textContent='所持コイン：'+profile.coins+' COINS';box.append(desc);
 const actions=document.createElement('div');actions.className='overlay-actions';
 const again=document.createElement('button');again.className='primary';again.textContent=game.mode==='classic'?'次のラウンド':'再戦';
 again.addEventListener('click',()=>{
  if(game.mode==='classic'){classicRound++;const next=slots.map(p=>({...p}));next[1].level=Math.min(9,Number(el('classic-level').value)+Math.floor(classicRound/2));startGame({mode:'classic',rules:config.rules,players:next,stageId:STAGES[classicRound%STAGES.length].id});}
  else if(game.mode==='training'){resetTraining(game);overlay.classList.add('hidden');game.finished=false;lastTime=performance.now();frameId=requestAnimationFrame(loop);}
  else if(online){if(host)net.sendConfig({stageId:selectedStage,rules:config.rules,mode:'online',cpuSlots:(config.players||onlineSelection).filter(p=>p.kind==='cpu').map(p=>({slot:p.slot,fighterId:p.fighterId,level:p.level,team:p.team,variant:p.variant||0}))});net.ready();overlay.innerHTML='<div class="overlay-card">再戦の準備を待っています…</div>';}
  else startGame(config);
 });
 const back=document.createElement('button');back.className='secondary';back.textContent='タイトルへ';back.addEventListener('click',()=>{if(frameId)cancelAnimationFrame(frameId);game=null;online=false;if(net.connected)net.leave();show('title');setStatus('LOCAL');});
 const change=document.createElement('button');change.className='secondary';change.textContent='キャラ変更';change.addEventListener('click',()=>{
  game=null;if(online){onlineSelection=(currentRoom?.players||[]).map(p=>({slot:p.slot,kind:'online',level:0,fighterId:p.fighterId,variant:p.variant||0,formId:p.formId||'base',team:p.slot%2}));const occupied=new Set(onlineSelection.map(p=>p.slot));const savedBots=currentRoom?.config?.cpuSlots||[];let n=currentRoom?.bots||0;for(let i=0;i<6&&n>0;i++)if(!occupied.has(i)){const saved=savedBots.find(x=>x.slot===i)||{};onlineSelection.push({slot:i,kind:'cpu',level:saved.level||5,fighterId:saved.fighterId||FIGHTERS[(i*9)%FIGHTERS.length].id,variant:saved.variant||0,formId:saved.formId||'base',team:saved.team??i%2});n--;}}
  selectedSlot=online?mySlot:0;renderFighterSelect();show('select');
 });
 actions.append(again,change,back);box.append(actions);overlay.append(box);overlay.classList.remove('hidden');
}
function renderRecords(){
 el('records-box').innerHTML='<p>対戦数：'+profile.matches+'</p><p>勝利数：'+profile.wins+'</p><p>KO数：'+profile.kos+'</p><p>与ダメージ合計：'+Math.floor(profile.damage)+'</p><p>所持コイン：'+profile.coins+'</p>';
 const root=el('unlock-box');root.innerHTML='<p>ファイター解放状況　'+FIGHTERS.filter(unlockedFighter).length+' / '+FIGHTERS.length+'</p>';
 const grid=document.createElement('div');grid.className='unlock-grid';FIGHTERS.forEach(d=>{const s=document.createElement('span');s.textContent=(unlockedFighter(d)?'✓ ':'🔒 ')+d.name;grid.append(s);});root.append(grid);
}
function connectRoom(type){
 const url=el('server-url').value.trim()||'ws://localhost:8787';
 net.connect(url).then(()=>{if(type==='create')net.create();else net.join(el('room-id-input').value.trim());setStatus('CONNECTING',true);}).catch(e=>{el('network-message').textContent=e.message;});
}
el('room-create').addEventListener('click',()=>connectRoom('create'));
el('room-join').addEventListener('click',()=>connectRoom('join'));
el('room-copy').addEventListener('click',()=>navigator.clipboard?.writeText(el('room-code').textContent).then(()=>toast('ルームIDをコピーしました')));
el('room-bots').addEventListener('change',()=>{if(host)net.setBots(el('room-bots').checked?Math.min(5,6-(currentRoom?.players?.length||1)):0);});
el('room-select').addEventListener('click',()=>{
 onlineSelection=(currentRoom?.players||[]).map(p=>({slot:p.slot,kind:'online',level:0,fighterId:p.fighterId,variant:p.variant||0,formId:p.formId||'base',team:p.slot%2}));
 const occupied=new Set(onlineSelection.map(p=>p.slot)),savedBots=currentRoom?.config?.cpuSlots||[];let n=currentRoom?.bots||0;for(let i=0;i<6&&n>0;i++)if(!occupied.has(i)){const saved=savedBots.find(x=>x.slot===i)||{};onlineSelection.push({slot:i,kind:'cpu',level:saved.level||5,fighterId:saved.fighterId||FIGHTERS[(i*9)%FIGHTERS.length].id,variant:saved.variant||0,formId:saved.formId||'base',team:saved.team??i%2});n--;}
 mySlot=net.slot;selectedSlot=mySlot;config={mode:'online',rules:{mode:'ffa',stocks:3,time:300,items:'low',hazards:true},players:onlineSelection};renderFighterSelect();show('select');
});
function updateRoom(d){
 currentRoom={players:d.players||[],bots:d.bots||0,roomId:d.roomId,config:d.config||{}};
 if(d.playerId){net.playerId=d.playerId;host=d.playerId===d.hostId;online=true;const p=currentRoom.players.find(x=>x.id===d.playerId);if(p){mySlot=p.slot;net.slot=p.slot;}}
 el('room-panel').classList.remove('hidden');el('room-code').textContent=d.roomId;
 const root=el('room-slots');root.innerHTML='';
 for(let i=0;i<6;i++){const p=currentRoom.players.find(x=>x.slot===i),b=document.createElement('div');b.className='room-slot';const title=document.createElement('b');title.textContent=p?p.name:'SLOT '+(i+1);const info=document.createElement('span');info.textContent=p?fighter(p.fighterId).name+(p.ready?' / READY':''):(i<currentRoom.players.length+currentRoom.bots?'CPU':'EMPTY');b.append(title,info);root.append(b);}
 el('room-bots').disabled=!host;el('room-bots').checked=host&&currentRoom.bots>0;
}
net.addEventListener('created',e=>{host=true;mySlot=0;net.slot=0;updateRoom(e.detail);});
net.addEventListener('joined',e=>{mySlot=e.detail.slot;net.slot=mySlot;updateRoom(e.detail);});
net.addEventListener('room',e=>updateRoom(e.detail));
net.addEventListener('error',e=>{el('network-message').textContent=e.detail.message;});
net.addEventListener('notice',e=>{el('network-message').textContent=e.detail.message;});
net.addEventListener('input',e=>{remoteInputs[e.detail.slot]=e.detail.input||{};});
net.addEventListener('snapshot',e=>{if(online&&!host)applySnapshot(e.detail.snapshot);});
net.addEventListener('start',e=>{
 currentRoom={...currentRoom,players:e.detail.players||currentRoom.players,bots:e.detail.bots||0,config:e.detail.config||{}};
 const players=currentRoom.players.map(p=>{const localChoice=onlineSelection.find(x=>x.slot===p.slot);return {slot:p.slot,kind:'online',level:0,fighterId:p.fighterId,variant:p.variant,formId:p.formId||localChoice?.formId||'base',team:p.slot%2};});
 const occupied=new Set(players.map(p=>p.slot));let n=currentRoom.bots;const cfg=currentRoom.config||{stageId:STAGES[0].id,rules:{mode:'ffa',stocks:3,time:300,items:'low',hazards:true}};
 const cpuSlots=cfg.cpuSlots||[];
 for(let i=0;i<6&&n>0;i++)if(!occupied.has(i)){
  const saved=cpuSlots.find(p=>p.slot===i)||{fighterId:FIGHTERS[(i*11)%FIGHTERS.length].id,level:5,team:i%2,formId:'base'};
  players.push({slot:i,kind:'cpu',level:saved.level||5,fighterId:saved.fighterId||FIGHTERS[(i*11)%FIGHTERS.length].id,variant:saved.variant||0,formId:saved.formId||'base',team:saved.team??i%2});n--;
 }
 config={mode:'online',rules:cfg.rules,players,stageId:cfg.stageId||STAGES[0].id};
 startGame(config);
});
net.addEventListener('disconnected',()=>{if(online){setStatus('DISCONNECTED');el('network-message').textContent='オンラインサーバーとの接続が切れました。';}});
el('classic-start').addEventListener('click',()=>{
 currentMode='classic';classicRound=0;slots=[{slot:0,kind:'human',level:0,fighterId:'mario',team:0},{slot:1,kind:'cpu',level:Number(el('classic-level').value),fighterId:'bowser',team:1}];
 config={mode:'classic',rules:{mode:'ffa',stocks:3,time:0,items:'low',hazards:true},players:slots};showStageSelect();
});
el('training-start').addEventListener('click',()=>{
 currentMode='training';slots=[{slot:0,kind:'human',level:0,fighterId:'mario',team:0},{slot:1,kind:'cpu',level:1,fighterId:'luigi',team:1}];
 config={mode:'training',rules:{mode:'ffa',stocks:99,time:0,items:'off',hazards:false},players:slots};selectedStage=STAGES[0].id;startGame({...config,stageId:selectedStage});
});
el('targets-start').addEventListener('click',()=>{
 currentMode='stadium';slots=[{slot:0,kind:'human',level:0,fighterId:'mario',team:0}];config={mode:'targets',rules:{mode:'ffa',stocks:1,time:0,items:'off',hazards:false},players:slots};selectedStage=STAGES[0].id;startGame({...config,stageId:selectedStage});
});
el('multi-start').addEventListener('click',()=>{
 currentMode='stadium';slots=[{slot:0,kind:'human',level:0,fighterId:'mario',team:0}];
 for(let i=1;i<5;i++)slots.push({slot:i,kind:'cpu',level:2,fighterId:FIGHTERS[(i*13)%FIGHTERS.length].id,team:1});
 config={mode:'multiman',rules:{mode:'ffa',stocks:1,time:0,items:'off',hazards:false},players:slots};startGame({...config,stageId:STAGES[0].id});
});
el('game-pause').addEventListener('click',()=>{
 if(!game)return;paused=!paused;
 if(paused)showOverlay('PAUSED','バトルを一時停止しました。',[
  {label:'再開',primary:true,action:()=>{paused=false;el('game-overlay').classList.add('hidden');lastTime=performance.now();frameId=requestAnimationFrame(loop);}},
  {label:'ダメージリセット',action:()=>{resetTraining(game);paused=false;el('game-overlay').classList.add('hidden');lastTime=performance.now();frameId=requestAnimationFrame(loop);}}
 ]);
 else{el('game-overlay').classList.add('hidden');lastTime=performance.now();frameId=requestAnimationFrame(loop);}
});
el('game-exit').addEventListener('click',()=>{if(frameId)cancelAnimationFrame(frameId);game=null;paused=false;online=false;if(net.connected)net.leave();show('title');setStatus('LOCAL');});
el('quality').value=localStorage.getItem('fighting-quality')||'標準';
function applyQuality(){
 const q=el('quality').value;canvas.width=q==='高'?1280:q==='標準'?960:800;canvas.height=q==='高'?720:q==='標準'?540:450;
 canvas.style.imageRendering='pixelated';localStorage.setItem('fighting-quality',q);
}
applyQuality();
el('quality').addEventListener('change',applyQuality);
el('camera-shake').checked=localStorage.getItem('fighting-camera-shake')!=='off';
renderer.setShakeEnabled(el('camera-shake').checked);
el('camera-shake').addEventListener('change',()=>{localStorage.setItem('fighting-camera-shake',el('camera-shake').checked?'on':'off');renderer.setShakeEnabled(el('camera-shake').checked);});
el('sound-volume').value=String(Math.round(Number(localStorage.getItem('fighting-volume')??.22)*100));
sound.setVolume(Number(el('sound-volume').value)/100);
el('sound-volume').addEventListener('input',()=>{sound.setVolume(Number(el('sound-volume').value)/100);el('sound-volume-value').textContent=el('sound-volume').value+'%';});
el('sound-volume-value').textContent=el('sound-volume').value+'%';
el('sound').value=localStorage.getItem('fighting-sound')||'on';
sound.setMuted(el('sound').value==='off');
el('sound').addEventListener('change',()=>sound.setMuted(el('sound').value==='off'));
el('control-preset').value=localStorage.getItem('fighting-control-preset')||'wasd';
el('control-preset').addEventListener('change',()=>localStorage.setItem('fighting-control-preset',el('control-preset').value));
function showOverlay(title,body,buttons){
 const overlay=el('game-overlay');overlay.innerHTML='';const card=document.createElement('div');card.className='overlay-card';
 const h=document.createElement('h2');h.textContent=title;const p=document.createElement('p');p.textContent=body;card.append(h,p);
 const row=document.createElement('div');row.className='overlay-actions';
 buttons.forEach(b=>{const button=document.createElement('button');button.className=b.primary?'primary':'secondary';button.textContent=b.label;button.addEventListener('click',b.action);row.append(button);});
 card.append(row);overlay.append(card);overlay.classList.remove('hidden');
}
function boot(){el('roster-count').textContent=FIGHTERS.length;el('stage-count').textContent=STAGES.length;el('player-count').value='4';setStatus('LOCAL');}
boot();
