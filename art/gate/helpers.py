import bpy, bmesh, json, os, struct, base64, random
from math import *
from mathutils import Vector,Matrix
from mathutils.geometry import tessellate_polygon
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
root=os.getcwd()
random.seed(568)
rand=random.uniform
V=Vector
assets={}
sand=['b95338','dd7050','f48e62','f8a775','ffbf89','ffe1ad']
teal=['0c414e','156164','108c89','38beb0','8ce4c2']
leaf=['12665b','208565','3c9f70','71bc74','afd479']
coral=['bd3340','f35655','ff8272','ffb081','ffd67c']
gold=['a34d2b','e48b44','ffc369','fff0b7']
ivory='fff3d5'
def linear(c):
 return list(map(lambda k:((k/255+.055)/1.055)**2.4 if k>10 else k/3294.6,bytes.fromhex(c)))+[1.]
mat=bpy.data.materials.new('Rushpaca • Col')
mat.use_nodes=True
nd=mat.node_tree.nodes
vc=nd.new('ShaderNodeVertexColor');vc.layer_name='Col';vc.location=(-450,200)
mat.node_tree.links.new(vc.outputs[0],nd.get('Principled BSDF').inputs[0])
nd.get('Principled BSDF').inputs['Roughness'].default_value=.78
def begin():
 global pts,faces,colors
 pts=[];faces=[];colors=[]
def face(ps,col):
 i=len(pts);pts.extend([tuple(p) for p in ps]);faces.append(list(range(i,len(pts))));colors.append(col)
def bands(rows,cols,closed=True):
 for i,(a,b) in enumerate(zip(rows,rows[1:])):
  for j in range(len(a)):
   t=(j+1)%len(a)
   color=cols(i,j) if callable(cols) else cols[i%len(cols)] if isinstance(cols,list) else cols
   face([a[j],a[t],b[t],b[j]],color)
 if closed:
  face(rows[0][::-1],cols(0,0) if callable(cols) else cols[0] if isinstance(cols,list) else cols)
  face(rows[-1],cols(len(rows)-2,0) if callable(cols) else cols[-1] if isinstance(cols,list) else cols)
def lathe(origin,profile,cols,n=10,phase=0,axis=(0,0,1),irreg=0,closed=True):
 origin=V(origin); rot=V((0,0,1)).rotation_difference(V(axis).normalized())
 ang=[i*tau/n+phase for i in range(n)]; noise=[rand(1-irreg,1+irreg) for i in ang]
 rows=[]
 for z,r,*rest in profile:
  ry,x,y=(rest+[0,0])[:3] if rest else (r,0,0)
  rows.append([origin+rot@V((x+r*cos(a)*u,y+ry*sin(a)*u,z)) for a,u in zip(ang,noise)])
 bands(rows,cols,closed)
def stem(a,b,r,R,c,n=7):
 d=V(b)-V(a);lathe(a,[(0,r),(d.length,R)],c,n,axis=d)
def rock(p,w,h,c,n=7):
 lathe(p,[(0,w*.86),(h*.32,w),(h*.89,w*.72,w*.7,w*.06,0),(h,w*.44)],c,n,irreg=.17)
def box(pos,dims,c,bevel=.065,ang=0):
 x,y,z=[k/2 for k in dims]; r=min(bevel,x*.6,y*.6,z*.6)
 rows=[]
 for t,q in [(-z,r),(-z+r,0),(z-r,0),(z,r)]:
  u=x-q;v=y-q;s=r*.62
  rows.append([V(pos)+Matrix.Rotation(ang,3,'Z')@V((i,j,t)) for i,j in [(u,-v+s),(u,v-s),(u-s,v),(-u+s,v),(-u,v-s),(-u,-v+s),(-u+s,-v),(u-s,-v)]])
 bands(rows,c)
def diamond(center,h,w,c,depth=.025,angle=0):
 o=V(center);t=V((cos(angle),sin(angle),0));up=V((0,0,1));front=V((sin(angle),-cos(angle),0))
 p=[o-t*w,o-up*h,o+t*w,o+up*h]
 for i in range(4):face([p[i-1],p[i],o+front*depth],c)
def flower(x,y,z,s):
 for ring in range(2):
  for i in range(6):
   a=tau*(i+.5*ring)/6
   v=V((cos(a),sin(a),0));q=V((-sin(a),cos(a),0))
   o=V((x,y,z));u=o+v*s*.53+V((0,0,s*.36)); b=o+v*s*(1-.39*ring)+V((0,0,s*(.83+.14*ring)))
   row=[o,u-q*.34*s,b,u+q*.34*s]
   for j in range(4):face([row[j-1],row[j],u+V((0,0,.21*s))],coral[1+ring if j%3 else 2+ring])
   face(row[::-1],coral[ring])
 lathe((x,y,z),[(0,.1*s),(s*.86,.29*s),(1.02*s,.12*s)],gold[2:],6)
def agave(x,y,z,s):
 for j in range(11):
  a=j*2.4;v=V((cos(a),sin(a),0));q=V((-sin(a),cos(a),0))
  u=V((x,y,z));m=u+v*.44*s+V((0,0,s*.32))
  b=u+v*s*(1-.052*j)+V((0,0,s*(.4+.079*j)))
  ring=[u,m-q*.17*s,b,m+q*.17*s]
  for k in range(4):face([ring[k-1],ring[k],m+V((0,0,.16*s))],leaf[1+j%2+k%2])
  face(ring[::-1],leaf[0])