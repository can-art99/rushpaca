"""Generate four small, independently animated GLB clips with standard node transforms.
Authoring axes: Z up, -Y forward. Export axes: Y up, +Z forward.
"""
import bpy
from math import pi, sin, cos, atan2, sqrt
from mathutils import Vector
from random import Random

TAU = 2*pi


def waves(u):
    return max(.0001, sin(pi*max(0,min(1,u))))


def form(name, mat, v, f):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(v, [], f)
    mesh.update()
    mesh.materials.append(mat)
    obj = bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def drop(label, mat, taper=0, noise=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8)
    ob = bpy.context.object
    ob.name = label
    ob.data.materials.append(mat)
    for vert in ob.data.vertices:
        x,y,z = vert.co
        a = (1-y*taper)*(1+noise*sin(3*x+y)*cos(4*y+z)*sin(3*z-x))
        vert.co.x *= a
        vert.co.z *= a
        vert.co.y += max(0,y)**3*taper
    for poly in ob.data.polygons:
        poly.use_smooth = True
    return ob


def trail(name, mat, points, radius, taper=True):
    edge, faces = [], []
    for j, v in enumerate(points):
        forward = (Vector(points[min(len(points)-1,j+1)])-Vector(points[max(0,j-1)])).normalized()
        tangent = forward.cross(Vector((0,0,1))).normalized()
        side = forward.cross(tangent).normalized()
        w = radius*(.045+sin(j*pi/(len(points)-1))**.75) if taper else radius
        for i in range(6):
            p = Vector(v)+w*(cos(TAU*i/6)*tangent+sin(TAU*i/6)*side)
            edge.append(p)
            if j:
                x=j*6+i
                y=j*6+(i+1)%6
                faces.append((x-6,y-6,y,x))
    ob = form(name,mat,edge,faces)
    for p in ob.data.polygons:
        p.use_smooth=True
    return ob


def spark(mat):
    points = [(0,.09,0),(0,-.09,0)]
    for j in range(8):
        a=j*pi/4
        w=.185 if not j%2 else .065
        points.append((w*cos(a),0,w*sin(a)*1.32))
    triangles=[]
    for j in range(8):
        i=2+j
        k=2+(j+1)%8
        triangles.extend([(1,i,k),(0,k,i)])
    return form("Prism",mat,points,triangles)


def key(o, f, xyz, scale, rot=(0,0,0)):
    o.location=xyz
    o.scale=tuple(max(.0001,x) for x in scale)
    o.rotation_euler=rot
    for prop in ("location","scale","rotation_euler"):
        o.keyframe_insert(data_path=prop,frame=f+1)


def spit(mat, rng):
    aqua=mat("Water",(.036,.58,.80),.12,.81,.15)
    frost=mat("Caustic",(.7,.97,1),.14,.95,.08)
    cyan=mat("Edge",(.22,.79,.93),.18,.68,.06)
    for j in range(17):
        o=drop("Bead",aqua if j==0 else frost if j%3==1 else cyan,.56 if j<2 else .19)
        latency=0 if j<2 else rng.randint(1,7)
        a=j*2.4
        for k in range(25):
            u=max(0,min(1,(k-latency)/14))
            size=waves(u)**.38
            offset=0 if j<2 else (.065+.021*j)*u
            pos=(sin(a)*offset, -3.46*u+offset*.62, .7*u-2.15*u*u+cos(a)*offset*.57)
            if j==1:
                pos=(.105*size,pos[1]-.029,pos[2]+.102*size)
            w=[.157,.042][j] if j<2 else .022+.028*(j%5)/4
            key(o,k,pos,(w*size,w*size*(2.53 if j<2 else 1.62),w*size),(atan2(4.3*u-.7,3.46),0,0))
    for j in range(14):
        o=drop("Impact",frost if j%4==0 else aqua,.31)
        a=TAU*j/14
        h=rng.uniform(.21,.63)
        for k in (0,13,14,16,18,21,24):
            u=max(0,(k-13)/11)
            w=.045*waves(u)**.38
            key(o,k,(u*cos(a),-3.46+u*sin(a),-1.45+h*4*u*(1-u)),(w,w*1.6,w),(.72-u*1.44,0,a))
    for j in range(2):
        o=trail("Ripple",cyan if j else frost,[(cos(k*TAU/32),sin(k*TAU/32),0) for k in range(33)],.025,False)
        for k in (0,13,15,17,19,21,24):
            u=max(0,(k-13)/11)
            r=.88*sqrt(u)*(1-j*.25)
            key(o,k,(0,-3.46,-1.445),(r,r,waves(u)))
    return 10, (0,-1.66,-.46), 4.75, (4,1,1.47), -1.48


