"""A portable acoustic demonstrator. blender -b --factory-startup -P radio.py
Use a new background process. X across, Z up, front faces -Y. Units are decimetres in the display model.
"""
import bpy,bmesh,sys,os,json
from math import sin,cos,pi,sqrt
from mathutils import Vector,Matrix
from pathlib import Path
out=Path(__file__).resolve().parent
if not bpy.app.background: raise RuntimeError('Build with --background --factory-startup')
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=24
sc.unit_settings.system='METRIC'
sc.unit_settings.scale_length=1
def paint(name,h,rough=.33,metal=0):
    m=bpy.data.materials.new(name)
    c=tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))+(1.,)
    if not m.node_tree:m.use_nodes=True
    bs=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    for k,v in [('Base Color',c),('Roughness',rough),('Metallic',metal)]:bs.inputs[k].default_value=v
    m.diffuse_color=c
    return m
jade=paint('Ocean enamel','0ba9a4',.23)
mint=paint('Mint lacquer','48d9ca',.255)
opal=paint('Porcelain','fff3cc',.28)
ink=paint('Blue steel','15304b',.3)
rubber=paint('Surround','182539',.48)
cone=paint('Paper cone','374b68',.53)
gold=paint('Brass','ffc670',.24,1)
chrome=paint('Nickel','e0eff2',.21,1)
sun=paint('Tangerine','ff9023',.245)
red=paint('Vermilion','fb4834',.31)
sky=paint('Backlight','6effe5',.25)
# Mesh builders store geometry by functional component for web animation.
def obj(name,mat,verts,faces,smooth=True):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    bm=bmesh.new();bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    for f in bm.faces:f.smooth=smooth and len(f.verts)<=4
    bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4])
    bm.to_mesh(mesh);bm.free()
    o=bpy.data.objects.new(name,mesh);sc.collection.objects.link(o);mesh.materials.append(mat)
    return o
def loft(name,m,rings,closed=False,smooth=True):
    n=len(rings[0]);k=len(rings);f=[]
    for j in range(k if closed else k-1):
        a=j*n;b=((j+1)%k)*n
        for i in range(n):
            l=(i+1)%n
            f.append((a+i,a+l,b+l,b+i))
    if not closed:f.extend([tuple(reversed(range(n))),tuple(range(n*(k-1),n*k))])
    return obj(name,m,[v for r in rings for v in r],f,smooth)
def block(name,m,x,z,d,w,h,th,r,bevel=None,n=8):
    b=min(r*.87,th*.41,.095) if bevel is None else bevel
    rings=[]
    for sign in [-1,1]:
        for a in ([pi/2,pi/3,pi/6,0] if sign<0 else [0,pi/6,pi/3,pi/2]):
            rr=r-b+b*cos(a)
            y=-d-sign*(th/2-b+b*sin(a))
            row=[]
            for j,(u,v) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
                for i in range(n+1):
                    angle=(j+i/n)*pi/2
                    row.append((x+u*(w/2-r)+rr*cos(angle),y,z+v*(h/2-r)+rr*sin(angle)))
            rings.append(row)
    return loft(name,m,rings)
def spin(name,m,x,z,prof,n=72,closed=False):
    rings=[[(x+r*cos(i*2*pi/n),-d,z+r*sin(i*2*pi/n)) for i in range(n)] for r,d in prof]
    return loft(name,m,rings,closed)
def disk(name,m,x,z,d,r,h,b=.018,n=56):
    b=min(b,h*.42,r*.38)
    return spin(name,m,x,z,[(r-b,d),(r,d+b),(r,d+h-b),(r-b,d+h)],n)
def rim(name,m,x,z,d,r,w,n=72,q=10):
    return spin(name,m,x,z,[(r+w*cos(a*2*pi/q),d+w*sin(a*2*pi/q)) for a in range(q)],n,True)
