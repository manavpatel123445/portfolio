import {T,box,ball,cyl,cone,top,group,tag,live,at,cl,ez,lerp,back,rng,mesh,flat} from './kit.js';
export default function(){const w=new T.Group(),R=rng(4),add=(m,x,y,z)=>{at(m,x,y,z);w.add(m);return m},cream='#fff6ea';
  add(box(16,1.1,14,'#2ea893',.18),0,-.55,0);add(top(15.6,13.6,'#54cfae',40),0,.012,0);
  const N=6,P=1.5,bx=-1.6,bz=.5,S=N*P;
  // the board
  add(box(S+1.3,1,S+1.3,'#ffffff',.26),bx,.5,bz);add(box(S+.8,.3,S+.8,'#ff7fa3',.12),bx,.98,bz);add(box(S+.25,.24,S+.25,'#1f8f86',.06),bx,1.06,bz);
  const X=c=>bx+(c-(N-1)/2)*P,Z=r=>bz+(r-(N-1)/2)*P,Yb=1.22;
  for(let r=0;r<N;r++)for(let c=0;c<N;c++)add(box(P-.12,.14,P-.12,(r+c)%2?'#2fb3a4':'#3cc4b2',.06),X(c),1.2,Z(r));
  const leaf=(s=1)=>{const l=ball(.2*s,'#3aa655',8,6);l.scale.set(1.5,.35,.8);l.rotation.z=.35;return l};
  const F=[()=>group(at(ball(.52,'#ff9a2e',18,13),0,.5,0),at(cyl(.04,.05,.16,'#7a4a2f',6),0,1.04,0),at(leaf(),.2,1.06,0)),
    ()=>{const b=ball(.48,'#ffdc3d',18,13);b.scale.set(1.18,.95,.95);return group(at(b,0,.46,0),at(ball(.13,'#ffdc3d',8,6),.56,.46,0),at(ball(.1,'#f2c21f',8,6),-.56,.46,0),at(leaf(.9),-.1,.95,0))},
    ()=>{const g=new T.LatheGeometry([[0,0],[.2,.08],[.42,.38],[.5,.68],[.4,.9],[.16,.98],[0,.98]].map(p=>new T.Vector2(...p)),18);const o=group(mesh(g,'#f0394f'));for(let i=0;i<5;i++){const l=cone(.12,.42,'#3aa655',5);l.rotation.z=1.25;const q=new T.Group();q.rotation.y=i*1.256;l.position.set(-.2,1,0);q.add(l);o.add(q)}for(let i=0;i<9;i++){const a=i*2.4,h=.3+(i%3)*.2,r=[.38,.5,.49][i%3];o.add(at(ball(.035,'#ffe08a',6,4),Math.cos(a)*r,h,Math.sin(a)*r))}return o},
    ()=>{const g=new T.Group();for(const[x,y,z]of[[-.27,.3,.15],[.27,.3,.15],[0,.28,-.28],[-.28,.7,-.1],[.28,.7,-.1],[0,.7,.3],[0,1.02,0]])g.add(at(ball(.29,'#8b4fe0',11,8),x,y,z));g.add(at(leaf(.9),.1,1.34,0));return g},
    ()=>{const g=new T.LatheGeometry([[0,0],[.3,.03],[.52,.3],[.46,.62],[.28,.88],[.2,1.08],[0,1.16]].map(p=>new T.Vector2(...p)),18);return group(mesh(g,'#a6d64a'),at(cyl(.035,.045,.2,'#7a4a2f',6),0,1.24,0),at(leaf(.9),.18,1.22,0))}];
  const G=['012301','340123','201430','413204','024133','130420'].map(s=>[...s].map(Number)); // back row first
  // the three that match: row 3, columns 1 to 3. One of them is changed with its neighbour in front first.
  const mr=3,cols=[1,2,3],swap=2;cols.forEach(c=>G[mr][c]=2);G[mr][swap]=1;G[mr+1][swap]=2;const cells={};
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const f=F[G[r][c]]();f.rotation.y=(r*7+c*3)%5*.35;const moves=cols.includes(c)&&r<=mr||(c===swap&&r===mr+1);if(moves){live(f,`f${r}${c}`);cells[r+','+c]=f}add(f,X(c),Yb+.05,Z(r))}
  const fresh=cols.map((c,i)=>{const f=live(F[[3,0,4][i]](),'n'+c);add(f,X(c),Yb+.05,Z(0));return f});
  // boosters in front of the board
  const boost=(x,c,o)=>{const g=tag(group(at(cyl(.8,.9,.5,cream,24),0,.25,0),at(cyl(.62,.62,.1,c,24),0,.54,0),at(o,0,.6,0)),'booster');add(g,x,0,6)};
  const star=()=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i/10*Math.PI*2+Math.PI/2,q=i%2?.28:.6;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}const g=new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:true,bevelSize:.07,bevelThickness:.07,bevelSegments:2});g.translate(0,.62,-.1);return group(mesh(g,'#ffc62e'))};
  const bomb=()=>group(at(ball(.5,'#4a2f7a',18,13),0,.5,0),at(cyl(.14,.16,.2,'#8d7bb8',12),.14,.99,0),at(ball(.12,'#ff6a4d',8,6),.2,1.2,0));
  const rocket=()=>{const g=group(at(cyl(.27,.3,.8,'#fff',16),0,.62,0),at(cone(.3,.5,'#ff6a4d',16),0,1.26,0),at(ball(.13,'#5fc3ea',10,8),0,.72,.24));for(let i=0;i<3;i++){const q=new T.Group();q.rotation.y=i*2.094+.5;q.add(at(box(.36,.4,.08,'#ff6a4d',.03),.34,.32,0));g.add(q)}return g};
  boost(-5,'#ff7fa3',rocket());boost(-2.4,'#ffc62e',bomb());boost(.2,'#8b4fe0',star());
  // levels made with the editor
  const lv=[],cc=['#ff9a2e','#ffdc3d','#f0394f','#8b4fe0','#a6d64a'];for(let i=0;i<10;i++){const col=i%2,row=Math.floor(i/2),g=tag(live(group(at(box(1.55,.34,1.55,cream,.1),0,.17,0),at(box(1.3,.08,1.3,'#2fb3a4',.03),0,.36,0)),'level'+i),'level');for(let a=0;a<9;a++)if(R()>.22)g.add(at(ball(.16,cc[Math.floor(R()*5)],9,7),(a%3-1)*.4,.5,(Math.floor(a/3)-1)*.4));add(g,4.95+col*1.8,.02,4.9-row*1.95);lv.push(g)}
  // garden behind
  const tree=(x,z,s,c,f)=>{const g=group(at(cyl(.2,.28,1.6,'#8a5a3a',9),0,.8,0),at(ball(1.15,c,18,13),0,2.5,0),at(ball(.85,c,16,11),.75,2.05,.25),at(ball(.8,c,16,11),-.72,2.1,.15),at(ball(.7,c,14,10),.1,3.35,0));for(const[a,b,d]of[[-.6,2.2,.95],[.3,2.8,1.05],[1.1,2.2,.98],[.2,1.85,1.05],[-.35,3.1,.75]])g.add(at(ball(.2,f,9,7),a,b,d));g.scale.setScalar(s);add(g,x,0,z)};
  tree(-6.4,-5.2,1.15,'#3fae5a','#ff9a2e');tree(-3,-5.7,.9,'#58c06a','#f0394f');tree(1,-5.6,1.1,'#3fae5a','#ffdc3d');tree(4.4,-5.4,.85,'#58c06a','#ff7fa3');tree(6.9,-5.5,1.05,'#3fae5a','#f0394f');
  for(let i=0;i<14;i++)add(box(.5,.9,.14,cream,.06),-7.5+i*1.15,.45,-6.6);add(box(15.6,.14,.1,cream,.03),0,.55,-6.68);
  for(let i=0;i<12;i++){const a=[[-7.2,-3],[-7.3,-1],[-7.2,1.4],[-7.3,3.4],[-7,5.6],[2.6,6.1],[3.5,-3.9],[7.4,-3.8],[3.7,6.3],[-5.4,-3.9],[-1,-4.4],[2,-4.3]][i];add(group(at(cyl(.03,.03,.34,'#2f9c55',5),0,.17,0),at(ball(.15,['#ff7fa3','#fff','#ffdc3d'][i%3],8,6),0,.38,0),at(cone(.12,.3,'#6fe0b8',5),.2,.15,.1)),a[0],0,a[1])}
  const reset=()=>{for(const k in cells){const[r,c]=k.split(',').map(Number),f=cells[k];f.position.set(X(c),Yb+.05,Z(r));f.scale.setScalar(1)}fresh.forEach((f,i)=>{f.position.set(X(cols[i]),Yb+.05,Z(0));f.scale.setScalar(.001)});lv.forEach(g=>g.scale.setScalar(1))};
  const play=k=>{reset();const t=k*4.4,a=cells[mr+','+swap],b=cells[(mr+1)+','+swap],s=ez((t-.35)/.4);a.position.z=lerp(Z(mr),Z(mr+1),s);b.position.z=lerp(Z(mr+1),Z(mr),s);const h=Math.sin(s*Math.PI);b.position.y+=h*.9;a.position.y+=h*.15;
    const pop=(t-.95)/.35,three=[cells[mr+',1'],b,cells[mr+',3']];three.forEach((f,i)=>{const q=pop-i*.12;f.scale.setScalar(Math.max(.001,q<0?1:q<.35?1+q*1.1:cl(1.38*(1-(q-.35)/.6),0,2)));f.position.y+=cl(q)*.5});
    cols.forEach((c,i)=>{const d=t-1.55-i*.07;for(let r=mr-1;r>=0;r--){const f=cells[r+','+c],q=back(cl((d-(mr-1-r)*.06)/.42));f.position.z=lerp(Z(r),Z(r+1),q);f.position.y+=Math.sin(cl((d-(mr-1-r)*.06)/.42)*Math.PI)*.25}const q=back(cl((d-.25)/.35));fresh[i].scale.setScalar(Math.max(.001,q))});
    const end=(t-3.5)/.8;if(end>0){const all=[...Object.values(cells),...fresh];if(end<.5)all.forEach((f,i)=>f.scale.multiplyScalar(Math.max(.001,1-ez(end*2-i*.01))));else{reset();Object.values(cells).forEach((f,i)=>f.scale.setScalar(Math.max(.001,back(cl((end-.5)*2.4-i*.03)))))}}};
  const story=t=>{reset();Object.values(cells).forEach((f,i)=>{const q=(t-.02-i*.022)/.1;f.scale.setScalar(Math.max(.001,back(cl(q))));f.position.y+=(1-ez(q))*1.6});lv.forEach((g,i)=>{const q=i<2?1:back(cl((t-.45-(i-2)*.055)/.1));g.scale.setScalar(Math.max(.001,q))})};
  return{root:w,clips:[{name:'story',sec:4,pose:story},{name:'play',sec:4.4,pose:play}],still:reset}}
