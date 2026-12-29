import * as T from 'three';
export {T};
export const TAGS=['','coin','player','shop','booster','level','speed'];
export const cl=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),ez=n=>{n=cl(n);return n*n*(3-2*n)},lerp=(a,b,t)=>a+(b-a)*t,back=n=>{n=cl(n);const c=1.7;return 1+(c+1)*(n-1)**3+c*(n-1)**2};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// A box with soft edges: 24 points. The light bends over the small edge.
const boxGeo=(w,h,d,r)=>{r=Math.min(r,w/2.05,h/2.05,d/2.05);const S=[w/2,h/2,d/2],p=[],n=[],ix=[],id={};
  for(let a=0;a<3;a++)for(const s of[-1,1])for(const u of[-1,1])for(const v of[-1,1]){const b=(a+1)%3,c=(a+2)%3,q=[0,0,0],m=[0,0,0];q[a]=s*S[a];q[b]=u*(S[b]-r);q[c]=v*(S[c]-r);m[a]=s;const g=[0,0,0];g[a]=s;g[b]=u;g[c]=v;id[a+':'+g]=p.length/3;p.push(...q);n.push(...m)}
  const P=i=>new T.Vector3().fromArray(p,i*3),N=i=>new T.Vector3().fromArray(n,i*3),tri=(a,b,c)=>{const q=P(b).sub(P(a)).cross(P(c).sub(P(a)));if(q.dot(N(a).add(N(b)).add(N(c)))<0)[b,c]=[c,b];ix.push(a,b,c)};
  const g=(a,s,u,v)=>{const q=[0,0,0];q[a]=s;q[(a+1)%3]=u;q[(a+2)%3]=v;return id[a+':'+q]};
  for(let a=0;a<3;a++)for(const s of[-1,1]){const[k,l,m,o]=[g(a,s,-1,-1),g(a,s,1,-1),g(a,s,1,1),g(a,s,-1,1)];tri(k,l,m);tri(k,m,o)}
  for(let a=0;a<3;a++){const b=(a+1)%3,c=(a+2)%3;for(const s of[-1,1])for(const u of[-1,1]){const e=(ax,v)=>{const q=[0,0,0];q[a]=s;q[b]=u;q[c]=v;return id[ax+':'+q]};const[k,l,m,o]=[e(a,-1),e(a,1),e(b,1),e(b,-1)];tri(k,l,m);tri(k,m,o)}}
  for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])tri(id['0:'+[x,y,z]],id['1:'+[x,y,z]],id['2:'+[x,y,z]]);
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('normal',new T.Float32BufferAttribute(n,3));G.setIndex(ix);G.userData.lines='box';G.userData.size=[w,h,d];return G};
export const mesh=(g,c)=>{const m=new T.Mesh(g,null);m.userData.c=new T.Color(c);return m};
export const at=(m,x=0,y=0,z=0)=>{m.position.set(x,y,z);return m};
export const box=(w,h,d,c,r=.07)=>mesh(boxGeo(w,h,d,r),c);
export const ball=(r,c,a=16,b=12)=>{const m=mesh(new T.SphereGeometry(r,a,b),c);m.geometry.userData.lines='none';return m};
export const cyl=(a,b,h,c,n=20)=>mesh(new T.CylinderGeometry(a,b,h,n),c);
export const flat=(g,c)=>{const q=g.index?g.toNonIndexed():g;q.computeVertexNormals();return mesh(q,c)};
export const cone=(r,h,c,n=9)=>flat(new T.ConeGeometry(r,h,n),c);
export const rock=(r,c)=>flat(new T.DodecahedronGeometry(r),c);
/** A flat top with many points, so soft shadows can show on it. */
export const top=(w,d,c,n=26)=>{const g=new T.PlaneGeometry(w,d,n,Math.round(n*d/w));g.rotateX(-Math.PI/2);g.userData.lines='none';return mesh(g,c)};
export const group=(...a)=>{const g=new T.Group();g.add(...a);return g};
export const tag=(o,t)=>{o.userData.tag=TAGS.indexOf(t);return o};
let k=0;export const live=(o,n)=>{o.name=n||`live${k++}`;o.userData.live=true;return o};
const info=o=>{let t=0,l=null;for(let p=o;p;p=p.parent){if(!t&&p.userData.tag)t=p.userData.tag;if(!l&&p.userData.live)l=p}return{t,l}};
/** Joins the parts of a world: one still mesh, and one mesh for each part that moves. */
export function bake(root,clips){root.updateMatrixWorld(true);const all=[];root.traverse(o=>o.isMesh&&all.push({o,...info(o)}));
  const occ=all.filter(a=>!a.l).map(({o})=>{o.geometry.computeBoundingBox();const b=o.geometry.boundingBox.clone(),box=o.geometry.userData.lines==='box';if(!box){const c=b.getCenter(new T.Vector3()),s=b.getSize(new T.Vector3()).multiplyScalar(.74);b.setFromCenterAndSize(c,s)}return{b,i:o.matrixWorld.clone().invert(),w:b.clone().applyMatrix4(o.matrixWorld)}});
  const R=rng(3),dirs=Array.from({length:44},()=>{const a=R()*6.283,z=R(),r=Math.sqrt(z);return[Math.cos(a)*r,Math.sin(a)*r,Math.sqrt(1-z)]}),FAR=4.2;
  const ray=new T.Ray(),hit=new T.Vector3(),q=new T.Quaternion(),Z=new T.Vector3(0,0,1),lr=new T.Ray();
  const ao=(p,n)=>{q.setFromUnitVectors(Z,n);const o=p.clone().addScaledVector(n,.035);const near=occ.filter(x=>x.w.distanceToPoint(o)<FAR);let s=0;for(const d of dirs){ray.origin.copy(o);ray.direction.fromArray(d).applyQuaternion(q);let v=0;for(const x of near){lr.copy(ray).applyMatrix4(x.i);if(x.b.containsPoint(lr.origin))continue;if(lr.intersectBox(x.b,hit)){const L=hit.distanceTo(lr.origin);if(L<FAR)v=Math.max(v,1-L/FAR)}}s+=v**.7}return cl(1-s/dirs.length*1.12)};
  const join=list=>{const p=[],n=[],c=[],pt=[],ix=[],ln=[];for(const{o,t,l}of list){const inv=l?l.matrixWorld.clone().invert():new T.Matrix4(),M=inv.multiply(o.matrixWorld),NM=new T.Matrix3().getNormalMatrix(M),G=o.geometry,A=G.attributes,s=p.length/3;G.computeBoundingBox();const b=G.boundingBox.clone().applyMatrix4(M),C=b.getCenter(new T.Vector3());C.y=b.min.y;
      for(let i=0;i<A.position.count;i++){const v=new T.Vector3().fromBufferAttribute(A.position,i).applyMatrix4(M),m=new T.Vector3().fromBufferAttribute(A.normal,i).applyMatrix3(NM).normalize();p.push(v.x,v.y,v.z);n.push(m.x*127,m.y*127,m.z*127,0);const u=o.userData.c;c.push(u.r*255,u.g*255,u.b*255,(l?1:ao(v,m))*255);pt.push(C.x,C.y,C.z,t)}
      const I=G.index?[...G.index.array]:Array.from({length:A.position.count},(_,i)=>i);const flip=M.determinant()<0;for(let i=0;i<I.length;i+=3)ix.push(s+I[i],s+I[flip?i+2:i+1],s+I[flip?i+1:i+2]);
      if(!l&&G.userData.lines!=='none'&&b.getSize(new T.Vector3()).length()>.5){const e=new T.EdgesGeometry(G.userData.lines==='box'?new T.BoxGeometry(...G.userData.size):G,35).attributes.position;for(let i=0;i<e.count;i++){const v=new T.Vector3().fromBufferAttribute(e,i).applyMatrix4(M);ln.push(v.x,v.y,v.z)}}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const N3=new Int8Array(n.length/4*3);for(let i=0;i<n.length/4;i++)for(let j=0;j<3;j++)N3[i*3+j]=Math.round(n[i*4+j]);g.setAttribute('normal',new T.BufferAttribute(N3,3,true));g.setAttribute('color',new T.BufferAttribute(new Uint8Array(c.map(Math.round)),4,true));g.setAttribute('_part',new T.BufferAttribute(new Int16Array(pt.map((v,i)=>i%4===3?v:Math.round(v*1000))),4));g.setIndex(ix);return{g,ln}};
  const mt=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:0});const out=new T.Group();out.name='world';out.userData={tags:TAGS};
  const st=join(all.filter(a=>!a.l));const body=new T.Mesh(st.g,mt);body.name='body';out.add(body);const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(st.ln,3));const lines=new T.LineSegments(lg,new T.LineBasicMaterial());lines.name='lines';out.add(lines);
  // moving parts keep their place in the tree
  const nodes=[];root.traverse(o=>o.userData.live&&nodes.push(o));const made=new Map();
  for(const o of nodes){const mine=all.filter(a=>a.l===o);const m=mine.length?new T.Mesh(join(mine).g,mt):new T.Group();m.name=o.name;m.userData={live:1};let par=o.parent;while(par&&!par.userData.live&&par!==root)par=par.parent;const P=made.get(par);const rel=(par||root).matrixWorld.clone().invert().multiply(o.matrixWorld);rel.decompose(m.position,m.quaternion,m.scale);(P||out).add(m);made.set(o,m)}
  // films of the moving parts
  const an=clips.map(({name,sec,fps=24,pose})=>{const F=Math.round(sec*fps),times=[],tr=nodes.map(()=>({p:[],q:[],s:[]}));for(let f=0;f<=F;f++){times.push(f/fps);pose(f/F);nodes.forEach((o,i)=>{tr[i].p.push(...o.position.toArray());tr[i].q.push(...o.quaternion.toArray());tr[i].s.push(...o.scale.toArray())})}
    const same=(a,n,rest)=>a.every((v,i)=>Math.abs(v-rest[i%n])<1e-4),r=(a)=>a.map(v=>Math.round(v*1e4)/1e4),list=[];nodes.forEach((o,i)=>{const m=made.get(o);if(!same(tr[i].p,3,m.position.toArray()))list.push(new T.VectorKeyframeTrack(o.name+'.position',times,r(tr[i].p)));if(!same(tr[i].q,4,m.quaternion.toArray()))list.push(new T.QuaternionKeyframeTrack(o.name+'.quaternion',times,r(tr[i].q)));if(!same(tr[i].s,3,m.scale.toArray()))list.push(new T.VectorKeyframeTrack(o.name+'.scale',times,r(tr[i].s)))});return new T.AnimationClip(name,sec,list)});
  return{out,an,points:st.g.attributes.position.count,lines:st.ln.length/6,nodes:nodes.length}}