def tube(name,m,path,r,n=14):
    rings=[]
    for i,p in enumerate(path):
        a=Vector(path[min(len(path)-1,i+1)])-Vector(path[max(i-1,0)])
        a.normalize();b=Vector((0,1,0));c=a.cross(b)
        rings.append([Vector(p)+r*(b*cos(j*2*pi/n)+c*sin(j*2*pi/n)) for j in range(n)])
    return loft(name,m,rings)
def dot(name,m,p,r,n=20):
    bm=bmesh.new()
    bmesh.ops.create_uvsphere(bm,u_segments=n,v_segments=max(8,n//2),radius=r)
    bm.verts.index_update()
    v=[Vector(p)+w.co for w in bm.verts];f=[tuple(w.index for w in face.verts) for face in bm.faces]
    bm.free();return obj(name,m,v,f)
# Cabinet with rounded clamshell, trim strip, protective feet, vents and fasteners
block("Shell",jade,0,1.47,-.10,4.30,2.70,1.34,.46,.23,12)
block("Gasket",gold,0,1.47,.332,4.32,2.71,.098,.47,.035,12)
block("Faceplate",mint,0,1.47,.504,4.34,2.74,.30,.47,.126,12)
block("BackPanel",ink,0,1.48,-.774,3.62,2.04,.065,.29,.025)
block("BackInsert",jade,0,1.48,-.805,3.54,1.96,.048,.26)
for i in range(11):
    block("Vent",ink,-1.28+i*.256,1.53,-.828,.082,.93,.026,.038,n=4)
for sign in [-1,1]:
    for d in [-.43,.42]:
        block("Foot",ink,1.52*sign,.099,d,.54,.198,.35,.091,n=5)
    for z in [.72,2.22]:
        disk("Rivet",chrome,1.5*sign,z,-.859,.058,.056,n=16)
    block("Hinge",gold,1.11*sign,2.855,.04,.42,.137,.36,.064,n=5)
    block("Cap",ink,1.11*sign,2.92,.04,.324,.078,.28,.038,n=4)
path=[(-1.11,-.04,2.9)]
for i in range(12):
    a=pi-pi*.5*i/11
    path.append((-.79+.32*cos(a),-.04,3.18+.32*sin(a)))
for i in range(12):
    a=pi*.5*(1-i/11)
    path.append((.79+.32*cos(a),-.04,3.18+.32*sin(a)))
path.append((1.11,-.04,2.9))
tube('Handle',ink,path,.118,20)
tube('Grip',opal,[(-.693,-.04,3.5),(.693,-.04,3.5)],.143,22)
for u in [-1,1]:tube('GripRing',gold,[(u*.672,-.04,3.5),(u*.743,-.04,3.5)],.148,20)
# Telescoping aerial
p=Vector((-1.68,.22,2.86));v=Vector((-.515,0,.857))
tube('Shoe',gold,[(-1.68,.22,2.72),(-1.68,.22,2.91)],.144,24)
dot('Joint',ink,p,.135)
for a,b,r,m in [(0,1.08,.052,chrome),(.93,1.018,.069,gold),(1,1.92,.035,chrome),(1.83,1.91,.046,ink)]:
    tube('Aerial',m,[p+v*a,p+v*b],r)
dot('AerialCap',sun,p+v*1.93,.105,22)
for i,m in enumerate([opal,sun,red]):
    block('Key',m,1.43+.184*i,2.85,.01,.154,.134,.262,.048,n=4)
# Woofer and flexible suspension
x=-.765;z=1.46
disk('WooferFrame',jade,x,z,.61,1.204,.112,.037,88)
disk('WooferBaffle',ink,x,z,.677,1.168,.128,.047,88)
rim('GoldEdge',gold,x,z,.794,1.111,.044,96)
rim('CreamEdge',opal,x,z,.8,1.04,.063,96)
disk('Inset',rubber,x,z,.775,.994,.045,n=80)
rim('Suspension',rubber,x,z,.812,.865,.121,96,16)
spin('Membrane',cone,x,z,[(.78,.799),(.785,.883),(.755,.902),(.70,.892),(.66,.883),(.53,.859),(.31,.84),(.27,.84),(.27,.804)],88,True)
for i in range(3):rim('Corrugation',ink,x,z,.877-i*.005,.638-i*.037,.009,80,6)
rim('VoiceCoil',gold,x,z,.864,.409,.041,80)
spin('DustCap',sun,x,z,[(.397,.827),(.384,.912),(.350,.962),(.299,1.005),(.22,1.039),(.14,1.060),(.06,1.070),(.025,1.071)],80)
for i,h in enumerate([.068,.161,.26,.153,.081]):
    block('Mark',opal,x+(i-2)*.079,z,1.065-.011*abs(i-2),.041,h,.036,.019,n=3)
# Dial and meter
block("Console",jade,1.245,1.47,.661,1.453,2.24,.09,.261)
block("ConsoleTrim",opal,1.245,1.47,.712,1.393,2.186,.12,.228)
block("ScopeFrame",gold,1.245,2.023,.771,1.208,.665,.114,.144)
block("Scope",ink,1.245,2.023,.83,1.129,.586,.064,.119)
for i,h in enumerate([.06,.123,.083,.2,.27,.126,.22,.37,.286,.16,.1,.16,.201,.128,.086,.055,.092]):
    block("LED_%02d"%i,sky if i not in (6,7,8) else sun,.792+.0566*i,2.039,.868,.037,h,.022,.017,n=3)
for i in range(13):
    block("Scale",gold,.823+i*.071,1.814,.865,.022,.037 if i%3==0 else .02,.015,.008,n=2)
for i in range(3):
    block("Button", [jade,sun,red][i],.893+.35*i,.645,.802,.253,.107,.11,.052,n=5)
x=1.244;z=1.227
disk('TuningSeat',ink,x,z,.757,.421,.068)
disk('TuningRing',gold,x,z,.799,.382,.142,.042)
disk('TuningWheel',sun,x,z,.897,.331,.129,.05)
disk('KnobFace',opal,x,z,.992,.263,.048,.021)
block('Index',ink,x,z+.155,1.039,.041,.15,.021,.018,n=4)
for i in range(4):
    disk('Dot',jade,1.70,.97+i*.165,.759,.031,.026,n=12)
# Save fully editable original. The web export keeps only material families and active parts.
bpy.context.view_layer.update()
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        a=area.spaces.active
        a.region_3d.view_rotation=Vector((3,12,-3)).to_track_quat('-Z','Y')
        a.region_3d.view_location=(0,0,2.15)
        a.region_3d.view_distance=8
        a.shading.color_type='MATERIAL'
        a.overlay.show_overlays=False
sc.world=bpy.data.worlds.new('Daylight')
sc.world.color=(.72,.79,.92)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'radio.blend'),compress=True)
def export():
    from collections import defaultdict
    groups=defaultdict(list)
    for o in sc.objects:
        if not o.name.startswith(('DustCap','LED_','Mark','Index')):
            groups[o.data.materials[0].name].append(o)
    for name,objects in groups.items():
        bpy.ops.object.select_all(action='DESELECT')
        for o in objects:o.select_set(True)
        ob=objects[0];bpy.context.view_layer.objects.active=ob
        if len(objects)>1:bpy.ops.object.join()
        ob.name='Cabinet_'+name.replace(' ','_')
    bpy.ops.export_scene.gltf(filepath=str(out/'radio.glb'),export_format='GLB',export_texcoords=False,export_animations=False,export_extras=False)
if '--' in sys.argv:
    skills=Path(sys.argv[sys.argv.index('--')+1])
    sys.path.insert(0,str(skills/'blender-asset-qa'/'scripts'))
    import qa_check,review_shots
    r=qa_check.run(profile='render')
    (out/'inspection.json').write_text(json.dumps(r,indent=2),encoding='utf8')
    print('Errors',r['errors'][:12], 'Notes',r['warnings'][:3],flush=True)
    if not r['pass']:sys.exit(1)
    for mode in ['random','wire']:
        review_shots.run(mode=mode,out=str(out/(mode+'.png')),res=340)
export()