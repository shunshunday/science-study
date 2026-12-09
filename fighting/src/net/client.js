export class NetworkClient extends EventTarget{
 constructor(){super();this.ws=null;this.roomId='';this.playerId='';this.slot=-1;this.host=false;this.connected=false;}
 connect(url){return new Promise((resolve,reject)=>{
  try{this.ws=new WebSocket(url);}catch(e){reject(e);return;}
  const timer=setTimeout(()=>{this.ws?.close();reject(new Error('接続タイムアウト'));},7000);
  this.ws.addEventListener('open',()=>{clearTimeout(timer);this.connected=true;resolve();});
  this.ws.addEventListener('message',e=>{let m;try{m=JSON.parse(e.data);}catch{return;}if(m.playerId)this.playerId=m.playerId;this.dispatchEvent(new CustomEvent(m.type,{detail:m}));});
  this.ws.addEventListener('close',()=>{this.connected=false;this.dispatchEvent(new Event('disconnected'));});
  this.ws.addEventListener('error',()=>{clearTimeout(timer);reject(new Error('サーバーに接続できません'));});
 });}
 send(type,data={}){if(this.ws?.readyState===WebSocket.OPEN)this.ws.send(JSON.stringify({type,...data}));}
 create(name='Player'){this.send('create',{name});}
 join(roomId,name='Player'){this.send('join',{roomId,name});}
 setCharacter(charId,variant=0){this.send('character',{charId,variant});}
 setBots(count){this.send('bots',{count});}
 ready(){this.send('ready');}
 start(){this.send('start');}
 sendInput(input){this.send('input',{input});}
 sendSnapshot(snapshot){this.send('snapshot',{snapshot});}
 leave(){this.send('leave');this.ws?.close();this.roomId='';this.playerId='';this.slot=-1;this.host=false;}
}