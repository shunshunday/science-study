import {fighter} from './catalog/fighters.js';
import {visual} from './render/fighter-visuals.js';

const patterns={
 menu:[[540,.035,0,.06,'triangle']],
 intro:[[220,.09,170,.08,'sine'],[420,.12,230,.07,'triangle']],
 taunt:[[380,.07,150,.07,'triangle'],[560,.1,-90,.05,'sine']],
 land:[[155,.045,-55,.09,'triangle']],
 ledge:[[480,.05,120,.08,'sine'],[660,.07,-150,.04,'triangle']],
 respawn:[[250,.12,260,.06,'sine'],[610,.18,220,.07,'triangle']],
 throw:[[180,.07,210,.08,'square'],[360,.11,-120,.06,'triangle']],
 pummel:[[120,.045,60,.06,'square']],
 downed:[[90,.1,-40,.1,'sawtooth']],
 jump:[[320,.07,90,.1,'triangle']],
 attack:[[190,.055,-55,.08,'square']],
 smash:[[125,.12,110,.16,'sawtooth'],[420,.045,-160,.12,'triangle']],
 special:[[260,.1,340,.13,'sawtooth'],[620,.12,-260,.1,'triangle']],
 guard:[[470,.06,-90,.06,'sine']],
 dodge:[[240,.055,180,.08,'triangle']],
 grab:[[180,.08,60,.1,'square']],
 hit:[[110,.08,-45,.12,'triangle']],
 ko:[[170,.12,-115,.17,'sawtooth'],[75,.18,-30,.1,'sine']],
 ready:[[430,.1,240,.08,'triangle'],[720,.16,-90,.1,'sine']],
 win:[[520,.1,180,.07,'triangle'],[690,.12,220,.08,'triangle'],[880,.2,0,.1,'sine']]
};
const timbres={
 blade:{pitch:1.08,wave:'triangle',layerWave:'sawtooth',layerRatio:1.78,layerLevel:.24},
 cannon:{pitch:1.24,wave:'sawtooth',layerWave:'square',layerRatio:.54,layerLevel:.3},
 arcane:{pitch:1.15,wave:'sine',layerWave:'triangle',layerRatio:2.12,layerLevel:.22},
 heavy:{pitch:.76,wave:'square',layerWave:'sine',layerRatio:.48,layerLevel:.3},
 brawler:{pitch:.91,wave:'triangle',layerWave:'sine',layerRatio:.66,layerLevel:.2},
 organic:{pitch:1,wave:'sine',layerWave:'triangle',layerRatio:1.55,layerLevel:.18},
 speed:{pitch:1.22,wave:'triangle',layerWave:'sine',layerRatio:2.05,layerLevel:.18},
 tech:{pitch:1.16,wave:'sawtooth',layerWave:'square',layerRatio:1.42,layerLevel:.24}
};
export function soundTimbreFor(signature){
 const [id='',move='']=String(signature||'').split(':');
 const def=fighter(id),v=visual(id),prop=String(v?.prop||'').toLowerCase();
 let kind='organic';
 if(/sword|blade|katana|rapier|saber/.test(prop))kind='blade';
 else if(/cannon|blaster|gun|bow|arrow|missile|rifle/.test(prop)||def.archetype==='gunner')kind='cannon';
 else if(/staff|magic|wand|crystal|orb|spell/.test(prop)||['zoner','support'].includes(def.archetype))kind='arcane';
 else if(/hammer|rock|shell|armor|fist|club/.test(prop)||def.archetype==='heavy')kind='heavy';
 else if(['brawler','beast'].includes(def.archetype))kind='brawler';
 else if(['rush','aerial'].includes(def.archetype))kind='speed';
 else if(['engineer','trickster'].includes(def.archetype))kind='tech';
 const hash=value=>String(value).split('').reduce((n,ch)=>(Math.imul(n,31)+ch.charCodeAt(0))>>>0,0);
 const fighterSeed=hash(id),moveSeed=hash(move),seed=hash(id+':'+move);
 const base=timbres[kind],movePitch=move.includes('smash')?1.04:move.includes('air')?1.08:move.includes('special')?1.12:move.includes('throw')?1.06:1;
 const fighterPitch=.91+((fighterSeed>>>3)%19)*.01;
 const personalLayerRatio=.86+((fighterSeed>>>9)%23)*.012;
 const personalLayerLevel=Math.min(.42,Math.max(.12,base.layerLevel*(.82+((fighterSeed>>>15)%13)*.035)));
 return {
  ...base,kind,
  pitch:base.pitch*movePitch*fighterPitch*(.985+(moveSeed%5)*.007),
  layerRatio:base.layerRatio*personalLayerRatio,
  layerLevel:personalLayerLevel,
  phase:(fighterSeed>>>5)%7,
  texture:(seed>>>5)%3
 };
}
export class SoundBank{
 constructor(){
  this.context=null;
  this.master=null;
  this.muted=localStorage.getItem('fighting-sound')==='off';
  this.volume=Math.max(0,Math.min(1,Number(localStorage.getItem('fighting-volume')??.22)));
 }
 setMuted(value){
  this.muted=!!value;
  localStorage.setItem('fighting-sound',this.muted?'off':'on');
  if(this.master)this.master.gain.setTargetAtTime(this.muted?0:this.volume,this.context.currentTime,.025);
 }
 setVolume(value){
  this.volume=Math.max(0,Math.min(1,Number(value)||0));
  localStorage.setItem('fighting-volume',String(this.volume));
  if(this.master)this.master.gain.setTargetAtTime(this.muted?0:this.volume,this.context.currentTime,.025);
 }
 unlock(){
  if(this.muted)return;
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  if(!this.context){
   this.context=new Audio();
   this.master=this.context.createGain();
   this.master.gain.value=this.muted?0:this.volume;
   this.master.connect(this.context.destination);
  }
  if(this.context.state==='suspended')this.context.resume().catch(()=>{});
 }
 play(name,intensity=1,signature=''){
  if(this.muted)return;
  this.unlock();
  if(!this.context||!this.master)return;
  const recipe=patterns[name];if(!recipe)return;
  let seed=0;for(let i=0;i<String(signature).length;i++)seed=(Math.imul(seed,31)+String(signature).charCodeAt(i))>>>0;
  const timbre=soundTimbreFor(signature),pitch=timbre.pitch,texture=timbre.texture,now=this.context.currentTime;
  const amp=Math.max(.15,Math.min(1,intensity));
  for(const [index,[frequency,duration,slide,volume,wave]] of recipe.entries()){
   const start=now+index*.035+(timbre.phase||0)*.0015,osc=this.context.createOscillator(),gain=this.context.createGain();
   const selectedWave=['attack','smash','special','throw','hit'].includes(name)?timbre.wave:wave;
   osc.type=texture===0?selectedWave:texture===1&&selectedWave==='triangle'?'sine':texture===2&&selectedWave==='sine'?'triangle':selectedWave;
   osc.frequency.setValueAtTime(Math.max(35,frequency*pitch),start);
   osc.frequency.exponentialRampToValueAtTime(Math.max(35,(frequency+slide)*pitch),start+duration);
   gain.gain.setValueAtTime(.0001,start);
   gain.gain.linearRampToValueAtTime(Math.max(.0001,volume*amp),start+.008);
   gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
   osc.connect(gain);gain.connect(this.master);
   osc.start(start);osc.stop(start+duration+.015);
   if(['attack','smash','special','throw','hit'].includes(name)&&timbre.layerLevel>.0){
    const overtone=this.context.createOscillator(),layerGain=this.context.createGain();
    overtone.type=timbre.layerWave;overtone.frequency.setValueAtTime(Math.max(35,frequency*pitch*timbre.layerRatio),start);
    overtone.frequency.exponentialRampToValueAtTime(Math.max(35,(frequency+slide)*pitch*timbre.layerRatio),start+duration*.72);
    layerGain.gain.setValueAtTime(.0001,start);layerGain.gain.linearRampToValueAtTime(volume*amp*timbre.layerLevel,start+.01);
    layerGain.gain.exponentialRampToValueAtTime(.0001,start+duration*.75);
    overtone.connect(layerGain);layerGain.connect(this.master);overtone.start(start);overtone.stop(start+duration*.78);
   }
  }
 }
}
