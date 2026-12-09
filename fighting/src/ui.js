export const $=id=>document.getElementById(id);
export function screen(name){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));$('screen-'+name)?.classList.add('active');}
export function toast(message){const old=document.querySelector('.toast');old?.remove();const el=document.createElement('div');el.className='toast';el.textContent=message;document.body.append(el);setTimeout(()=>el.remove(),2200);}
