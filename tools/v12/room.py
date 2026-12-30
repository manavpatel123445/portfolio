# The room of V12 and its five lights. Needs Blender 5.
#   blender -b --python room.py -- look gold     one test picture (gold, dusk, day, plan or lamp)
#   blender -b --python room.py -- all 160       everything, into ./out (about 8 minutes)
#   blender -b --python pack.py                  takes the noise out
#   node ship.mjs                                writes the small files to public/assets/v12
# Then copy the numbers that ship.mjs prints into TOPS in src/components/v12/scenes.ts.
import os
HERE=os.path.dirname(os.path.abspath(__file__))+"/"; D=HERE; os.makedirs(D+"out",exist_ok=True)
import bpy, math, random, sys
from mathutils import Vector
A=HERE+"../../public/assets/v2/"
def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'
    p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='METAL'; p.get_devices()
    for d in p.devices: d.use=(d.type=='METAL')
    s.cycles.device='GPU'; s.cycles.samples=SAMPLES; s.cycles.use_denoising=True; s.cycles.max_bounces=6
    s.render.resolution_x=W; s.render.resolution_y=H; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True
W,H,SAMPLES=960,600,64
def world(c,k):
    b=bpy.context.scene.world.node_tree.nodes['Background']; b.inputs[0].default_value=(*c,1); b.inputs[1].default_value=k
