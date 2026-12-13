import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const fightingRoot=resolve(fileURLToPath(new URL('..',import.meta.url)));
const mime={
 '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
 '.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml',
 '.json':'application/json'
};
const server=createServer(async(req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  const requested=pathname==='/'?'index.html':pathname.replace(/^\/+/, '');
  const file=resolve(fightingRoot,requested);
  if(file!==fightingRoot&&!file.startsWith(fightingRoot+sep)){res.writeHead(403).end('Forbidden');return;}
  const body=await readFile(file);
  res.writeHead(200,{'content-type':mime[extname(file)]||'application/octet-stream','cache-control':'no-store'});
  res.end(body);
 }catch{
  res.writeHead(404,{'content-type':'text/plain; charset=utf-8'}).end('Not found');
 }
});
const listen=()=>new Promise(resolveListen=>server.listen(0,'127.0.0.1',()=>resolveListen(server.address().port)));
const port=await listen(),browser=await chromium.launch({headless:true});
const errors=[];
try{
 const page=await browser.newPage({viewport:{width:1440,height:960},deviceScaleFactor:1});
 page.on('pageerror',error=>errors.push(error.message));
 page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
 await page.goto('http://127.0.0.1:'+port+'/',{waitUntil:'networkidle'});
 assert.equal(await page.title(),'FIGHTING — All-Star Arena');
 await page.locator('[data-mode="options"]').click();
 assert.ok(await page.locator('#sound-volume').count(),'audio volume slider missing');
 assert.ok(await page.locator('#camera-shake').count(),'camera shake setting missing');
 await page.locator('#sound-volume').fill('63');
 await page.locator('#camera-shake').uncheck();
 await page.locator('#quality').selectOption('高');
 const presentationPrefs=await page.evaluate(()=>({
  volume:localStorage.getItem('fighting-volume'),
  shake:localStorage.getItem('fighting-camera-shake'),
  quality:localStorage.getItem('fighting-quality')
 }));
 assert.equal(presentationPrefs.volume,'0.63','master volume preference was not persisted');
 assert.equal(presentationPrefs.shake,'off','camera shake preference was not persisted');
 assert.equal(presentationPrefs.quality,'高','quality preference was not persisted');
 await page.locator('#screen-options [data-screen="title"]').click();
 await page.locator('[data-mode="versus"]').click();
 await page.locator('#setup-next').click();
 await page.waitForFunction(()=>document.querySelectorAll('#fighter-roster .fighter-card').length>0);
 assert.ok(await page.locator('#fighter-roster .fighter-card').count()>=70,'fighter select roster did not render');
 await page.locator('#select-next').click();
 await page.waitForFunction(()=>document.querySelectorAll('#stage-roster .stage-card').length>0);
 assert.equal(await page.locator('#stage-roster .stage-card').count(),78,'all stage select cards must render');
 await page.locator('#match-start').click();
 await page.waitForFunction(()=>document.querySelector('#screen-game')?.classList.contains('active'));
 await page.waitForTimeout(800);
 await page.keyboard.down('KeyD');await page.waitForTimeout(220);await page.keyboard.up('KeyD');
 await page.keyboard.press('KeyJ');await page.waitForTimeout(450);
 const frameStats=await page.locator('#arena').evaluate(canvas=>{
  const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
  let opaque=0,lit=0;const samples=new Set();
  for(let i=0;i<pixels.length;i+=4){
   if(pixels[i+3]>0)opaque++;
   if(pixels[i]+pixels[i+1]+pixels[i+2]>75)lit++;
   if(i%(4*113)===0)samples.add(pixels[i]+','+pixels[i+1]+','+pixels[i+2]);
  }
  return {opaque,lit,colors:samples.size};
 });
 assert.ok(frameStats.opaque>500000,'battle canvas remained mostly transparent');
 assert.ok(frameStats.lit>150000,'battle canvas did not draw a visible arena');
 assert.ok(frameStats.colors>80,'battle canvas lacks rendered color detail');
 const stageVisualCoverage=await page.evaluate(async()=>{
  const [{STAGES},{createMatch},{Renderer}]=await Promise.all([
   import('./src/catalog/stages.js'),import('./src/core/match.js'),import('./src/render/renderer.js')
  ]);
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=360;
  const renderer=new Renderer(canvas);renderer.setShakeEnabled(false);
  const signatures=new Set();
  for(const stage of STAGES){
   const match=createMatch({stageId:stage.id,players:[{slot:0,kind:'human',fighterId:'mario'}],rules:{mode:'ffa',stocks:3,time:0,items:'off',hazards:true}});
   renderer.draw(match);
   const data=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
   let signature='';
   for(let y=12;y<350;y+=19)for(let x=9;x<630;x+=23){const i=(y*canvas.width+x)*4;signature+=data[i]+','+data[i+1]+','+data[i+2]+';';}
   signatures.add(signature);
  }
  return {stages:STAGES.length,uniqueScenes:signatures.size};
 });
 assert.equal(stageVisualCoverage.stages,78,'all 78 stage scenes must be rendered in Chromium');
 assert.ok(stageVisualCoverage.uniqueScenes>=70,'stage renderer must produce distinct pixel output for at least 70 of 78 arenas');
 await page.screenshot({path:'/tmp/fighting-browser-smoke.png',fullPage:false});
 const liveRosterRender=await page.evaluate(async()=>{
  const [{FIGHTERS},{FighterSpriteRenderer,SPRITE_FRAME_STATES,spriteFrameActor}]=await Promise.all([
   import('./src/catalog/fighters.js'),import('./src/render/fighter-sprite.js')
  ]);
  const renderer=new FighterSpriteRenderer();let rendered=0,visible=0;
  for(const fighter of FIGHTERS){
   for(const state of SPRITE_FRAME_STATES){
    const actor=spriteFrameActor({id:fighter.id,variant:0,formId:'base'},state,16);
    renderer.renderBuffer(actor,actor.animClock||0);
    rendered++;
    if(rendered%79===0){
     const data=renderer.b.getImageData(0,0,renderer.buffer.width,renderer.buffer.height).data;
     for(let i=3;i<data.length;i+=4)if(data[i]>0)visible++;
    }
   }
  }
  return {fighters:FIGHTERS.length,states:SPRITE_FRAME_STATES.length,rendered,visible};
 });
 assert.equal(liveRosterRender.rendered,78*71,'Chromium must render every animation state for every fighter');
 assert.ok(liveRosterRender.visible>1000,'full-roster live animation rendering must produce visible character pixels');

 const poseFrameDiversity=await page.evaluate(async()=>{
  const [{FIGHTERS},{FighterSpriteRenderer,spriteFrameActor}]=await Promise.all([
   import('./src/catalog/fighters.js'),import('./src/render/fighter-sprite.js')
  ]);
  const renderer=new FighterSpriteRenderer();
  const states=['idle','walk','run','jump','fall','attack-jab','attack-jab2','attack-jab3','attack-ftilt','attack-fsmash','attack-usmash','attack-nair','attack-fair','attack-uair','special-neutral','special-side','special-up','special-down','taunt-side','victory'];
  const samples=[0,8,16,24],fingerprint=canvas=>{
   const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
   let hash=2166136261;
   for(let i=0;i<pixels.length;i+=4){hash^=pixels[i];hash=Math.imul(hash,16777619);hash^=pixels[i+1];hash=Math.imul(hash,16777619);hash^=pixels[i+2];hash=Math.imul(hash,16777619);hash^=pixels[i+3];hash=Math.imul(hash,16777619);}
   return hash>>>0;
  };
  let tested=0,changing=0,uniqueSamples=0;const idleShapes=new Set(),smashShapes=new Set();
  for(const fighter of FIGHTERS){
   for(const state of states){
    const hashes=new Set();
    for(const sample of samples){
     const actor=spriteFrameActor({id:fighter.id,variant:0,formId:'base'},state,sample);
     renderer.renderBuffer(actor,actor.animClock||0);
     const frameHash=fingerprint(renderer.buffer);hashes.add(frameHash);
     if(sample===16&&state==='idle')idleShapes.add(frameHash);
     if(sample===16&&state==='attack-fsmash')smashShapes.add(frameHash);
    }
    tested++;uniqueSamples+=hashes.size;
    if(hashes.size>=2)changing++;
   }
  }
  return {fighters:FIGHTERS.length,states:states.length,tested,changing,uniqueSamples,idleShapes:idleShapes.size,smashShapes:smashShapes.size};
 });
 assert.equal(poseFrameDiversity.tested,78*20,'Chromium must sample every key animation family for every fighter');
 assert.ok(poseFrameDiversity.changing>=78*18,'at least eighteen animation families per fighter must visibly change between keyframes');
 assert.ok(poseFrameDiversity.uniqueSamples>=78*20*2,'rendered animation samples must not collapse into static poses');

 assert.ok(poseFrameDiversity.idleShapes>=72,'at least 72 fighters must have individually distinguishable idle silhouettes');
 assert.ok(poseFrameDiversity.smashShapes>=72,'at least 72 fighters must have individually distinguishable smash silhouettes');


 const liveMoveCoverage=await page.evaluate(async()=>{
  const [{FIGHTERS},{STAGES}]=await Promise.all([import('./src/catalog/fighters.js'),import('./src/catalog/stages.js')]);
  const {createMatch,updateMatch}=await import('./src/core/match.js');
  let specials=0,projectiles=0,finalSmashes=0;
  for(const def of FIGHTERS){
   for(const direction of ['neutral','side','up','down']){
    const state=createMatch({stageId:STAGES[0].id,players:[{slot:0,fighterId:def.id,kind:'human'}],rules:{stocks:3,time:0,mode:'free-for-all',items:'off'}});
    const fighter=state.players[0];fighter.introTimer=0;fighter.prev={};fighter.specialCd=0;fighter.attackCd=0;
    const input={special:true,...(direction==='side'?{right:true}:direction==='up'?{up:true}:direction==='down'?{down:true}:{})};
    updateMatch(state,{0:input},1/60);
    if(fighter.specialMoveName)specials++;
    if(state.projectiles.some(p=>p.owner===0)){projectiles++;const shot=state.projectiles.find(p=>p.owner===0);if(!shot.trajectory||!Number.isFinite(shot.pathPhase))throw new Error(def.id+' '+direction+' lost its move-specific trajectory');}
   }
   const state=createMatch({stageId:STAGES[0].id,players:[{slot:0,fighterId:def.id,kind:'human'}],rules:{stocks:3,time:0,mode:'free-for-all',items:'off'}});
   const fighter=state.players[0];fighter.introTimer=0;fighter.prev={};fighter.fsMeter=100;
   updateMatch(state,{0:{finalSmash:true}},1/60);
   if(state.projectiles.some(p=>p.kind==='final-smash'&&p.fighterId===def.id))finalSmashes++;
  }
  return {specials,projectiles,finalSmashes};
 });
 assert.equal(liveMoveCoverage.specials,312,'Chromium must execute all 312 directional special moves');
 assert.ok(liveMoveCoverage.projectiles>=100,'Chromium must simulate projectile-producing specials across the full roster');
 assert.equal(liveMoveCoverage.finalSmashes,78,'Chromium must execute every fighter Final Smash');
 await page.goto('http://127.0.0.1:'+port+'/animation-lab.html',{waitUntil:'networkidle'});
 await page.waitForFunction(()=>document.querySelectorAll('#grid .card').length===78);
 await page.waitForTimeout(700);
 const rosterPixels=await page.locator('#grid .card canvas').evaluateAll(canvases=>canvases.map(canvas=>{
  const data=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
  let visible=0;for(let i=3;i<data.length;i+=4)if(data[i]>0)visible++;
  return visible;
 }));
 assert.equal(rosterPixels.length,78,'animation lab must preview all 78 fighters');
 assert.ok(rosterPixels.every(visible=>visible>80),'every fighter must have a visible rendered portrait in the lab');
 await page.locator('#search').fill('マリオ');
 await page.waitForFunction(()=>document.querySelectorAll('#grid .card').length>=1);
 assert.ok(await page.locator('#saveAtlas').count(),'animation lab must expose full work-sheet export');
 await page.locator('#saveAtlas').click();
 await page.waitForFunction(()=>{
  const status=document.querySelector('#atlasStatus')?.textContent||'';
  return status.includes('作成完了')||status.includes('生成エラー');
 },null,{timeout:45000});
 const atlasStatusText=await page.locator('#atlasStatus').textContent();
 assert.ok(atlasStatusText.includes('作成完了'),'full atlas generation failed: '+atlasStatusText);
 const atlasDownloadPromise=page.waitForEvent('download',{timeout:30000});
 await page.locator('#saveAtlas').click();
 const atlasDownload=await atlasDownloadPromise;
 const atlasWorkPath='/tmp/'+atlasDownload.suggestedFilename();
 await atlasDownload.saveAs(atlasWorkPath);
 const {readFile:readAtlasPng}=await import('node:fs/promises');
 const atlasBytes=await readAtlasPng(atlasWorkPath);
 assert.equal(atlasBytes.readUInt32BE(16),2304,'animation lab work sheet must be 32 native 72-pixel cells wide');
 assert.equal(atlasBytes.readUInt32BE(20),6532,'animation lab work sheet must contain all 71 native 92-pixel animation rows');
 await page.goto('http://127.0.0.1:'+port+'/cel-editor.html',{waitUntil:'networkidle'});
 await page.locator('#fighter').selectOption('mario');
 await page.locator('#state').selectOption('idle');
 assert.ok(await page.locator('#onionSkin').count(),'cel editor lacks onion-skin frame tracing');
 await page.locator('#onionSkin').click();
 assert.equal(await page.locator('#onionSkin').getAttribute('aria-pressed'),'false','onion skin must be switchable off');
 await page.locator('#onionSkin').click();
 assert.equal(await page.locator('#onionSkin').getAttribute('aria-pressed'),'true','onion skin must be switchable on');
 assert.ok(await page.locator('#importSheet').count(),'cel editor lacks 32-frame PNG import');
 assert.ok(await page.locator('#exportModule').count(),'cel editor lacks bundled asset export');
 const pngUrl=await page.evaluate(()=>{
  const c=document.createElement('canvas');c.width=72*32;c.height=92;
  const x=c.getContext('2d');
  for(let i=0;i<32;i++){x.fillStyle='rgb('+((i*37)%255)+','+((i*71)%255)+','+((i*113)%255)+')';x.fillRect(i*72,0,72,92);}
  return c.toDataURL('image/png');
 });
 const png=Buffer.from(pngUrl.split(',')[1],'base64');
 await page.locator('#sheetFile').setInputFiles({name:'32-frame-test.png',mimeType:'image/png',buffer:png});
 await page.waitForFunction(()=>document.querySelector('#status')?.textContent.includes('32コマを一括登録'));
 const savedFrames=await page.evaluate(()=>{
  const data=JSON.parse(localStorage.getItem('fighting-handdrawn-cels-v1')||'{}');
  return Object.keys(data.mario?.idle||{}).length;
 });
 assert.equal(savedFrames,32,'all 32 PNG cells must be saved as independent cels');
 const savedId=await page.evaluate(()=>document.querySelector('#fighter').value);
 const savedState=await page.evaluate(()=>document.querySelector('#state').value);
 assert.equal(savedId,'mario','cel import should target the selected fighter');
 assert.equal(savedState,'idle','cel import should target the selected animation state');
 const atlasUrl=await page.evaluate(()=>{
  const c=document.createElement('canvas');c.width=2304;c.height=92*71;
  const x=c.getContext('2d');
  for(let row=0;row<71;row++){x.fillStyle='rgb('+((row*37+90)%255)+','+((row*71+45)%255)+','+((row*113+20)%255)+')';x.fillRect(0,row*92,72,92);}
  return c.toDataURL('image/png');
 });
 const atlasPng=Buffer.from(atlasUrl.split(',')[1],'base64');
 await page.locator('#atlasFile').setInputFiles({name:'full-fighter-atlas.png',mimeType:'image/png',buffer:atlasPng});
 await page.waitForFunction(()=>document.querySelector('#status')?.textContent.includes('2,272コマを読み込みました'));
 const bundledAtlases=await page.evaluate(()=>JSON.parse(localStorage.getItem('fighting-handdrawn-atlases-v1')||'{}'));
 assert.ok(bundledAtlases.mario?.startsWith('data:image/png;base64,'),'complete fighter atlas must be stored as one compact PNG asset');
 const progressText=await page.locator('#progressText').textContent();
 assert.ok(progressText.includes('2,272 / 177,216'),'all-roster authored-frame progress must count the imported complete fighter atlas');
 const atlasDraw=await page.evaluate(async()=>{
  localStorage.setItem('fighting-handdrawn-cels-v1','{}');
  localStorage.setItem('fighting-handdrawn-cels-revision',String(Date.now()));
  const {FighterSpriteRenderer}=await import('./src/render/fighter-sprite.js');
  const renderer=new FighterSpriteRenderer(),canvas=document.createElement('canvas');canvas.width=72;canvas.height=92;
  const ctx=canvas.getContext('2d');
  renderer.drawAuthoredAtlasFrame(ctx,{id:'mario'},'idle',0,0,0,72,92);
  const image=renderer.authoredAtlasImages.get('mario');
  await image.decode();
  const drawn=renderer.drawAuthoredAtlasFrame(ctx,{id:'mario'},'idle',0,0,0,72,92);
  const pixel=ctx.getImageData(4,4,1,1).data;
  return {drawn,color:[pixel[0],pixel[1],pixel[2]],size:[image.naturalWidth,image.naturalHeight]};
 });
 assert.equal(atlasDraw.drawn,true,'live renderer must crop a single authored frame from the full fighter atlas');
 assert.deepEqual(atlasDraw.size,[2304,6532],'full fighter atlas must use the exact native 72×92, 32×71 frame layout');
 assert.ok(atlasDraw.color[0]>40,'the imported frame pixels must be visible after atlas drawing');
 const downloadPromise=page.waitForEvent('download');
 await page.locator('#exportModule').click();
 const download=await downloadPromise;
 const assetPath='/tmp/'+download.suggestedFilename();
 await download.saveAs(assetPath);
 const { readFile:readExport }=await import('node:fs/promises');
 const moduleSource=await readExport(assetPath,'utf8');
 assert.ok(moduleSource.includes('HAND_DRAWN_CEL_ASSETS'),'bundle export is not a JS asset module');
 assert.ok(moduleSource.includes('mario'),'bundle export lost character cels');
 const exportedModule=await import('data:text/javascript;base64,'+Buffer.from(moduleSource).toString('base64'));
 assert.equal(Object.keys(exportedModule.HAND_DRAWN_CEL_ASSETS.cels.mario.idle).length,32,'exported JS module must be loadable and preserve all separate cels');
 assert.ok(exportedModule.HAND_DRAWN_CEL_ASSETS.atlases.mario?.startsWith('data:image/png;base64,'),'exported JS module must bundle the complete fighter atlas too');
 assert.equal(errors.length,0,'browser reported runtime errors: '+errors.join(' | '));
 console.log('Browser QA passed: 78-stage picker, fighter select, full battle boot, live keyboard input, visible canvas render, 32-cel PNG import, full 2,272-frame atlas import/render/export and distributable JS asset export.');
}finally{
 await browser.close();
 await new Promise(resolveClose=>server.close(resolveClose));
}