def plume(mat,rng):
    vapor=[mat("Haze",c,.94,alpha) for c,alpha in
           [((.46,.56,.24),.25),((.94,.82,.44),.21),((.71,.78,.39),.29)]]
    edge=mat("Wisps",(.96,.94,.65),.43,.59)
    for i in range(19):
        o=drop("Turbulence",vapor[i%3],0,.26)
        phase=i*2.39996
        delay=i%7
        amp=rng.uniform(.35,.68)
        for k in range(0,49,3):
            u=max(0,min(1,(k-delay)/(48-delay)))
            a=phase+u*2.92
            rise=u*(.45+i%3*.19)
            w=amp*waves(u)**.55
            d=(1-(1-u)**3)*(1.13+1.33*(i%6)/5)
            key(o,k,(sin(a)*u*.95,d,cos(a)*.84*u+rise),(w,w*1.21,w*.85),(u*2,phase,u*1.3))
    for j in range(5):
        path=[]
        for k in range(29):
            t=k/28
            a=4.8*t
            path.append((cos(a)*.36,1.64*t,.46*t+.235*sin(a)))
        o=trail("Wake",edge,path,.024)
        for k in (0,2,6,10,16,21,29,35,48):
            u=min(1,max(0,(k-j)/29))
            s=waves(u)**.62
            key(o,k,(.26*cos(j*2.4),1.6*u,.36*u),(.78*s,1.08*s,s),(.1,2.4*j+.5*u,0))
    return 18,(0,1.52,.35),4.16,(3.4,-1.8,1.25),-.85


def dash(mat,rng):
    gold = mat("Amber",(.98,.4,.04),.27,.94,.26)
    glow = mat("Flash",(1,.89,.51),.18,.92,.14)
    for j in range(19):
        a=j*2.39996
        side=(1 if j%2 else -1)
        base=rng.uniform(.41,1)
        o=trail("Slipstream",glow if j%3 else gold,[(side*.15*sin(k*pi/16),k/16,0) for k in range(17)],
                rng.uniform(.012,.041))
        for k in range(18):
            u=max(0,min(1,(k-j%5)/12))
            s=waves(u)**.58
            key(o,k,(side*base*(.6+u*.47),1.76*u,cos(a)*.58+.23*u),
                (s,s*(1+j%4*.33),s),(.02*cos(a),0,-.1*side))
    return 8,(0,1.75,0),4.39,(3,-1.2,2.4),-.77


def stun(mat,rng):
    glow=mat("Corona",(1,.62,.055),.21,.95,.16)
    star=mat("Glimmer",(1,.895,.42),.19,1,.3)
    for j in range(2):
        o=trail("Orbit",glow if j==0 else star,
                [(cos(i*.109),sin(i*.109),0) for i in range(41)],.035 if j==0 else .015)
        for k in range(0,25,2):
            key(o,k,(0,0,j*.1),(.93-j*.14,.93-j*.14,1),(.184,.08,k*TAU/24+j*pi))
    for j in range(6):
        o=spark(star if j%2 else glow)
        for k in range(0,25,2):
            a=k*TAU/24+j*TAU/6
            r=1 if j%2 else .75
            v=(.84+.23*sin(3*a))*(1 if j%2 else .54)
            key(o,k,(cos(a)*r,sin(a)*r,.14*sin(2*a)+.14),(v,v,v),(-.41,k*TAU/24,1.1))
    return 4,(0,0,.08),2.91,(3.1,-1.46,1.57),-.48


def generate(reset, output, bind, mat, studio, render, report):
    for label, build in [("Spit",spit),("Puff",plume),("Dash",dash),("Stun",stun)]:
        scene=reset()
        frame,center,width,view,z=build(mat,Random(801))
        center=Vector(center)
        for o in list(scene.objects):
            bind(o,label)
        report["assets"][label]=output(scene,label,[label])
        scene.frame_set(frame+1)
        studio(scene,center,width,z,True)
        scene.render.resolution_x=scene.render.resolution_y=512
        scene.cycles.samples=16
        render(scene,label,center,view)