def mat(c,rough=.5,metal=0,emit=0,ec=None,alpha=None):
    m=bpy.data.materials.new('m'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=(*(ec or c),1); b.inputs['Emission Strength'].default_value=emit
    return m
def screen(path,k=1.2):
    m=bpy.data.materials.new('s'); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']; t=n.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(path)
    b.inputs['Base Color'].default_value=(0,0,0,1); b.inputs['Roughness'].default_value=.25
    n.links.new(t.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=k; return m
def give(o,m): o.data.materials.append(m); return o
def box(s,l,m,bev=0,r=(0,0,0),parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=l,rotation=r); o=bpy.context.object; o.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4; bpy.ops.object.shade_smooth()
    if bev: o.modifiers.new('w','WEIGHTED_NORMAL')
    give(o,m); o.parent=parent; return o
def cyl(r1,h,l,m,r=(0,0,0),r2=None,bev=0,parent=None,v=64):
    bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r1,radius2=r1 if r2 is None else r2,depth=h,location=l,rotation=r); o=bpy.context.object
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3; b.limit_method='ANGLE'
    bpy.ops.object.shade_auto_smooth(angle=.6) if hasattr(bpy.ops.object,'shade_auto_smooth') else None
    give(o,m); o.parent=parent; return o
def ball(r,l,m,parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=l,segments=48,ring_count=24); o=bpy.context.object; bpy.ops.object.shade_smooth(); give(o,m); o.parent=parent; return o
def plane(w,h,l,m,r=(0,0,0),parent=None):
    bpy.ops.mesh.primitive_plane_add(size=1,location=l,rotation=r); o=bpy.context.object; o.scale=(w,h,1); give(o,m); o.parent=parent; return o
def empty(l,r=(0,0,0)):
    bpy.ops.object.empty_add(location=l,rotation=r); return bpy.context.object
def area(l,to,k,c,s=1,s2=None,spread=None):
    d=bpy.data.lights.new('a','AREA'); d.energy=k; d.color=c; d.size=s
    if s2: d.shape='RECTANGLE'; d.size_y=s2
    if spread: d.spread=spread
    o=bpy.data.objects.new('a',d); bpy.context.collection.objects.link(o); o.location=l; o.rotation_euler=(Vector(to)-Vector(l)).to_track_quat('-Z','Y').to_euler(); return o
def spot(l,to,k,c,ang=.5,r=.05,blend=.3):
    d=bpy.data.lights.new('p','SPOT'); d.energy=k; d.color=c; d.spot_size=ang; d.spot_blend=blend; d.shadow_soft_size=r
    o=bpy.data.objects.new('p',d); bpy.context.collection.objects.link(o); o.location=l; o.rotation_euler=(Vector(to)-Vector(l)).to_track_quat('-Z','Y').to_euler(); return o
def sun(l,to,k,c,a=.01):
    d=bpy.data.lights.new('u','SUN'); d.energy=k; d.color=c; d.angle=a
    o=bpy.data.objects.new('u',d); bpy.context.collection.objects.link(o); o.rotation_euler=(Vector(to)-Vector(l)).to_track_quat('-Z','Y').to_euler(); return o
def point(l,k,c,r=.05):
    d=bpy.data.lights.new('q','POINT'); d.energy=k; d.color=c; d.shadow_soft_size=r; o=bpy.data.objects.new('q',d); bpy.context.collection.objects.link(o); o.location=l; return o
def cam(l,to,lens=50,f=None):
    d=bpy.data.cameras.new('c'); d.lens=lens; o=bpy.data.objects.new('c',d); bpy.context.collection.objects.link(o); o.location=l; o.rotation_euler=(Vector(to)-Vector(l)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=o
    if f: d.dof.use_dof=True; d.dof.focus_distance=(Vector(to)-Vector(l)).length; d.dof.aperture_fstop=f
def fog(size,l,density,aniso=.3):
    m=bpy.data.materials.new('f'); m.use_nodes=True; n=m.node_tree; n.nodes.clear(); v=n.nodes.new('ShaderNodeVolumePrincipled'); v.inputs['Density'].default_value=density; v.inputs['Anisotropy'].default_value=aniso; o=n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(v.outputs[0],o.inputs['Volume']); return box(size,l,m)
def shoot(name):
    s=bpy.context.scene; s.render.filepath=HERE+name+'.png'; bpy.ops.render.render(write_still=True)

import bmesh, numpy as np
arg=sys.argv[sys.argv.index('--')+1:]; mode=arg[0]; state=arg[1] if len(arg)>1 else 'gold'
clear(); G={'room':[],'base':[],'mess':[],'plan':[]}
def put(g,*o): G[g]+=o; return o[0]
def tag(o,part): o['part']=part; return o
V=Vector
def rod(a,b,r,m): a,b=V(a),V(b); return cyl(r,(b-a).length,(a+b)/2,m,r=(b-a).to_track_quat('Z','Y').to_euler(),v=16)
def wood():
    m=mat((.3,.15,.075),.5); n=m.node_tree; t=n.nodes.new('ShaderNodeTexCoord'); p=n.nodes.new('ShaderNodeMapping'); p.inputs['Scale'].default_value=(.9,14,14); a=n.nodes.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value=2.2; a.inputs['Detail'].default_value=9; a.inputs['Distortion'].default_value=1.1
    r=n.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.32; r.color_ramp.elements[0].color=(.2,.088,.04,1); r.color_ramp.elements[1].position=.72; r.color_ramp.elements[1].color=(.42,.215,.105,1)
    n.links.new(t.outputs['Object'],p.inputs[0]); n.links.new(p.outputs[0],a.inputs[0]); n.links.new(a.outputs[0],r.inputs[0]); n.links.new(r.outputs[0],n.nodes['Principled BSDF'].inputs['Base Color']); return m
WALL=mat((.6,.52,.43),.95); FLOOR=mat((.17,.11,.075),.8); WOOD=wood(); DARK=mat((.03,.03,.034),.6); ALU=mat((.5,.5,.51),.6); KEY=mat((.022,.022,.026),.7); WHITE=mat((.78,.75,.7),.6); RED=mat((.62,.1,.035),.5); PAPER=mat((.8,.77,.7),.9); LEAF=mat((.045,.13,.05),.6); LEAF2=mat((.07,.18,.06),.6)
# room
put('room',plane(11,5.4,(0,1.1,2.4),WALL,(math.pi/2,0,0)),plane(11,5,(0,-1.4,-.3),FLOOR))
put('base',box((8,.025,.1),(0,1.088,-.24),WHITE))
# desk
put('base',box((2.75,.9,.045),(0,.42,.7525),WOOD,.009))
for x in(-1.24,1.24):
    for y in(.06,.78): put('base',box((.055,.055,1.03),(x,y,.215),WOOD,.006))
put('base',box((2.4,.03,.09),(0,.78,.685),WOOD,.004))
# laptop
LX,LY,LR=-.3,.3,.06; E=empty((LX,LY,.775),(0,0,LR)); bpy.context.view_layer.update()
def on(E,o): o.parent=E; bpy.context.view_layer.update(); mw=o.matrix_world.copy(); o.parent=None; o.matrix_world=mw; return o
put('base',on(E,box((.48,.335,.016),(0,0,.009),ALU,.006)),on(E,box((.42,.15,.002),(0,.052,.0172),KEY)),on(E,box((.15,.09,.0014),(0,-.092,.0172),mat((.4,.4,.41),.5),.0004)))
for r in range(5):
    for c in range(14): put('base',on(E,box((.0252,.0252,.004),(-.1885+c*.029,.108-r*.0282,.0192),mat((.05,.05,.055),.6) if (r,c)!=(1,0) else RED)))
H=empty((0,.166,.017),(-.32,0,0)); H.parent=E; bpy.context.view_layer.update()
for o in(box((.48,.01,.335),(0,.004,.1675),ALU,.0045),box((.464,.002,.318),(0,-.0018,.1685),KEY)): put('base',tag(on(H,o),'lid'))
SL=on(H,plane(.445,.445/1.45,(0,-.0034,.172),mat((0,0,0),.4),(math.pi/2,0,0))); SL.name='screen_laptop'; HM=H.matrix_world.copy(); put('base',tag(on(H,cyl(.022,.0012,(0,.0094,.17),mat((.3,.3,.31),.4),r=(math.pi/2,0,0),v=32)),'lid'))
# lamp, on the right
LB=(1.16,.6,.775); K1=(1.3,.64,1.12); K2=(1.17,.5,1.44)
put('base',cyl(.095,.022,(LB[0],LB[1],.786),DARK,bev=.005),rod((LB[0],LB[1],.79),K1,.008,DARK),rod(K1,K2,.008,DARK),ball(.016,K1,DARK),ball(.014,K2,DARK))
hd=V((-.32,-.22,-1)).normalized(); hq=(-hd).to_track_quat('Z','Y').to_euler(); hc=V(K2)+hd*.06
bpy.ops.mesh.primitive_cone_add(vertices=48,radius1=.1,radius2=.034,depth=.13,location=hc,rotation=hq,end_fill_type='NOTHING'); shade=bpy.context.object; s=shade.modifiers.new('s','SOLIDIFY'); s.thickness=.005; s.offset=1; bpy.ops.object.shade_smooth(); give(shade,RED); put('base',shade,cyl(.036,.02,hc-hd*.066,RED,r=hq,bev=.004))
bulb=ball(.03,hc+hd*.02,mat((1,.9,.7),.5)); bulb.name='bulb'
# books, plant, mug
def books(x,y,cs,z=.775):
    for k,c in enumerate(cs):
        w,d,h=[(.25,.175,.03),(.235,.165,.024),(.22,.16,.034)][k%3]; a=.12*(-1)**k+.05*k
        put('base',box((w,d,h),(x,y,z+h/2),mat(c,.7),.002,r=(0,0,a)),box((w-.006,d-.004,h-.007),(x+math.cos(a)*.005,y+math.sin(a)*.005,z+h/2),PAPER,r=(0,0,a))); z+=h+.0005
    return z
zb=books(-1.0,.56,[(.09,.17,.2),(.66,.56,.42),(.55,.1,.05)])
put('base',cyl(.056,.115,(-1.0,.56,zb+.0575),WHITE,r2=.072,bev=.004),cyl(.066,.004,(-1.0,.56,zb+.111),mat((.05,.03,.02),1)))
random.seed(4)
def leaf(p,d,L,w,m):
    d=d.normalized(); side=d.cross(V((0,0,1))); side=(side if side.length>.01 else V((1,0,0))).normalized(); me=bpy.data.meshes.new('leaf'); vs=[];fs=[]; N=7
    for i in range(N+1):
        t=i/N; c=p+d*L*t+V((0,0,-1))*L*.42*t*t; ww=w*math.sin(math.pi*min(1,t*.93+.07))**.75*(1-t*.25); up=side.cross(d).normalized()
        vs+=[c-side*ww+up*ww*.35,c,c+side*ww+up*ww*.35]
        if i: a=3*(i-1); fs+=[(a,a+1,a+4,a+3),(a+1,a+2,a+5,a+4)]
    me.from_pydata(vs,[],fs); o=bpy.data.objects.new('leaf',me); bpy.context.collection.objects.link(o); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.0016
    for f in me.polygons: f.use_smooth=True
    give(o,m); return o
for k in range(22):
    a=k*2.4+random.uniform(-.3,.3); e=random.uniform(.5,1.35); put('base',leaf(V((-1.0,.56,zb+.108)),V((math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e))),random.uniform(.16,.31),random.uniform(.017,.027),LEAF if k%3 else LEAF2))
def mug(g,x,y,c,rot=0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=40,radius=.039,depth=.092,location=(x,y,.8215),end_fill_type='NGON'); o=bpy.context.object; b=bmesh.new(); b.from_mesh(o.data); top=[f for f in b.faces if f.normal.z>.9]; bmesh.ops.delete(b,geom=top,context='FACES_ONLY'); b.to_mesh(o.data); b.free(); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.004
    m=mat(c,.5); give(o,m); bpy.ops.object.shade_auto_smooth(angle=.6); cf=cyl(.0345,.002,(x,y,.848),mat((.05,.02,.008),.3),v=32)
    bpy.ops.mesh.primitive_torus_add(major_radius=.024,minor_radius=.0055,major_segments=24,minor_segments=8,location=(x+.045*math.cos(rot),y+.045*math.sin(rot),.822),rotation=(math.pi/2,0,rot)); h=bpy.context.object; bpy.ops.object.shade_smooth(); give(h,m)
    r=[o,cf,h]; put(g,*r); return r
mug('base',.17,.2,(.62,.1,.035),.5)
# clock
CX,CZ=.78,2.02; put('base',cyl(.17,.03,(CX,1.083,CZ),DARK,r=(math.pi/2,0,0),bev=.006,v=80),cyl(.156,.004,(CX,1.0665,CZ),PAPER,r=(math.pi/2,0,0),v=80))
for k in range(12):
    a=k*math.pi/6; L=.03 if k%3==0 else .016; put('base',box((.007 if k%3==0 else .004,.002,L),(CX+math.sin(a)*(.143-L/2),1.0638,CZ+math.cos(a)*(.143-L/2)),DARK,r=(0,a,0)))
hands=[]
for n,L,w,y in(('hand_h',.082,.0095,1.0605),('hand_m',.122,.006,1.0575)):
    o=box((w,.002,L+.02),(CX,y,CZ+L/2-.01),DARK); c=bpy.context.scene.cursor; c.location=(CX,y,CZ); bpy.ops.object.origin_set(type='ORIGIN_CURSOR'); o.name=n; o.hide_render=True; hands.append(o)
hp=cyl(.009,.006,(CX,1.056,CZ),RED,r=(math.pi/2,0,0),v=20); put('base',hp)
# the hard day: more mugs, crumpled paper
for n,(x,y) in enumerate(((.33,.32),(.3,.1),(-.72,.2),(.47,.2))):
    for o in mug('mess',x,y,[(.74,.71,.66),(.09,.17,.2),(.74,.71,.66),(.66,.56,.42)][n],n*1.9): tag(o,'mug%d'%n)
random.seed(8)
for n,(x,y,r) in enumerate(((-.62,.02,.045),(.03,.04,.05),(.72,.1,.052),(.62,.3,.04),(-.86,.12,.038),(.86,.24,.044))):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=r,location=(x,y,.775+r*.83)); o=bpy.context.object
    import mathutils
    for v in o.data.vertices: k=mathutils.noise.noise(v.co*38+V((n*9,0,0))); q=mathutils.noise.cell(v.co*30+V((n*5,1,0))); v.co*=1+.32*k+.12*(q-.5)
    give(o,PAPER); tag(put('mess',o),'ball%d'%n)
