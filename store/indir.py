import json,os,sys,urllib.request
src=open("store/asc_oku.py").read(); exec(src[:src.index('r=get(f"/v1/builds')])
os.makedirs("eski",exist_ok=True)
def find(o,k=""):
    if isinstance(o,dict):
        if "templateUrl" in o: yield k,o["templateUrl"].replace("{w}",str(o.get("width") or 1600)).replace("{h}",str(o.get("height") or 900)).replace("{f}","jpg").replace("{c}","bb")
        for a,b in o.items(): yield from find(b,a)
    elif isinstance(o,str) and o.startswith("http"): yield k,o
v=get(f"/v1/apps/{A}/appStoreVersions?limit=1")["data"][0]["id"]
L=[l for l in get(f"/v1/appStoreVersions/{v}/appStoreVersionLocalizations")["data"] if l["attributes"]["locale"]=="tr"][0]["id"]
for i in ("31400019-82d1-8027-800a-a22b30282f1c","6a800019-82d1-8027-8027-e5489d0d2fa1"):
    d=get(f"/v1/appAssetLibraryImages/{i}")["data"]
    if not d: continue
    print("##",json.dumps(d.get("attributes"))[:1200])
    for n,(k,u) in enumerate(find(d.get("attributes",{}))):
        try: open(f"eski/{i[:8]}-{n}-{k}.jpg","wb").write(urllib.request.urlopen(u).read())
        except Exception as e: print("  !",k,e)
for s in get(f"/v1/appStoreVersionLocalizations/{L}/appPreviewSets")["data"]:
    for p in get(f"/v1/appPreviewSets/{s['id']}/appPreviews")["data"]:
        print("## video",s["attributes"],p["id"],json.dumps(p["attributes"])[:1500])
        for n,(k,u) in enumerate(find(p["attributes"])):
            try: b=urllib.request.urlopen(u).read(); open(f"eski/video-{n}-{k}"+(".mp4" if k=="videoUrl" else ".jpg"),"wb").write(b); print("  -",k,len(b))
            except Exception as e: print("  !",k,e)
import base64
for n,u in (("cover","https://is1-ssl.mzstatic.com/image/thumb/OLwZTVRONzmGkzYMzqab6Q/900x386bb.jpg"),("search","https://is1-ssl.mzstatic.com/image/thumb/NDdRHLN83o-bEmHxlA6jmQ/720x480bb.jpg"),("video",next(u for k,u in find(p["attributes"]) if k=="previewFrameImage" or k=="image").replace("886x1920","332x720"))):
    b=base64.b64encode(urllib.request.urlopen(u).read()).decode()
    for i in range(0,len(b),1000): print("@@"+n+" "+b[i:i+1000])
