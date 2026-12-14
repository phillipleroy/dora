const root=document.querySelector('.demo');
const control=root.querySelector('button');
const caption=root.querySelector('.demo-bar span');
const board=root.querySelector('.board');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const labels=['Move a task between days','Drag “Long run” to Thursday','Check it off when you’re done','One more task complete'];
const icons={play:'M3 1L13 7 3 13Z',pause:'M2 1H6V13H2ZM8 1H12V13H8Z',next:'M1 6H9L5 2L7 0L14 7L7 14L5 12L9 8H1Z'};
let resumeTick, active=[], paused=false, started=false, step=0;
function label(text,icon){
  control.querySelector('path').setAttribute('d',icons[icon]);
  control.lastChild.textContent=text;
}
function reset(){
  for(const a of active)a.cancel();
  active=[]; paused=false; step=0;
  board.querySelectorAll('.layer').forEach(el=>el.style.removeProperty('opacity'));
  caption.textContent=labels[0];
  label(reduce.matches?'Next step':started?'Replay':'Play demo',reduce.matches?'next':'play');
}
function animate(selector,frames){
  const a=root.querySelector(selector).animate(frames.map(([offset,props])=>({offset,easing:'cubic-bezier(.36,0,.2,1)',...props})),{duration:7900,fill:'both'});
  active.push(a);
  return a;
}
function play(){
  reset(); started=true;
  label('Pause','pause');
  const zoom=2.90;
  const focus={transform:'translateY(8%) scale('+zoom+')'},home={transform:'none'};
  const clock=animate('.board',[[0,home],[.09,home],[.23,focus],[.79,focus],[.94,home],[1,home]]);
  // The left half switches to the empty Wednesday as the card lifts.
  const half={clipPath:'inset(0 50% 0 0)'};
  animate('.moved',[[0,{opacity:0,...half}],[.319,{opacity:0,...half}],[.32,{opacity:1,...half}],[.529,{opacity:1,...half}],[.53,{opacity:1,clipPath:'inset(0 0% 0 0)'}],[1,{opacity:1}]]);
  const start={transform:'none'},lift={transform:'translateY(-1.3%) rotate(-2deg) scale(1.05)'},mid={transform:'translate(8%,1.4%) rotate(1deg) scale(1.05)'},end={transform:'translate(16.41%,7.86%)'};
  animate('.motion',[[0,{opacity:0}],[.318,{opacity:0,...start}],[.319,{opacity:1,...start}],[.36,lift],[.44,mid],[.53,{opacity:1,...end}],[.531,{opacity:0,...end}],[1,{opacity:0}]]);
  const at=(x,y,opacity=1)=>({left:x+'%',top:y+'%',opacity});
  animate('.pointer',[[0,at(46,52,0)],[.18,at(46,52,0)],[.29,at(42,40)],[.32,at(42,40)],[.36,at(42,38.7)],[.44,at(50,41.4)],[.53,at(58.41,47.86)],[.58,at(58.41,47.86)],[.66,at(52.25,47.5)],[.69,at(52.25,47.5)],[.76,at(54,52,0)],[1,at(54,52,0)]]);
  animate('.done',[[0,{opacity:0}],[.684,{opacity:0}],[.71,{opacity:1}],[1,{opacity:1}]]);
  animate('.pulse',[[0,{opacity:0}],[.685,{opacity:0,transform:'scale(.4)'}],[.7,{opacity:1,transform:'scale(.85)'}],[.76,{opacity:0,transform:'scale(2)'}],[1,{opacity:0}]]);
  function tick(){
    if(active[0]!==clock)return;
    const t=clock.currentTime/7900;
    const title=labels[t<.54?1:t<.71?2:3];
    if(caption.textContent!==title)caption.textContent=title;
    if(t>=1){label('Replay','play');return}
    if(!paused)requestAnimationFrame(tick);
  }
  clock.onfinish=()=>{if(active[0]===clock)label('Replay','play')};
  resumeTick=tick;
  tick();
}
control.onclick=()=>{
  started=true;
  if(reduce.matches){
    step=(step+1)%3;
    root.querySelector('.moved').style.opacity=Number(step>=1);
    root.querySelector('.done').style.opacity=Number(step===2);
    caption.textContent=[labels[0],'Moved to Thursday',labels[3]][step];
    label(step===2?'Reset':'Next step','next');return;
  }
  if(!active.length||active[0].playState==='finished'){play();return}
  paused=!paused;
  active.forEach(a=>paused?a.pause():a.play());
  label(paused?'Resume':'Pause',paused?'play':'pause');
  if(!paused)resumeTick();
};
reduce.addEventListener('change',reset);
Promise.all([...board.querySelectorAll('img')].map(img=>img.decode())).then(()=>{
  reset();control.hidden=false;
  const watch=new IntersectionObserver(([entry])=>{
    if(entry.intersectionRatio<.52)return;
    watch.disconnect();
    if(!started&&!reduce.matches)play();
  },{threshold:.52});
  watch.observe(board);
}).catch(()=>{});