# the plan: monitor, notes, phone, keyboard
MX=.5; tb=[box((.85,.026,.59),(MX,.735,1.235),DARK,.008),box((.06,.03,.2),(MX,.765,.88),DARK,.004),box((.27,.2,.011),(MX,.745,.781),DARK,.004)]
for o in tb: tag(put('plan',o),'monitor')
SM=plane(.8,.8/1.45,(MX,.7208,1.236),mat((0,0,0),.4),(math.pi/2,0,0)); SM.name='screen_monitor'; tag(put('plan',box((.826,.002,.566),(MX,.7225,1.236),KEY)),'monitor')
P=empty((.98,.2,.775),(0,0,-.3)); bpy.context.view_layer.update(); tag(put('plan',on(P,box((.078,.16,.009),(0,0,.0046),DARK,.0042))),'phone')
kb=empty((.5,.27,.775),(0,0,-.03)); bpy.context.view_layer.update(); tag(put('plan',on(kb,box((.36,.125,.012),(0,0,.006),WHITE,.004))),'keys')
for r in range(4):
    for c in range(13): tag(put('plan',on(kb,box((.0232,.0232,.005),(-.162+c*.027,.041-r*.0272,.0135),PAPER))),'keys')
cs=[(.78,.75,.68),(.8,.42,.1),(.78,.75,.68),(.32,.47,.5),(.78,.75,.68),(.7,.2,.09)]; n=0; random.seed(6)
for r in range(3):
    for c in range(5):
        if (r,c) in((0,4),(2,0)): continue
        x,z=-1.06+c*.2+random.uniform(-.008,.008),1.42+r*.235+random.uniform(-.008,.008); t=random.uniform(-.045,.045); X=empty((x,1.094,z),(0,t,0)); bpy.context.view_layer.update(); col=cs[(r*2+c)%6]
        me=bpy.data.meshes.new('note'); w,h=.082,.095; me.from_pydata([(-w,0,-h),(w,0,-h),(w,0,h),(-w,0,h),(-w,-.016,-h),(w,-.02,-h)],[],[(4,5,2,3)]); o=bpy.data.objects.new('note',me); bpy.context.collection.objects.link(o); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.0015; give(o,mat(col,.9)); tag(put('plan',on(X,o)),'note%02d'%n)
        for q in range(3): tag(put('plan',on(X,box((.1 if q<2 else .06,.0006,.007),(-.0 if q<2 else -.02,-.0155+q*.0042,-.035+q*.032),mat((.12,.11,.1),.9),r=(-.09,0,0)))),'note%02d'%n)
        tag(put('plan',on(X,cyl(.007,.008,(0,-.005,.083),RED,r=(math.pi/2,0,0),v=16))),'note%02d'%n); n+=1
