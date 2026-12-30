# noise out (Blender's denoiser), then small pictures: colour = sqrt(light / top). blender -b --python pack.py
import bpy, numpy as np, os, json
D=os.path.dirname(os.path.abspath(__file__))+'/out/'
S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.samples=1
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
c=bpy.data.objects.new('c',bpy.data.cameras.new('c')); S.collection.objects.link(c); S.camera=c
S.view_settings.view_transform='Raw'; S.render.image_settings.file_format='OPEN_EXR'; S.render.image_settings.color_depth='32'; S.render.resolution_percentage=100
t=bpy.data.node_groups.new('comp','CompositorNodeTree'); S.compositing_node_group=t; t.interface.new_socket('Image',in_out='OUTPUT',socket_type='NodeSocketColor')
I=t.nodes.new('CompositorNodeImage'); N=t.nodes.new('CompositorNodeDenoise'); O=t.nodes.new('NodeGroupOutput'); t.links.new(I.outputs[0],N.inputs[0]); t.links.new(N.outputs[0],O.inputs[0])
def denoise(a,name):
    h,w,_=a.shape; im=bpy.data.images.new(name,w,h,alpha=False,float_buffer=True); im.colorspace_settings.name='Linear Rec.709'; im.pixels.foreach_set(np.dstack([a,np.ones((h,w,1),np.float32)]).ravel()); im.update()
    p=D+'tmp-in.exr'; im.filepath_raw=p; im.file_format='OPEN_EXR'; im.save(); I.image=bpy.data.images.load(p,check_existing=False); S.render.resolution_x=w; S.render.resolution_y=h; S.render.filepath=D+'tmp-out.exr'; bpy.ops.render.render(write_still=True)
    r=bpy.data.images.load(D+'tmp-out.exr',check_existing=False); r.colorspace_settings.name='Linear Rec.709'; q=np.empty(w*h*4,np.float32); r.pixels.foreach_get(q); return q.reshape(h,w,4)[...,:3]
tops={}
for f in sorted(os.listdir(D)):
    if not f.endswith('.npy') or f.startswith('png-'): continue
    n=f[:-4]; a=np.load(D+f)
    if n.startswith('albedo'): out=np.where(a<=.0031308,a*12.92,1.055*np.clip(a,0,1)**(1/2.4)-.055)
    else:
        mask=a.sum(2)>0; b=denoise(a,n); top=float(b[mask].max() if n.endswith('room') else np.percentile(b[mask],99.95))*1.02; tops[n]=round(top,4); out=np.sqrt(np.clip(b/top,0,1))
    np.save(D+'png-'+n+'.npy',(np.clip(out,0,1)*255+.5).astype(np.uint8)[::-1]); print('PACK',n,a.shape,tops.get(n))
json.dump(tops,open(D+'tops.json','w'))
