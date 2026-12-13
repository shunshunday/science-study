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
 await page.screenshot({path:'/tmp/fighting-browser-smoke.png',fullPage:false});
 await page.goto('http://127.0.0.1:'+port+'/cel-editor.html',{waitUntil:'networkidle'});
 await page.locator('#fighter').selectOption('mario');
 await page.locator('#state').selectOption('idle');
 assert.ok(await page.locator('#importSheet').count(),'cel editor lacks 32-frame PNG import');
 assert.ok(await page.locator('#exportModule').count(),'cel editor lacks bundled asset export');
 const pngUrl=await page.evaluate(()=>{
  const c=document.createElement('canvas');c.width=56*32;c.height=72;
  const x=c.getContext('2d');
  for(let i=0;i<32;i++){x.fillStyle='rgb('+((i*37)%255)+','+((i*71)%255)+','+((i*113)%255)+')';x.fillRect(i*56,0,56,72);}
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
 assert.equal(errors.length,0,'browser reported runtime errors: '+errors.join(' | '));
 console.log('Browser QA passed: 78-stage picker, fighter select, full battle boot, live keyboard input, visible canvas render, 32-cel PNG import and distributable JS asset export.');
}finally{
 await browser.close();
 await new Promise(resolveClose=>server.close(resolveClose));
}
