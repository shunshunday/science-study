import {CHARACTERS} from './data/characters.js';
export const $=id=>document.getElementById(id);
export function showScreen(name){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));$('screen-'+name)?.classList.add('active');}
export function renderCpuSlots(){
 const root=$('cpu-slots');root.innerHTML='';
 for(let i=1;i<4;i++){
  const wrap=document.createElement('div');wrap.className='slot-card';
  const title=document.createElement('h3');title.textContent='PLAYER '+(i+1)+' / CPUスロット';wrap.append(title);
  const row=document.createElement('div');row.className='slot-fields';
  const active=document.createElement('label');active.className='toggle-line';const check=document.createElement('input');check.type='checkbox';check.id='cpu-active-'+i;check.checked=i===1;active.append(check,document.createTextNode(' CPUを参加させる'));
  const level=document.createElement('select');level.id='cpu-level-'+i;level.className='select-input';for(let n=1;n<=9;n++){const o=document.createElement('option');o.value=n;o.textContent='CPU Lv.'+n;o.selected=n===5;level.append(o);}
  row.append(active,level);wrap.append(row);root.append(wrap);
 }
}
export function renderFighterSelect(slots,onChoose){
 const root=$('fighter-select-grid');root.innerHTML='';
 slots.forEach(slot=>{
  const group=document.createElement('div');group.className='select-player';
  const head=document.createElement('h3');head.textContent='PLAYER '+(slot.slot+1)+(slot.kind==='cpu'?' / CPU Lv.'+slot.level:' / '+(slot.kind==='online'?'ONLINE':'YOU'));group.append(head);
  const variantRow=document.createElement('label');variantRow.className='variant-row';variantRow.append(document.createTextNode('カラー：'));
  const variant=document.createElement('select');for(let n=0;n<4;n++){const o=document.createElement('option');o.value=n;o.textContent=['TYPE A','TYPE B','TYPE C','TYPE D'][n];o.selected=(slot.variant||0)===n;variant.append(o);}
  variant.addEventListener('change',()=>{slot.variant=Number(variant.value);onChoose?.(slot,slot.charId);});variantRow.append(variant);group.append(variantRow);
  const cards=document.createElement('div');cards.className='fighter-card-row';
  CHARACTERS.forEach(ch=>{
   const btn=document.createElement('button');btn.className='fighter-card'+(ch.id===slot.charId?' selected':'');btn.type='button';
   const sw=document.createElement('div');sw.className='swatch';sw.style.background='linear-gradient(90deg,'+ch.color+','+ch.accent+')';
   const strong=document.createElement('strong');strong.textContent=ch.name;
   const small=document.createElement('small');small.textContent='N '+ch.specials.neutral+' / 横 '+ch.specials.side+' / 上 '+ch.specials.up+' / 下 '+ch.specials.down;
   btn.append(sw,strong,small);btn.addEventListener('click',()=>{slot.charId=ch.id;cards.querySelectorAll('.fighter-card').forEach(b=>b.classList.remove('selected'));btn.classList.add('selected');onChoose?.(slot,ch.id);});
   cards.append(btn);
  });
  group.append(cards);root.append(group);
 });
 $('select-summary').textContent=slots.length+'人参加 / キャラクターとカラーを選択してください';
}
export function readCpuConfig(){
 const slots=[{slot:0,kind:'human',level:0,charId:'sans',variant:0}];
 for(let i=1;i<4;i++){if($('cpu-active-'+i)?.checked)slots.push({slot:i,kind:'cpu',level:Number($('cpu-level-'+i).value)||5,charId:CHARACTERS[i].id,variant:i%4});}
 return slots;
}
export function makeOverlay(title,body,buttons=[]){
 const box=document.createElement('div');box.className='overlay-card';
 const h=document.createElement('h2');h.textContent=title;const p=document.createElement('p');p.textContent=body;box.append(h,p);
 const actions=document.createElement('div');actions.className='overlay-actions';
 buttons.forEach(b=>{const btn=document.createElement('button');btn.className=b.primary?'primary':'secondary';btn.textContent=b.label;btn.addEventListener('click',b.action);actions.append(btn);});
 box.append(actions);return box;
}