# ---- light. The sun comes through a window in the left wall.
WIN=V((-3.2,-1.6,2.3))
def aim(px,pz): return (V((px,1.1,pz))-WIN)
def window():
    m=mat((.4,.36,.32)); y,z=WIN.y,WIN.z; w,h=.8,.85; o=[]
    for s in(-1,1): o+=[box((.05,3,6),(-3.2,y+s*(w+1.5),z),m),box((.05,1.6,3),(-3.2,y,z+s*(h+1.5)),m)]
    o+=[box((.05,.05,1.7),(-3.2,y,z),m),box((.05,1.6,.05),(-3.2,y,z+.1),m)]
    return o
SUN={'gold':((.75,1.42),7.5,(1,.52,.2)),'day':((.2,1.05),10,(1,.86,.66)),'plan':((-.25,1.2),10,(1,.9,.74))}
def light(s):
    L=[]; S=None
    if s in SUN: (px,pz),k,c=SUN[s]; S=sun(WIN,WIN+aim(px,pz),k,c)
    if s=='gold': world((.5,.36,.34),.17); area((-3.1,-1.6,2.3),(0,.5,1),24,(1,.7,.45),1.5); area((2.4,-2.6,2.6),(0,.6,1),9,(.55,.6,1),2)
    if s=='dusk': world((.06,.1,.24),.55); area((-3.1,-1.6,2.3),(0,.7,1.1),50,(.22,.4,1),1.5); a=area((LX,LY+.02,.98),(LX-.05,-1.5,.8),3.2,(1,.32,.2),.4,.28); 
    if s in('day','plan'): world((.9,.9,.92),.46); area((-3.1,-1.6,2.3),(0,.5,1.1),50,(.88,.94,1),1.5); area((2.2,-2.8,2.8),(0,.6,1.1),16,(1,.95,.88),2)
    if s=='lamp':
        world((.2,.14,.16),.22); area((-3.1,-1.6,2.3),(0,.7,1.1),14,(.4,.5,1),1.5); spot(hc+hd*.035,hc+hd*2,60,(1,.58,.26),2.4,.03,.8); point(hc+hd*.03,2.5,(1,.55,.22),.02)
        point((1.02,.62,1.72),11,(1,.55,.24),.16); point((-.1,-.4,1.9),9,(1,.56,.28),.5)
        area((MX,.70,1.23),(MX,-2,1.0),1.3,(.85,.93,1),.75,.5); area((LX,LY+.02,.98),(LX-.05,-1.5,.8),.8,(.9,.95,1),.4,.28)
    return S
