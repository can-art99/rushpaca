"""Extract only welded, indexed geometry from source GLBs. Discard scene cameras,
lights, unused textures and duplicate plants. Requires NumPy. Run from project root.
"""
import glob, json, struct
import numpy as np

def extract(pattern):
    with open(glob.glob('assets/'+pattern+'*.glb')[0],'rb') as f:
        f.read(12)
        length=struct.unpack('<I',f.read(4))[0]
        f.read(4)
        doc=json.loads(f.read(length))
        f.read(8)
        data=f.read()
    def arr(key):
        a=doc['accessors'][key]
        view=doc['bufferViews'][a['bufferView']]
        return np.frombuffer(data, {5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']],
            a['count']*{'VEC3':3,'SCALAR':1}[a['type']],offset=view.get('byteOffset',0)+a.get('byteOffset',0))
    prim=doc['meshes'][0]['primitives'][0]
    points=arr(prim['attributes']['POSITION']).reshape(-1,3).astype(float)
    if pattern=='Desert':
        points=points[:,[0,2,1]]*[1,1,-1]
    points,index=np.unique(points.round(6),axis=0,return_inverse=True)
    faces=index[arr(prim['indices'])].reshape(-1,3)
    if pattern=='Llama':
        # Reshape torso and keep original four legs, tail, hips and base of neck.
        faces=faces[~(points[faces,1]>5.35).all(axis=1) | (points[faces,2]<0).all(axis=1)]
        points,faces=points[np.unique(faces)],np.unique(faces,return_inverse=True)[1].reshape(-1,3)
        x,y,z=points.T
        f=np.clip((y-1.25)/1.5,0,1)
        xx=x*.324
        zz=z*.204
        yy=y*.229
        front=z>-.9
        # broaden shins, shorten legs
        xx+=(1-f)*(.23*(x-np.sign(x)*.81))
        zz+=(1-f)*(.106*(z-np.where(front,.78,-2.76)))
        yy+=np.clip((y-1.4)/2,0,1)*.056
        points=np.stack((xx,yy,zz),axis=1)
    else:
        points/=points[:,1].max()
    return [np.rint(points*10000).astype(int).flatten().tolist(),faces.flatten().tolist()]

json.dump({name:extract(name) for name in ('Llama','Cactus','Desert')},open('src/meshes.json','w'),separators=(',',':'))
