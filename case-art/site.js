'use strict';
(()=>{
const el=s=>document.querySelector(s), list=s=>Array.from(document.querySelectorAll(s));
const copy=el('#copy'), address=el('link[rel="canonical"]').href, message=el('#message');
let timer=0;
copy.hidden=false;
copy.addEventListener('click',async()=>{
 let ok=false;
 try{await navigator.clipboard.writeText(address);ok=true}catch{
 const f=document.createElement('textarea'); f.value=address;f.readOnly=true;document.body.append(f);f.select();
 try{ok=document.execCommand('copy')}catch{}f.remove();copy.focus({preventScroll:true});
 }
 if(!ok){window.prompt('复制本项目链接',address);return}
 clearTimeout(timer);message.textContent='已复制项目链接';timer=setTimeout(()=>message.textContent='',1800);
});
const gallery=list('.enlarge'),view=el('#viewer'),pane=el('#pane'),full=el('#full'),mag=el('#magnify');
if(gallery.length && typeof view.showModal==='function'){
 let i=0, big=false;
 function size(keep=false,point=null){
  const w=pane.clientWidth,h=pane.clientHeight;
  const image=gallery[i].querySelector('img'),iw=Number(image.getAttribute('width')),ih=Number(image.getAttribute('height'));
  const scale=Math.min(w/iw,h/ih,1.32);
  const z=big?Math.max(scale*2.1,Math.min(1,scale*4)):scale;
  full.style.width=Math.ceil(iw*z)+'px';full.style.height=Math.ceil(ih*z)+'px';
  pane.classList.toggle('large',big);
  mag.textContent=big?'适应窗口':'放大';
  mag.setAttribute('aria-pressed',String(big));
  if(!keep){pane.scrollLeft=point?(point[0]*full.offsetWidth-w/2):(pane.scrollWidth-w)/2;
   pane.scrollTop=point?(point[1]*full.offsetHeight-h/2):(pane.scrollHeight-h)/2}
 }
 function show(index){
  i=(index+gallery.length)%gallery.length;big=false;
  const a=gallery[i];full.alt=a.querySelector('img').alt;full.src=a.href;
  el('#caption').textContent=full.alt;el('#count').textContent=String(i+1).padStart(2,'0')+' / '+String(gallery.length).padStart(2,'0');
  if(!view.open)view.showModal();
  size();
 }
 gallery.forEach((a,k)=>a.addEventListener('click',ev=>{
  if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
  ev.preventDefault();show(k);
 }));
 el('#dismiss').addEventListener('click',()=>view.close());
 el('#prev').addEventListener('click',()=>show(i-1));el('#next').addEventListener('click',()=>show(i+1));
 mag.addEventListener('click',()=>{big=!big;size()});
 full.addEventListener('click',ev=>{let rect=full.getBoundingClientRect();big=!big;size(false,big?[(ev.clientX-rect.x)/rect.width,(ev.clientY-rect.y)/rect.height]:null)});
 view.addEventListener('keydown',ev=>{if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){ev.preventDefault();show(i+(ev.key==='ArrowLeft'?-1:1))}});
 pane.addEventListener('click',ev=>{if(ev.target===pane&&!big)view.close()});
 window.addEventListener('resize',()=>{if(view.open)size(true)});
}
const player=el('#feature');
if(!player)return;
const catalog=list('.option'),shots=list('.shot');
let current=0,version=0;
function cueText(){
 const cues=[...shots[current].querySelectorAll('button')];
 const now=player.currentTime||0;
 const active=cues.filter(n=>+n.dataset.ss<=now+.02).pop();
 for (const n of cues)n.setAttribute('aria-pressed',String(n===active));
}
function play(){
 const rev=version;
 player.play().catch(err=>{if(rev===version&&err.name!=='AbortError'){
  message.textContent='可用播放控件或「单独播放」观看';clearTimeout(timer);timer=setTimeout(()=>message.textContent='',3200)
 }});
}
function choose(index){
 const a=catalog[index];
 if(current!==index){
  version++;player.pause();current=index;
  player.poster=a.querySelector('img').src;
  player.setAttribute('aria-label',a.querySelector('b').textContent);player.src=a.href;
  player.load();
  catalog.forEach((node,j)=>{node.setAttribute('aria-current',String(index===j));shots[j].hidden=j!==index});
  cueText();
 }else if(player.ended){player.currentTime=0}
 play();
 const rect=player.getBoundingClientRect();
 if(rect.top<0||rect.bottom>innerHeight) player.scrollIntoView({block:'start'});
}
catalog.forEach((item,n)=>item.addEventListener('click',ev=>{
 if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
 ev.preventDefault();choose(n)
}));
list('.cues button').forEach(button=>button.addEventListener('click',()=>{
 const rev=version;
 const seek=()=>{if(version===rev)player.currentTime=+button.dataset.ss};
 if(player.readyState<1)player.addEventListener('loadedmetadata',seek,{once:true});else seek();
 play();
}));
for (const evt of ['timeupdate','seeked','loadedmetadata'])player.addEventListener(evt,cueText);
cueText();
})();