SHOW={'gold':['room','base'],'dusk':['room','base','mess'],'day':['room','base'],'plan':['room','base','plan'],'lamp':['room','base','plan']}
def everything(): return [o for g in G.values() for o in g]
def showing(s):
    for g in G:
        for o in G[g]: o.hide_render=g not in SHOW[s]
    SM.hide_render='plan' not in SHOW[s]
def image(p,k): m=screen(p,k); return m
if mode=='look':
    window(); light(state); showing(state)
    pic={'gold':'camera','day':'eventify','plan':'eventify','lamp':'eventify','dusk':None}[state]
    SL.data.materials.clear(); SL.data.materials.append(image(A+pic+'-web.webp',.9 if state!='lamp' else .5) if pic else mat((.1,.01,.01),.4,0,1.5,(.9,.13,.07)))
    SM.data.materials.clear(); SM.data.materials.append(image(A+'gearloop-web.webp',.8 if state=='plan' else .45))
    if state=='lamp': bulb.data.materials.clear(); bulb.data.materials.append(mat((1,.8,.5),.5,0,40,(1,.65,.3)))
    cam((-.35,-3.6,1.65),(-.15,.5,1.32),36); shoot('look-'+state); sys.exit()
# ---- one mesh for every part, and one picture of light for every group
SIZE={'room':1024,'base':2048,'mess':1024,'plan':1024}; bpy.context.view_layer.update()
def pick(os):
    bpy.ops.object.select_all(action='DESELECT')
    for o in os: o.select_set(True)
    bpy.context.view_layer.objects.active=os[0]
