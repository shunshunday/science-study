import {CHARACTERS,getCharacter} from './data/characters.js';
import {STAGE} from './game/stage.js';
import {createFighter,updateFighter,applyHit,respawnOrKO,clamp} from './game/physics.js';
import {createAI,thinkAI} from './game/ai.js';
import {Renderer} from './game/renderer.js';
import {NetworkClient} from './net/client.js';
import {$,showScreen,renderCpuSlots,renderFighterSelect,readCpuConfig,makeOverlay} from './ui.js';

const canvas=$('arena'),renderer=new Renderer(canvas),net=new NetworkClient();
let mode='cpu',slots=[],fighters=[],ais=new Map(),projectiles=[],effects=[],running=false,paused=false,elapsed=0,last=0,snapshotTimer=0,remoteInputs={},winner=null,room={players:[],bots:0},localSlot=0,localConfig=[],hitstop=0;
const keyMap={left:['KeyA','ArrowLeft'],right:['KeyD','ArrowRight'],up:['KeyW','ArrowUp'],down:['KeyS','ArrowDown'],jump:['KeyW','ArrowUp'],punch:['KeyJ','Numpad1'],kick:['KeyK','Numpad2'],special:['KeyL','Numpad3'],shield:['KeyI','Numpad4'],dodge:['KeyU','Numpad5'],dash:['ShiftLeft','ShiftRight']};
const player2={left:['ArrowLeft'],right:['ArrowRight'],up:['ArrowUp'],down:['ArrowDown'],jump:['ArrowUp'],punch:['Numpad1'],kick:['Numpad2'],special:['Numpad3'],shield:['Numpad4'],dodge:['Numpad5'],dash:['Numpad0']};
const keys={},touchState={};
window.addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code))e.preventDefault();});
window.addEventListener('keyup',e=>keys[e.code]=false);
document.querySelectorAll('[data-touch]').forEach(b=>{const k=b.dataset.touch;b.addEventListener('pointerdown',e=>{e.preventDefault();touchState[k]=true;});['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,()=>touchState[k]=false));});
function readInput(slot){
 const map=(mode==='online'||slot===0)?keyMap:player2,out={};
 Object.keys(keyMap).forEach(k=>out[k]=map[k]?.some(code=>keys[code])||false);
 Object.keys(touchState).forEach(k=>out[k]=out[k]||touchState[k]);
 out.dash=!!(map.dash?.some(code=>keys[code])||touchState.dash);return out;
}
function setStatus(label,online=false){$('connection-label').textContent=label;$('connection-label').parentElement.classList.toggle('online',online);}
function showOverlay(title,body,buttons){const root=$('game-overlay');root.innerHTML='';root.append(makeOverlay(title,body,buttons));root.classList.remove('hidden');}
function hideOverlay(){$('game-overlay').classList.add('hidden');}
function openCpu(){mode='cpu';renderCpuSlots();showScreen('cpu');}
function openOnline(){mode='online';showScreen('online');$('online-error').textContent='';$('lobby-box').classList.add('hidden');}
$('open-cpu').addEventListener('click',openCpu);
$('open-online').addEventListener('click',openOnline);
$('open-controls').addEventListener('click',()=>showScreen('controls'));
document.querySelectorAll('[data-back]').forEach(b=>b.addEventListener('click',()=>showScreen(b.dataset.back)));
$('start-cpu').addEventListener('click',()=>{slots=readCpuConfig();if(slots.length<2){alert('CPUを1体以上参加させてください。');return;}renderFighterSelect(slots);$('select-room-line').classList.add('hidden');$('online-bots-select-wrap').classList.add('hidden');showScreen('select');});
$('begin-match').addEventListener('click',()=>{
 if(mode==='cpu'){beginLocalMatch(slots);return;}
 const mine=slots.find(s=>s.slot===localSlot);
 if(mine)net.setCharacter(mine.charId,mine.variant||0);
 net.ready();$('begin-match').disabled=true;$('begin-match').textContent='相手の準備を待っています…';
 $('select-summary').textContent='準備完了。全員の準備ができると対戦が始まります。';
});
$('create-room').addEventListener('click',connectAndCreate);
$('join-room').addEventListener('click',connectAndJoin);
$('copy-room').addEventListener('click',()=>{const value=$('room-code').textContent;if(navigator.clipboard?.writeText)navigator.clipboard.writeText(value).then(()=>{$('copy-room').textContent='コピー済み';}).catch(()=>{});});
$('select-copy-room').addEventListener('click',()=>{const value=$('select-room-code').textContent;if(navigator.clipboard?.writeText)navigator.clipboard.writeText(value).then(()=>{$('select-copy-room').textContent='コピー済み';}).catch(()=>{});});
$('online-bots').addEventListener('change',()=>{if(net.host)net.setBots($('online-bots').checked?Math.min(3,4-room.players.length):0);});
$('online-bots-select').addEventListener('change',()=>{if(net.host)net.setBots($('online-bots-select').checked?Math.min(3,4-room.players.length):0);});
$('online-start').addEventListener('click',()=>showOnlineSelect());
$('leave-room').addEventListener('click',()=>{net.leave();room={players:[],bots:0};$('lobby-box').classList.add('hidden');setStatus('オフライン');showScreen('title');});
async function connectAndCreate(){
 $('online-error').textContent='';
 try{await net.connect($('server-url').value.trim()||'ws://localhost:8787');net.create('Player');setStatus('サーバー接続中',true);}
 catch(e){$('online-error').textContent=e.message;}
}
async function connectAndJoin(){
 $('online-error').textContent='';
 try{await net.connect($('server-url').value.trim()||'ws://localhost:8787');net.join($('room-input').value.trim(),'Player');setStatus('サーバー接続中',true);}
 catch(e){$('online-error').textContent=e.message;}
}
function updateLobby(data){
 room={players:data.players||[],bots:data.bots||0,roomId:data.roomId};
 if(data.playerId){net.playerId=data.playerId;net.host=data.playerId===data.hostId;const me=room.players.find(p=>p.id===data.playerId);if(me)net.slot=me.slot;}
 $('room-code').textContent=data.roomId||'-----';$('lobby-box').classList.remove('hidden');
 const root=$('lobby-players');root.innerHTML='';
 for(let i=0;i<4;i++){
  const p=room.players.find(x=>x.slot===i),d=document.createElement('div');d.className='lobby-player';
  const s=document.createElement('strong');s.textContent=p?p.name:'空きスロット';
  const n=document.createElement('span');n.textContent=p?getCharacter(p.charId).name+(p.ready?' / READY':''):((net.host&&i>=room.players.length&&i<room.players.length+room.bots)?'CPU参加予定':'待機中');
  d.append(s,n);root.append(d);
 }
 $('online-bots').disabled=!net.host;$('online-bots').checked=net.host&&room.bots>0;$('online-bots-select-wrap').classList.toggle('hidden',!net.host);$('online-bots-select').checked=net.host&&room.bots>0;
 renderLobbyButton();
}
function renderLobbyButton(){
 $('online-start').textContent='ファイター選択へ';
 $('online-start').disabled=room.players.length<1;
 $('lobby-note').textContent=(room.players.length<2&&room.bots<1)?'友達の参加を待っています。':(net.host?'参加者がそろったらキャラクターを選び、準備完了を押してください。':'ホストとほかのプレイヤーの準備を待っています。');
}
net.addEventListener('created',e=>{net.roomId=e.detail.roomId;net.host=true;net.slot=0;updateLobby(e.detail);showOnlineSelect();});
net.addEventListener('joined',e=>{net.roomId=e.detail.roomId;net.slot=e.detail.slot;updateLobby(e.detail);showOnlineSelect();});
net.addEventListener('room',e=>updateLobby(e.detail));
net.addEventListener('error',e=>{$('online-error').textContent=e.detail.message;});
net.addEventListener('notice',e=>{$('lobby-note').textContent=e.detail.message;});
net.addEventListener('remote-input',e=>{remoteInputs[e.detail.slot]=e.detail.input||{};});
net.addEventListener('snapshot',e=>{if(!net.host&&running)applySnapshot(e.detail.snapshot);});
net.addEventListener('start',e=>{room={...room,players:e.detail.players||room.players,bots:e.detail.bots||0};if(mode==='online')beginOnlineMatch();});
net.addEventListener('disconnected',()=>{if(mode==='online'){$('online-error').textContent='サーバーとの接続が切れました。';setStatus('切断');}});
function showOnlineSelect(){
 $('select-room-line').classList.remove('hidden');$('select-room-code').textContent=room.roomId||net.roomId||'';
 const occupied=new Set(room.players.map(p=>p.slot));
 slots=room.players.map(p=>({slot:p.slot,kind:'online',level:0,charId:p.charId,variant:p.variant||0}));
 if(net.host){let remaining=room.bots;for(let i=0;i<4&&remaining>0;i++)if(!occupied.has(i)){slots.push({slot:i,kind:'cpu',level:5,charId:CHARACTERS[(i+4)%CHARACTERS.length].id,variant:i%4});remaining--;}}
 const selectable=slots.filter(s=>s.slot===net.slot||(net.host&&s.kind==='cpu'));
 renderFighterSelect(selectable,(slot)=>{if(slot.slot===localSlot)net.setCharacter(slot.charId,slot.variant||0);});$('online-bots-select-wrap').classList.toggle('hidden',!net.host);$('online-bots-select').checked=net.host&&room.bots>0;
 $('begin-match').textContent='準備完了';$('begin-match').disabled=false;showScreen('select');
}
function beginLocalMatch(config){mode='cpu';localConfig=config.map(x=>({...x}));localSlot=0;setupMatch(localConfig,false);}
function beginOnlineMatch(){
 mode='online';const players=room.players.map(p=>({slot:p.slot,kind:'online',level:0,charId:p.charId,variant:p.variant||0}));
 const used=new Set(players.map(p=>p.slot));let remaining=room.bots;
 for(let i=0;i<4&&remaining>0;i++)if(!used.has(i)){players.push({slot:i,kind:'cpu',level:5,charId:CHARACTERS[(i+4)%CHARACTERS.length].id,variant:i%4});used.add(i);remaining--;}
 localConfig=players;setupMatch(players,true);
}
function setupMatch(config,isOnline){
 slots=config.slice().sort((a,b)=>a.slot-b.slot);
 fighters=slots.map(s=>{const f=createFighter(s.slot,s.charId,s.kind,s.level);f.variant=s.variant||0;return f;});
 ais.clear();fighters.filter(f=>f.kind==='cpu').forEach(f=>ais.set(f.slot,createAI(f.level)));
 projectiles=[];effects=[];elapsed=0;winner=null;hitstop=0;running=true;paused=false;last=performance.now();snapshotTimer=0;remoteInputs={};
 showScreen('game');hideOverlay();$('match-label').textContent='3 STOCKS / LAST FIGHTER STANDING';setStatus(isOnline?'オンライン対戦中':'CPU戦',isOnline);requestAnimationFrame(loop);
}
function rectHit(f){
 const at=f.attack;if(!at||!at.life)return null;let x=f.x+f.facing*(at.reach*.42),y=f.y-12,w=at.reach,h=42;
 if(at.dir==='up'){x=f.x;y=f.y-42;w=54;h=68;}
 if(at.dir==='down'){x=f.x;y=f.y+20;w=62;h=46;}
 if(at.dir==='side')x=f.x+f.facing*(at.reach*.45);
 if(f.attack.kind==='special')x=f.x+f.facing*(at.reach*.38);
 return {x:x-w/2,y:y-h/2,w,h};
}
function overlaps(a,b){return a.x+a.w>b.x&&a.x<b.x+b.w&&a.y+a.h>b.y&&a.y<b.y+b.h;}
function hitDetection(){
 for(const f of fighters){
  if(!f.alive||!f.attack)continue;const r=rectHit(f);if(!r)continue;f.attack.hitSlots=f.attack.hitSlots||[];
  for(const t of fighters){
   if(t.slot===f.slot||!t.alive||f.attack.hitSlots.includes(t.slot))continue;
   const box={x:t.x-t.w/2,y:t.y-t.h/2,w:t.w,h:t.h};
   if(overlaps(r,box)){const n=applyHit(t,f.attack,f);if(n){f.attack.hitSlots.push(t.slot);t.lastHitBy=f.slot;effects.push({type:'ring',x:t.x,y:t.y-10,life:.26,maxLife:.26,color:getCharacter(f.charId).accent});renderer.shake=Math.max(renderer.shake,3);renderer.flash=.12;hitstop=Math.max(hitstop,.045);}}
  }
 }
 for(const p of projectiles){
  if(p.hit||p.owner===undefined)continue;
  for(const t of fighters){
   if(!t.alive||t.slot===p.owner||t.invul>0)continue;
   if(Math.hypot(t.x-p.x,t.y-12-p.y)<t.w/2+(p.r||10)){
    const owner=fighters.find(f=>f.slot===p.owner);
    if((t.charId==='rimuru'||t.charId==='chronos')&&t.shield>0){t.damage=Math.max(0,t.damage-(t.charId==='rimuru'?4:1));if(t.charId==='rimuru'){for(const enemy of fighters){if(enemy.alive&&enemy.slot!==t.slot&&Math.hypot(enemy.x-t.x,enemy.y-t.y)<118){applyHit(enemy,{damage:7,base:5,angle:.2},t);enemy.lastHitBy=t.slot;}}}else{for(const enemy of fighters)if(enemy.alive&&enemy.slot!==t.slot&&Math.hypot(enemy.x-t.x,enemy.y-t.y)<115)enemy.stun=Math.max(enemy.stun,.2);}p.hit=true;effects.push({type:'ring',x:t.x,y:t.y-10,life:.3,maxLife:.3,color:'#a6f5ff'});}
    else if(owner&&applyHit(t,p,owner)){
     t.lastHitBy=owner.slot;
     if(p.kind==='pull'){t.vx=Math.sign(owner.x-t.x)*430;t.vy=-95;}
     if(p.kind==='gravity'){t.vx*=.28;t.vy+=65;}
     if(p.kind==='grenade'){for(const enemy of fighters){if(enemy.alive&&enemy.slot!==t.slot&&enemy.slot!==owner.slot&&Math.hypot(enemy.x-p.x,enemy.y-p.y)<92){applyHit(enemy,{damage:7,base:6,angle:.45},owner);enemy.lastHitBy=owner.slot;}}}
     p.hit=true;effects.push({type:'ring',x:p.x,y:p.y,life:.35,maxLife:.35,color:p.color});hitstop=Math.max(hitstop,.035);
    }
    break;
   }
  }
 }
}
function updateWorld(dt){
 if(hitstop>0){hitstop=Math.max(0,hitstop-dt);return;}
 elapsed+=dt;const online=mode==='online',host=!online||net.host;
 if(host){
  for(const f of fighters){
   let input={};
   if(f.kind==='cpu')input=thinkAI(f,fighters,dt,ais.get(f.slot)||createAI(5));
   else if(f.slot===localSlot)input=readInput(f.slot);
   else input=remoteInputs[f.slot]||{};
   const spawn=updateFighter(f,input,dt,STAGE.platforms);
   if(spawn){spawn.x=spawn.x||f.x+f.facing*24;spawn.y=spawn.y||f.y-10;projectiles.push(spawn);}
   if(f.krTimer>0){f.krTimer-=dt;f.damage=Math.min(999,f.damage+dt*1.3);if(f.krTimer<=0)f.kr=0;}
  }
  hitDetection();
  for(const p of projectiles){
   if(p.kind==='homing'){
    const target=fighters.filter(f=>f.alive&&f.slot!==p.owner).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
    if(target){p.vx=clamp(p.vx+Math.sign(target.x-p.x)*520*dt,-440,440);p.vy=clamp(p.vy+Math.sign(target.y-12-p.y)*420*dt,-260,260);}
   }
   p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
   p.vy+=(p.kind==='thunder'||p.kind==='electric'?0:p.kind==='grenade'?560:30)*dt;
  }
  projectiles=projectiles.filter(p=>p.life>0&&!p.hit&&p.x>-150&&p.x<1110&&p.y>-180&&p.y<730);
  for(const f of fighters){
   if(f.alive&&(f.x<STAGE.blast.left||f.x>STAGE.blast.right||f.y<STAGE.blast.top||f.y>STAGE.blast.bottom)){
    const x=clamp(f.x,25,935),hitter=fighters.find(a=>a.slot===f.lastHitBy);
    if(respawnOrKO(f)){effects.push({type:'burst',x,y:270,life:.75,maxLife:.75,color:getCharacter(f.charId).light});renderer.shake=13;renderer.flash=.35;if(hitter&&hitter.slot!==f.slot)hitter.kos++;}
   }
  }
  const alive=fighters.filter(f=>f.stocks>0);
  if(fighters.length>1&&alive.length===1&&!winner){winner=alive[0];running=false;showResults();if(online&&net.host)net.sendSnapshot({elapsed,fighters:fighters.map(f=>({...f,prev:{}})),projectiles,effects,winner:winner.slot});}
  if(online&&net.host){snapshotTimer+=dt;if(snapshotTimer>.05){snapshotTimer=0;net.sendSnapshot({elapsed,fighters:fighters.map(f=>({...f,prev:{}})),projectiles,effects,winner:winner?.slot??null});}}
 }else net.sendInput(readInput(localSlot));
 effects.forEach(e=>e.life-=dt);effects=effects.filter(e=>e.life>0);
}
function applySnapshot(s){
 if(!s)return;elapsed=s.elapsed||elapsed;
 for(const src of s.fighters||[]){let f=fighters.find(x=>x.slot===src.slot);if(!f){f=createFighter(src.slot,src.charId,src.kind,src.level);fighters.push(f);}Object.assign(f,src);}
 projectiles=s.projectiles||[];effects=s.effects||[];
 if(s.winner!==null&&s.winner!==undefined&&!winner){winner=fighters.find(f=>f.slot===s.winner);if(winner){running=false;showResults();}}
}
function showResults(){
 const root=$('game-overlay');root.innerHTML='';const box=document.createElement('div');box.className='overlay-card';
 const h=document.createElement('h2');h.textContent=winner?'WINNER: '+getCharacter(winner.charId).name:'MATCH RESULT';box.append(h);
 const p=document.createElement('p');p.textContent=fighters.slice().sort((a,b)=>b.stocks-a.stocks||b.kos-a.kos).map((f,i)=>(i+1)+'位 '+getCharacter(f.charId).name+' / KO '+f.kos+' / 与ダメージ '+Math.floor(f.dealt)+' / 残機 '+f.stocks).join('　　');box.append(p);
 const actions=document.createElement('div');actions.className='overlay-actions';
 const again=document.createElement('button');again.className='primary';again.textContent='再戦';again.addEventListener('click',()=>{
  if(mode==='cpu'){beginLocalMatch(localConfig);}
  else{winner=null;net.ready();root.innerHTML='';const wait=document.createElement('div');wait.className='overlay-card';wait.textContent='全員の再戦準備を待っています…';root.append(wait);}
 });
 const back=document.createElement('button');back.className='secondary';back.textContent='タイトルへ';back.addEventListener('click',()=>{running=false;if(mode==='online')net.leave();hideOverlay();showScreen('title');setStatus('オフライン');});
 actions.append(again,back);box.append(actions);root.append(box);root.classList.remove('hidden');
}
function loop(now){
 if(!running)return;const dt=Math.min(.033,(now-last)/1000||.016);last=now;
 if(!paused)updateWorld(dt);
 renderer.draw(fighters,projectiles,effects,elapsed);
 $('match-clock').textContent=String(Math.floor(elapsed/60)).padStart(2,'0')+':'+String(Math.floor(elapsed%60)).padStart(2,'0');
 if(running)requestAnimationFrame(loop);
}
$('pause-match').addEventListener('click',()=>{
 if(mode==='online')return;paused=!paused;$('pause-match').textContent=paused?'再開':'一時停止';
 if(paused)showOverlay('PAUSE','一時停止中です。',[{label:'再開',primary:true,action:()=>{paused=false;hideOverlay();$('pause-match').textContent='一時停止';}}]);else hideOverlay();
});
$('quit-match').addEventListener('click',()=>{running=false;paused=false;if(mode==='online')net.leave();hideOverlay();showScreen('title');setStatus('オフライン');});
window.addEventListener('beforeunload',()=>net.leave());
showScreen('title');renderCpuSlots();setStatus('オフライン');
