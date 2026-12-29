import {T,box,ball,cyl,cone,top,group,tag,live,at,cl,ez,lerp,back,rng,mesh} from './kit.js';
export default function(){const w=new T.Group(),R=rng(11),add=(m,x,y,z)=>{at(m,x,y,z);w.add(m);return m};
  const cream='#fff3e6',glow='#ffd98a',dark='#5b3f8f',H=4;
  // street
  add(box(16,1.1,13,'#e9d5cf',.16),0,-.55,0);add(top(15.6,12.6,'#f4e4dc',40),0,.012,0);add(box(16,.06,2.6,'#6b5b8a',.02),0,.02,4.75);for(let i=0;i<7;i++)add(box(1.1,.03,.14,'#fff',.01),-6.9+i*2.3,.065,4.75);
  for(let i=0;i<6;i++)add(box(.34,.03,2.2,'#fff',.01),2.1+i*.58-1.45,.07,4.75);
  const win=(x,y,z,ry=0,s=1)=>{const g=group(box(.86*s,1.08*s,.1,cream,.03),at(box(.64*s,.86*s,.12,R()>.36?glow:dark,.03),0,0,.02));g.rotation.y=ry;add(g,x,y,z);return g};
  // the two houses you run on
  const house=(x0,x1,c,roof)=>{const W=x1-x0,x=(x0+x1)/2,z=.9,D=4.6;add(box(W,H,D,c,.1),x,H/2,z);add(box(W+.3,.36,D+.3,cream,.09),x,H-.05,z);add(box(W-.1,.12,D-.1,roof,.03),x,H+.14,z);add(top(W-.2,D-.2,roof,22),x,H+.205,z);
    for(let y=0;y<2;y++)for(let k=0;k<3;k++)win(x-1.6+k*1.6,1.25+y*1.65,z+D/2+.03);
    const door=group(box(1.1,1.5,.12,'#7a4be0',.05),at(ball(.07,glow,8,6),.34,-.05,.1));add(door,x-1.6,.76,z+D/2+.08);
    const aw=new T.Group();for(let i=0;i<6;i++){const q=box(.3,.09,.9,i%2?'#ff6a4d':'#fff',.03);q.position.set(i*.3-.75,0,.36);q.rotation.x=.42;aw.add(q)}add(aw,x-1.6,1.82,z+D/2+.05);return x};
  house(-7.4,-1.3,'#ef8a5f','#35bfae');house(1.6,7.4,'#e2638f','#ffd46b');
  for(const x of[-1.27,1.57])for(let k=0;k<2;k++)win(x+(x<0?.03:-.03),2.6,.1+k*1.7,x<0?Math.PI/2:-Math.PI/2,.9);
  // the part of the roof that makes the first jump short
  const more=live(group(box(1.4,.36,4.86,cream,.09),at(box(1.38,.14,4.46,'#35bfae',.04),0,.17,0),at(box(1.2,.5,4.3,'#ef8a5f',.08),0,-.4,0),at(box(.18,1.7,.18,cream,.04),.2,-1.1,1.6),at(box(.18,1.7,.18,cream,.04),.2,-1.1,-1.6)),'more');tag(more,'player');add(more,-.55,H-.03,.9);
  // things on the roofs
  const vent=()=>{const g=group(at(box(1.1,.85,1,'#ece6f6',.1),0,.42,0),at(cyl(.32,.36,.16,'#ff6a4d'),0,.92,0));for(let i=0;i<3;i++)g.add(at(box(.8,.07,.06,'#8d7bb8',.02),0,.24+i*.18,.51));return g};
  add(vent(),-6.3,H+.2,-.5);add(vent(),6.4,H+.2,2.3);
  const chim=group(at(box(.9,1.5,.9,'#c8503f',.05),0,.75,0),at(box(1.12,.24,1.12,cream,.06),0,1.55,0),at(cyl(.2,.24,.3,'#8a3a35'),0,1.8,0));add(chim,4.6,H+.2,-.7);
  const sky=group(at(box(1.5,.3,1.1,cream,.06),0,.15,0),at(box(1.2,.1,.8,'#8fd8f0',.04),0,.33,0));add(sky,-3.6,H+.2,2.3);
  for(const[x,z]of[[-4.6,-.9],[2.6,2.6]]){const p=group(at(box(1.2,.34,.5,'#a4623f',.05),0,.17,0));for(let i=0;i<4;i++)p.add(at(ball(.19+R()*.07,i%2?'#4fbf6b':'#ff7fa3',10,8),-.42+i*.28,.46,0));add(p,x,H+.2,z)}
  // the city behind
  const city=[[-6.3,2.9,8.2,'#7a63d8'],[-3.1,2.9,10.4,'#f2a65e'],[.1,3,7.4,'#5fb8d6'],[3.3,2.9,11.4,'#9a6be0'],[6.4,2.8,8.8,'#f58a78']];
  city.forEach(([x,W,h,c],i)=>{const z=-3.9,D=3.6;add(box(W,h,D,c,.1),x,h/2,z);add(box(W+.28,.34,D+.28,cream,.08),x,h+.1,z);add(top(W-.2,D-.2,'#f7e6dc',8),x,h+.28,z);for(let y=0;y<Math.floor((h-4.6)/1.5)+0;y++)for(let k=0;k<2;k++)win(x-.62+k*1.24,h-1.15-y*1.5,z+D/2+.03,0,.92);
    if(i!==2)for(let y=0;y<Math.floor((h-1)/1.5);y++)if(i===4)for(let k=0;k<2;k++)win(x+W/2+.03,h-1.15-y*1.5,z-.7+k*1.4,Math.PI/2,.92)});
  const tank=group(at(cyl(.85,.85,1.3,'#d4744f'),0,1.35,0),at(cone(1,.7,'#8a3a35',14),0,2.35,0));for(const[a,b]of[[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]])tank.add(at(box(.12,.8,.12,'#7a4a3f',.02),a,.4,b));add(tank,-3.1,10.7,-3.9);
  add(group(at(box(.1,2.2,.1,'#5b3f8f',.02),0,1.1,0),at(ball(.17,'#ff6a4d',10,8),0,2.3,0)),4,11.7,-4.5);add(vent(),2.7,11.7,-3.4);
  // the shop sign
  const sign=tag(group(at(box(.16,1.4,.16,dark,.03),-1,.6,0),at(box(.16,1.4,.16,dark,.03),1,.6,0),at(box(3.1,1.9,.3,'#ff6a4d',.12),0,2.1,0),at(box(2.76,1.56,.34,cream,.1),0,2.1,.03)),'shop');const cn=cyl(.52,.52,.16,'#ffb52e',24);cn.rotation.x=Math.PI/2;at(cn,-.62,2.1,.24);const ci=cyl(.32,.32,.2,'#ffe08a',20);ci.rotation.x=Math.PI/2;at(ci,-.62,2.1,.24);sign.add(cn,ci,at(box(1.1,.24,.12,'#7a4be0',.05),.62,2.38,.24),at(box(.8,.24,.12,'#35bfae',.05),.47,1.94,.24));add(sign,.1,7.6,-3.1);
  // street life
  const tree=(x,z,s=1)=>{const g=group(at(cyl(.12,.16,.9,'#8a5a3a',8),0,.45,0),at(ball(.62,'#4fbf6b',14,10),0,1.3,0),at(ball(.44,'#6fd27f',12,9),.3,1.65,.12));g.scale.setScalar(s);add(g,x,0,z)};tree(-7.2,3.6);tree(-.1,3.75,.9);tree(7.3,3.6,1.1);tree(-7,6,.8);
  for(const x of[-3.9,4]){add(group(at(cyl(.07,.1,2.3,dark,8),0,1.15,0),at(box(.8,.1,.12,dark,.03),.3,2.3,0),at(ball(.17,'#ffe9b0',10,8),.62,2.2,0)),x,0,6.05)}
  const car=(c)=>{const g=group(at(box(2.1,.5,1.05,c,.16),0,.48,0),at(box(1.15,.46,.92,'#3a2f5e',.14),-.08,.9,0),at(box(.95,.1,.8,c,.05),-.08,1.14,0));for(const x of[-.66,.66])for(const z of[-.5,.5]){const q=cyl(.25,.25,.18,'#2b2240',14);q.rotation.x=Math.PI/2;g.add(at(q,x,.25,z))}for(const z of[-.32,.32])g.add(at(box(.06,.14,.24,'#fff3c4',.02),1.05,.52,z));return g};
  add(car('#35bfae'),-5,.06,5.2);const c2=car('#fff');c2.rotation.y=Math.PI;add(c2,5.3,.06,4.2);
  for(const[x,y,z,s]of[[-7.4,12.2,-3.2,.9],[7.4,12.8,-3.6,.75]]){const c=group(ball(1,'#fff',14,10),at(ball(.75,'#fff',12,9),1.05,-.12,.1),at(ball(.65,'#fff',12,9),-1,-.16,0));c.scale.set(s,s*.62,s);add(c,x,y,z)}
  // coins
  const Y=x=>{const a=-1.5,b=2.9;return x>a&&x<b?4*((x-a)/(b-a))*(1-(x-a)/(b-a))*2:0};for(const x of[-5.4,-4.5,-3.6,-.9,0,.7,1.4,2.3,3.9,4.8,5.7]){const o=cyl(.36,.36,.12,'#ffb52e',22);o.rotation.x=Math.PI/2;const i=cyl(.23,.23,.16,'#ffe08a',18);i.rotation.x=Math.PI/2;for(const q of[o,i]){const h=new T.Group();h.add(q);tag(h,'coin');add(h,x,H+1.25+Y(x),1.1)}}
  // the runner
  const skin='#f6b890',hood='#ff5a3c',pants='#45319a',man=live(new T.Group(),'man');w.add(man);const turn=new T.Group();turn.rotation.y=-Math.PI/2;man.add(turn);tag(man,'player');
  const hips=live(group(at(box(.8,.94,.56,hood,.2),0,.5,0),at(box(.62,.68,.34,'#35bfae',.12),0,.56,.4),at(box(.64,.2,.36,'#ffd46b',.07),0,.78,.41)),'hips');turn.add(hips);
  const cap=mesh(new T.SphereGeometry(.47,20,12,0,7,0,1.75),'#432033');cap.rotation.x=.35;const head=live(group(ball(.42,skin,20,14),cap,at(ball(.12,'#ffd46b',10,8),-.44,-.02,0),at(ball(.12,'#ffd46b',10,8),.44,-.02,0)),'head');const band=mesh(new T.TorusGeometry(.44,.05,8,28),'#fff');band.rotation.x=1.35;band.position.y=.04;head.add(band);head.position.y=1.32;hips.add(head);
  const limb=(n,c1,c2,W,a,b,foot)=>{const u=live(group(at(box(W,a,W,c1,W/2.3),0,-a/2+.05,0)),n),lo=live(group(at(box(W*.94,b,W*.94,c2,W/2.4),0,-b/2+.05,0)),n+'b');lo.position.y=-a+.1;if(foot)lo.add(at(box(W*1.2,.2,.5,'#fff',.08),0,-b+.02,-.1));else lo.add(at(ball(W*.55,skin,10,8),0,-b+.02,0));u.add(lo);u.lo=lo;return u};
  const legs=[-.2,.2].map((x,i)=>{const g=limb('leg'+i,pants,pants,.3,.52,.5,true);g.position.set(x,.1,0);hips.add(g);return g}),arms=[-.5,.5].map((x,i)=>{const g=limb('arm'+i,hood,hood,.23,.42,.4);g.position.set(x,.84,0);hips.add(g);return g});
  const dust=[0,1,2,3].map(i=>{const p=live(ball(.22,'#fff',10,8),'dust'+i);w.add(p);return p});
  const base=H+.22+.98;
  const pose=(x,{fall=0,size=1}={})=>{const y=fall?0:Y(x),air=y>.03||fall,ph=x*2.05;man.position.set(x,base+y+(air?0:Math.abs(Math.sin(ph))*.12)-fall*fall*5.2,1.1);man.scale.setScalar(Math.max(.001,size)*1.12);man.rotation.set(0,0,air?-.08-fall*1.5:-.13);
    legs.forEach((a,i)=>{const p=ph+i*Math.PI;a.rotation.x=air?(i?-.95:.75):Math.sin(p);a.lo.rotation.x=air?(i?-1.2:-.5):-Math.max(0,Math.cos(p))*1.5-.15});
    arms.forEach((a,i)=>{const p=ph+(1-i)*Math.PI;a.rotation.x=air?-2.5+(fall?Math.sin(fall*18)*.6:0):Math.sin(p)*1.05;a.rotation.z=(i?1:-1)*(air?.55:.16);a.lo.rotation.x=air?.3:1.35});hips.rotation.y=air?0:Math.sin(ph)*.12;
    dust.forEach((p,i)=>{const back=.35+i*.55,X=x-back,on=!fall&&Y(X)<.03&&X>-6.9&&size>.9&&Y(x)<.6;p.position.set(X,H+.4+back*.22,1.1+(i%2?.25:-.2));p.scale.setScalar(on?.35+i*.3:.001)})};
  const run=k=>{const x=lerp(-6.5,6.5,k);pose(x,{size:ez(k/.05)*ez((1-k)/.05)})};
  const roof=k=>{more.position.x=lerp(-2.05,-.55,back(k))};
  const story=t=>{roof((t-.44)/.13);if(t<.42){const k=t/.42,x=lerp(-6.5,-1.2,ez(Math.min(1,k/.62)*.5)*2);if(k<.62)pose(lerp(-6.5,-1.25,k/.62),{size:ez(k/.05)});else{const f=(k-.62)/.38;pose(-1.25+f*1.5,{fall:f,size:1-ez((f-.72)/.28)})}}else if(t<.6)pose(-6.5,{size:0});else run((t-.6)/.4)};
  return{root:w,clips:[{name:'story',sec:4,pose:story},{name:'play',sec:3.4,pose:k=>{roof(1);run(k)}}],still:()=>{roof(1);run(.56)}}}