F={}
for g in G:
    parts={}
    for o in G[g]: parts.setdefault(o.get('part',g),[]).append(o)
    F[g]=[]
    for name,os in parts.items():
        for o in os: o.data=o.data.copy() if o.data.users>1 else o.data
        pick(os); bpy.ops.object.convert(target='MESH')
        if len(os)>1: bpy.ops.object.join()
        o=bpy.context.object; o.name=name; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
        if name=='lid': o.data.transform(HM.inverted()); o.matrix_world=HM
        elif name not in G: bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY',center='BOUNDS')
        F[g].append(o)
    pick(F[g]); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.0025 if g!='room' else .01,area_weight=0,correct_aspect=True,scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
def target(g,name):
    im=bpy.data.images.new(name,SIZE[g],SIZE[g],alpha=False,float_buffer=True); im.colorspace_settings.name='Linear Rec.709'
    for o in F[g]:
        for i,sl in enumerate(o.material_slots):
            n=sl.material.node_tree; t=n.nodes.get('BAKE') or n.nodes.new('ShaderNodeTexImage'); t.name='BAKE'; t.image=im; n.nodes.active=t
    return im
# groups must not share a material, or their pictures mix
for g in F:
    seen={}
    for o in F[g]:
        for sl in o.material_slots: sl.material=seen.setdefault(sl.material.name,sl.material.copy())
sc=bpy.context.scene; sc.cycles.use_denoising=False; sc.render.bake.margin=6; sc.render.bake.use_clear=True
def bake(groups,passes,samples):
    ims={g:target(g,g+str(random.random())) for g in groups}; sc.cycles.samples=samples; pick([o for g in groups for o in F[g]])
    bpy.ops.object.bake(type='DIFFUSE',pass_filter=passes); return {g:np.array(im.pixels[:],dtype=np.float32).reshape(SIZE[g],SIZE[g],4)[...,:3] for g,im in ims.items()}
import time
t=time.time(); r_=bake(list(F),{'COLOR'},8)
for g,a in r_.items(): np.save(D+f'out/albedo-{g}.npy',a)
window(); N=int(arg[1]) if len(arg)>1 else 160
for state in SHOW:
    for o in list(bpy.data.objects):
        if o.type=='LIGHT': bpy.data.objects.remove(o)
    S=light(state)
    for g in F:
        for o in F[g]: o.hide_render=g not in SHOW[state]
    SM.hide_render='plan' not in SHOW[state]; gs=SHOW[state]
    if S:
        r_=bake(gs,{'INDIRECT'},N); S.hide_render=True; q=bake(gs,{'DIRECT'},N); r_={g:r_[g]+q[g] for g in r_}
    else: r_=bake(gs,{'DIRECT','INDIRECT'},N)
    for g,a in r_.items(): np.save(D+f'out/{state}-{g}.npy',a); print('BAKED',state,g,round(time.time()-t),flush=True)
def export():
    for o,p in((SL,'lid'),(SM,'monitor')):
        q=bpy.data.objects[p]; mw=o.matrix_world.copy(); o.parent=q; o.matrix_parent_inverse=q.matrix_world.inverted(); o.matrix_world=mw
    pick([o for g in F.values() for o in g]+[SL,SM,bulb]+hands)
    for o in bpy.context.selected_objects:
        for m in list(o.data.materials)[1:]: o.data.materials.pop()
    bpy.ops.export_scene.gltf(filepath=D+'out/room.glb',use_selection=True,export_materials='NONE',export_yup=True,export_apply=False,export_animations=False,export_normals=True)
    print('TRIS',{o.name:sum(len(p.vertices)-2 for p in o.data.polygons) for g in F.values() for o in g})
export()
