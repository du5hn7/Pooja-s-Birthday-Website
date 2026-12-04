const pages=[...document.querySelectorAll('.screen')];
const count=document.querySelector('#count'),progress=document.querySelector('#progress'),caption=document.querySelector('#caption');
let page=0,turning=false;
function go(next){
  if(turning)return;
  const target=Math.max(0,Math.min(pages.length-1,next));if(target===page)return;
  turning=true;const old=pages[page],fresh=pages[target];
  old.classList.add('leaving');
  window.setTimeout(()=>{
    old.classList.remove('active','leaving');page=target;fresh.classList.add('active','entering');
    count.textContent=`${String(page+1).padStart(2,'0')} / 07`;progress.style.width=`${(page+1)/7*100}%`;caption.textContent=fresh.dataset.name;
    document.querySelector('#prev').disabled=page===0;document.querySelector('#next').disabled=page===6;
    window.setTimeout(()=>{fresh.classList.remove('entering');turning=false;if(page===4)initScratch()},720);
  },220);
}
document.querySelector('#prev').onclick=()=>go(page-1);document.querySelector('#next').onclick=()=>go(page+1);
function bindOpen(el,fn){el.addEventListener('click',fn);el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}})}
bindOpen(document.querySelector('#coverArt'),()=>go(1));
bindOpen(document.querySelector('#letterPage'),()=>go(3));
bindOpen(document.querySelector('#envelopeArt'),()=>{document.querySelector('#envelopeArt').classList.add('opening');go(2)});

// Memory photos begin covered. Each paper tab peels away independently on click.
document.querySelectorAll('.memory-cover').forEach((cover,i)=>cover.addEventListener('click',()=>{cover.classList.add('revealed');cover.setAttribute('aria-label',`Memory ${i+1} revealed`)}));

// Scratch-to-reveal interaction.
const cv=document.querySelector('#scratch');let ctx,ready=false,drag=false;
function initScratch(){const r=cv.getBoundingClientRect();if(!r.width)return;const d=window.devicePixelRatio||1;cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);ctx=cv.getContext('2d');ctx.setTransform(d,0,0,d,0,0);const g=ctx.createLinearGradient(0,0,r.width,r.height);g.addColorStop(0,'#f5d45d');g.addColorStop(.5,'#d99b20');g.addColorStop(1,'#a96a12');ctx.globalCompositeOperation='source-over';ctx.fillStyle=g;ctx.fillRect(0,0,r.width,r.height);ctx.fillStyle='#fff1b4';ctx.font='10px monospace';ctx.textAlign='center';ctx.fillText('SCRATCH HERE ✧',r.width/2,r.height/2);ctx.globalCompositeOperation='destination-out';cv.style.opacity=1;cv.style.pointerEvents='auto';ready=true}
function erase(e){const r=cv.getBoundingClientRect();ctx.beginPath();ctx.arc(e.clientX-r.left,e.clientY-r.top,18,0,Math.PI*2);ctx.fill()}
cv.addEventListener('pointerdown',e=>{drag=true;cv.setPointerCapture(e.pointerId);erase(e)});cv.addEventListener('pointermove',e=>{if(drag)erase(e)});cv.addEventListener('pointerup',()=>{drag=false;if(!ready)return;const d=ctx.getImageData(0,0,cv.width,cv.height).data;let clear=0;for(let i=3;i<d.length;i+=4)if(d[i]===0)clear++;if(clear/(cv.width*cv.height)>.43){cv.style.transition='opacity .7s';cv.style.opacity=0;setTimeout(()=>cv.style.pointerEvents='none',750)}});

// Song titles start their matching local audio file. The vinyl toggles the current track.
const player=document.querySelector('#musicPlayer');let currentTrack='';
const songFiles={khushiyan:'assets/music/khushiyan.mp3','meri-zindagi-hai-tu':'assets/music/meri-zindagi-hai-tu.mp3','tu-hi-hai':'assets/music/tu-hi-hai.mp3','timro-pratiksa':'assets/music/timro-pratiksa.mp3',zhol:'assets/music/zhol.mp3','chahta-dil-tumko':'assets/music/chahta-dil-tumko.mp3'};
function playSong(key){const src=songFiles[key];if(!src)return;if(currentTrack!==key){currentTrack=key;player.src=src}player.play().catch(()=>{});}
document.querySelectorAll('[data-song]').forEach(el=>el.addEventListener('click',()=>playSong(el.dataset.song)));
document.querySelector('#recordToggle').addEventListener('click',()=>{if(!currentTrack){playSong('khushiyan');return}if(player.paused)player.play().catch(()=>{});else player.pause()});

// Candle blow: gust animation, extinguished flames, twin party poppers and falling confetti.
let celebrated=false;
function partyBurst(){const layer=document.querySelector('#partyLayer');layer.innerHTML='';const colors=['#c51f45','#f6c85f','#4c8dba','#f18b9d','#6c9b6a','#f7e8cf','#8d4d69'];
  for(let i=0;i<92;i++){const p=document.createElement('i');p.className='confetti-piece'+(i%5===0?' circle':i%7===0?' streamer':'');p.style.left=(Math.random()*100)+'%';p.style.background=colors[i%colors.length];p.style.setProperty('--dur',(2.1+Math.random()*2.2)+'s');p.style.setProperty('--delay',(Math.random()*.55)+'s');p.style.setProperty('--drift',((Math.random()-.5)*180)+'px');p.style.setProperty('--rot',(Math.random()*180)+'deg');layer.appendChild(p)}
  ['left','right'].forEach(side=>{const pop=document.createElement('span');pop.className=`popper ${side} burst`;pop.textContent='🎉';layer.appendChild(pop)});
}
document.querySelector('#blowButton').addEventListener('click',()=>{if(celebrated)return;celebrated=true;document.querySelector('#blowGust').classList.add('active');document.querySelector('#flames').classList.add('out');partyBurst();setTimeout(()=>document.querySelector('#wishMessage').classList.add('show'),450)});
window.addEventListener('resize',()=>{if(page===4)initScratch()});
count.textContent='01 / 07';progress.style.width=`${100/7}%`;caption.textContent=pages[0].dataset.name;document.querySelector('#prev').disabled=true;document.querySelector('#next').disabled=false;
