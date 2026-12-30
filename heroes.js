const options5=['minimal','creative','clients','motionHero'];
const choice=options5[Number(new URLSearchParams(location.search).get('hero'))-1]||'cinema';
document.body.classList.remove('cinema');document.body.classList.add(choice);document.querySelector('.journey').hidden=choice!=='clients';
options5.forEach(id=>document.getElementById(id).hidden=id!==choice);
const reduce5=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el5=id=>document.getElementById(id);
el5('book').onclick=()=>{
 const date=new Date();el5('when').min=new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16);
 el5('zone').value=Intl.DateTimeFormat().resolvedOptions().timeZone;el5('booking').showModal()
};
el5('cancelCall').onclick=()=>el5('booking').close();
el5('callform').onsubmit=e=>{
 e.preventDefault();
 const date=new Date(el5('when').value);
 if(date<=new Date()){el5('when').setCustomValidity('Choose a future time.');el5('when').reportValidity();return}
 const body=['Hi Manav,','Could we book a call on '+date.toLocaleString()+' ('+el5('zone').value+')?',el5('brief').value,'Please confirm if that works for you.'].join('\n\n');
 el5('fallback').hidden=false;
 location.href='mailto:manavrpatel12345@gmail.com?subject=Project%20call%20request&body='+encodeURIComponent(body)
};
el5('when').oninput=()=>el5('when').setCustomValidity('');
if(choice==='minimal'){
 const roles=['Full-stack','Frontend','Backend','Mobile'];let idx=0,pos=10,erase=true,enabled=!reduce5,timer;
 function type(){if(!enabled)return;pos+=erase?-1:1;el5('typeRole').textContent=roles[idx].slice(0,pos);let delay=erase?55:95;if(pos===0){idx=(idx+1)%roles.length;erase=false}else if(pos===roles[idx].length){delay=2000;erase=true}timer=setTimeout(type,delay)}
 const sync=()=>{clearTimeout(timer);el5('typing').textContent=enabled?'Pause typing':'Play typing';if(enabled)timer=setTimeout(type,1800);else{pos=roles[idx].length;erase=true;el5('typeRole').textContent=roles[idx]}};
 el5('typing').onclick=()=>{enabled=!enabled;sync()};sync()
}
if(choice==='creative'){
 document.querySelector('.study .flower').innerHTML=document.querySelector('.lesson .flower').innerHTML;
 const slides=[...document.querySelectorAll('.cover5')],buttons=[...document.querySelectorAll('[data-slide]')];let index=0,auto=!reduce5,interval;
 function display(i){index=i;slides.forEach((s,n)=>{s.hidden=n!==index;buttons[n].setAttribute('aria-pressed',n===index)})}
 function start(){clearInterval(interval);el5('cycle').textContent=auto?'Pause':'Play';if(auto)interval=setInterval(()=>{if(!document.querySelector('#covers').matches(':hover,:focus-within'))display((index+1)%3)},4500)}
 buttons.forEach((b,i)=>b.onclick=()=>{auto=false;display(i);start()});el5('cycle').onclick=()=>{auto=!auto;start()};display(0);start()
}
if(choice==='motionHero'){
 const header=document.querySelector('.header'),hero=el5('motionHero'),shapes=document.querySelectorAll('.scene5 i');let x=0,y=0;
 function move(){header.classList.toggle('shown',hero.getBoundingClientRect().bottom<=1);if(reduce5)return;shapes.forEach((s,i)=>{s.style.setProperty('--x',x*(i+1)*22+'px');s.style.setProperty('--y',y*(i+1)*20+'px');s.style.transform='translateY('+Math.min(scrollY,innerHeight)*(.1+.12*i)+'px)'})}
 hero.onpointermove=e=>{x=e.clientX/innerWidth-.5;y=e.clientY/innerHeight-.5;move()};addEventListener('scroll',move,{passive:true});move()
}
