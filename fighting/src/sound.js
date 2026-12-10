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
export class SoundBank{
 constructor(){
  this.context=null;
  this.master=null;
  this.muted=localStorage.getItem('fighting-sound')==='off';
 }
 setMuted(value){
  this.muted=!!value;
  localStorage.setItem('fighting-sound',this.muted?'off':'on');
  if(this.master)this.master.gain.setTargetAtTime(this.muted?0:.22,this.context.currentTime,.025);
 }
 unlock(){
  if(this.muted)return;
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  if(!this.context){
   this.context=new Audio();
   this.master=this.context.createGain();
   this.master.gain.value=.22;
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
  const pitch=.93+(seed%15)*.01,texture=(seed>>>5)%3,now=this.context.currentTime;
  const amp=Math.max(.15,Math.min(1,intensity));
  for(const [index,[frequency,duration,slide,volume,wave]] of recipe.entries()){
   const start=now+index*.035,osc=this.context.createOscillator(),gain=this.context.createGain();
   osc.type=texture===0?wave:texture===1&&wave==='triangle'?'sine':texture===2&&wave==='sine'?'triangle':wave;
   osc.frequency.setValueAtTime(Math.max(35,frequency*pitch),start);
   osc.frequency.exponentialRampToValueAtTime(Math.max(35,(frequency+slide)*pitch),start+duration);
   gain.gain.setValueAtTime(.0001,start);
   gain.gain.linearRampToValueAtTime(Math.max(.0001,volume*amp),start+.008);
   gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
   osc.connect(gain);gain.connect(this.master);
   osc.start(start);osc.stop(start+duration+.015);
  }
 }
}
