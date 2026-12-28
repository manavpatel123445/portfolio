(()=>{
const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],clamp=x=>Math.min(1,Math.max(0,x));
const root=q('.journey'),pitch=q('.pitch'),product=q('.product'),frames=[pitch,...all('.narrative>div')],mobile=matchMedia('(max-width:760px)'),still=matchMedia('(prefers-reduced-motion:reduce),(max-height:680px)');
for(const b of all('.bloom'))for(let j=0;j<9;j++){let i=document.createElement('i');i.style.setProperty('--angle',j*20+'deg');b.append(i)}
q('#bookAgain').onclick=()=>q('#book').click();
const obs=new IntersectionObserver(items=>items.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown7');obs.unobserve(e.target)}}),{threshold:.07});
all('.case-info,.case .lesson,.case-demo,.milestones article,.tool-group,.section-heading,.about-layout,.contact-info,.experience').forEach(n=>{n.classList.add('reveal7');if(n.closest('.case'))n.style.setProperty('--shift',n.matches('.case-info')?'24px':'-24px');obs.observe(n)});
const data=[['Teacher','My courses','Course published','Available to students','✓'],['Teacher','Course editor','Draft saved','Ready for review','✎'],['Admin','Review queue','Approval pending','Review requested','…'],['Student','Course catalog','Course published','Available to students','✓']];
let current=-1,queued=false;
const links=all('#navlinks a').map(a=>[a,q(a.hash)]);
function update(){
 queued=false;document.documentElement.style.setProperty('--read',clamp(scrollY/(document.documentElement.scrollHeight-innerHeight)));
 let active=links.filter(([a,n])=>n.getBoundingClientRect().top<innerHeight*.4).sort((a,b)=>a[1].getBoundingClientRect().top-b[1].getBoundingClientRect().top).pop();
 links.forEach(l=>l[0].classList.toggle('current7',l===active));
 if(!document.body.classList.contains('clients'))return;
 if(still.matches){current=-1;frames.forEach(f=>{f.inert=false;f.removeAttribute('style')});return}
 const r=root.getBoundingClientRect(),d=clamp(((mobile.matches?65:86)-r.top)/(r.height-q('.pin').offsetHeight))*3.25;
 const step=Math.min(3,Math.floor(d+.5));
 frames.forEach((f,i)=>{let delta=i===3?Math.max(0,i-d):i-d;const off=clamp((Math.abs(delta)-.21)/.29);f.style.opacity=step===i?1-off*.32:0;f.style.transform='translateY('+Math.sign(delta)*off*38+'px)';f.inert=step!==i;f.style.pointerEvents=step===i?'auto':'none'});
 if(current!==step){current=step;['#actor','.previewtitle','#status7','#desc7','#check7'].forEach((s,i)=>q(s).textContent=data[step][i]);all('.track7 i').forEach((el,i)=>el.classList.toggle('on',step===i));q('.notice').animate([{opacity:0,scale:'.88'},{opacity:1,scale:'1'}],{duration:300})}
 const lerp=arr=>{let i=Math.min(2,Math.floor(d));return arr[i]+(arr[i+1]-arr[i])*clamp(d-i)};
 q('.desktop').style.transform='translateX('+lerp([0,11,9,-4])+'%) rotate('+lerp([-7,1,-3,-10])+'deg) scale('+lerp([1,1.1,1,.86])+')';
 q('.handset').style.transform='translate('+lerp([0,30,14,-83])+'%,'+lerp([0,18,10,-6])+'%) rotate('+lerp([9,15,6,0])+'deg) scale('+lerp([1,.75,.8,1.34])+')';
 q('.notice').style.transform='translate('+lerp([0,12,22,-14])+'%,'+lerp([0,-15,-145,0])+'%)';q('.backplate').style.transform='rotate('+(-13+d*42)+'deg)';
}
function sync(){if(!queued){queued=true;requestAnimationFrame(update)}}
addEventListener('scroll',sync,{passive:true});addEventListener('resize',sync);still.addEventListener('change',sync);update()
})();
