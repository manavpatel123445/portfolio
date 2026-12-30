(()=>{
const chapters=[
 ['frontend','React  /  JavaScript  /  CSS','I build web interfaces that fit the screen in front of you.','web','#ff6027'],
 ['backend','Node.js  /  Express  /  MongoDB','I connect each screen to the data it needs.','api','#65ecba'],
 ['mobile','Flutter  /  Dart','I build mobile apps that feel natural under your thumb.','phone','#87baff'],
 ['projects','Selected work  /  05','Try a course approval flow or find a recipe by ingredient.','desk','#bc9aff']
];
const q=s=>document.querySelector(s),motion=!matchMedia('(prefers-reduced-motion:reduce)').matches;
const clock=()=>$('ist').textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})+' IST';clock();setInterval(clock,15000);
$('theme8').onclick=()=>document.body.classList.toggle('day8');
$('call8').onclick=()=>$('book').click();
let active=-1;
function go(i){window.scrollTo({top:i>=4?$('film').offsetHeight:i*($('film').offsetHeight-innerHeight)/3,behavior:motion?'smooth':'instant'})}
chapters.forEach(([name,,,file],i)=>{
 let img=new Image();img.alt='';img.fetchPriority=i?'low':'high';img.src=file+'.webp';$('stills').append(img);
 let b=document.createElement('button');b.ariaLabel=name;b.onclick=()=>go(i);$('dots8').append(b)
});
$('next8').onclick=()=>go(active+1);
function draw(){
 $('up8').hidden=scrollY<Math.max(innerHeight,$('film').offsetHeight-innerHeight/2);document.body.classList.toggle('past8',scrollY>innerHeight*.5);
 if(choice!=='cinema')return;
 const range=$('film').offsetHeight-innerHeight,p=Math.max(0,Math.min(scrollY/range,1)),i=Math.round(p*3);
 if(i!==active){
 active=i;let [title,label,desc,,color]=chapters[i];
 $('word8').textContent=title;$('label8').textContent=label;$('line8').textContent=desc;
 $('count8').textContent='0'+(i+1)+' / 04';$('film').style.setProperty('--hot',color);
 [...$('dots8').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
 [...$('stills').children].forEach((b,j)=>b.style.opacity=j===i?1:0);
 if(motion)for(let n of ['word8','label8','line8'])$(n).animate([{filter:'blur(12px)',opacity:.2,transform:'translateY(20px)'},{filter:'none',opacity:1,transform:'none'}],{duration:650,easing:'cubic-bezier(.2,.8,.25,1)'})
 }
 $('pct8').textContent=String(Math.round(p*100)).padStart(3,'0')+'%';$('bar8').style.width=p*100+'%';
 if(motion)$('stills').children[i].style.transform='scale('+(1.1+(p*3-i)*.17)+')';
}
draw();addEventListener('scroll',draw,{passive:true});addEventListener('resize',draw);
if(motion)$('film').onpointermove=e=>$('stills').style.translate=(.5-e.clientX/innerWidth)*22+'px '+(.5-e.clientY/innerHeight)*16+'px';
const tools=[...document.querySelectorAll('.tool-group li')].map(li=>[li.querySelector('b').textContent,li.querySelector('small').textContent]);
q('.tape8 div').textContent=(tools.map(t=>t[0]).join('   ✳   ')+'   ✳   ').repeat(2);
tools.forEach(([name,detail],i)=>{
 let b=document.createElement('button');b.textContent=name;$('chips8').append(b);
 b.style.rotate=(i%2?-1:1)*(3+i%5)+'deg';
 b.onclick=()=>{for(let x of $('chips8').children)x.setAttribute('aria-pressed',x===b);$('detail8').textContent=name+'  —  '+detail};
 if(!i)b.click();
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);b.onclick();let r=b.getBoundingClientRect(),a=$('chips8').getBoundingClientRect(),x=parseFloat(b.style.left)||0,y=parseFloat(b.style.top)||0;
 b.onpointermove=m=>{b.style.left=x+Math.max(a.left-r.left,Math.min(a.right-r.right,m.clientX-e.clientX))+'px';b.style.top=y+Math.max(a.top-r.top,Math.min(a.bottom-r.bottom,m.clientY-e.clientY))+'px'};b.onlostpointercapture=()=>b.onpointermove=null}
});
addEventListener('resize',()=>{for(let b of $('chips8').children)b.style.left=b.style.top='0px'});
const filters=document.querySelectorAll('#filters8 button');
filters.forEach((b,i)=>b.onclick=()=>{filters.forEach(f=>f.setAttribute('aria-pressed',f===b));document.querySelectorAll('[data-group]').forEach(card=>card.hidden=i!==0&&!card.dataset.group.split(' ').includes(String(i)));q('.case.education').hidden=i>1;$('recipe').hidden=i===1||i===3});
$('brief8').onsubmit=e=>{e.preventDefault();location.href='mailto:manavrpatel12345@gmail.com?subject=Project%20brief&body='+encodeURIComponent([...new FormData(e.target)].map(([k,v])=>k+' — '+v).join('\n'))}
})();
