"""App Store Connect'teki Rushpaca kaydini SALT OKUR (yalniz GET). Iletisim bilgisi gibi kisisel alanlarda sadece dolu/bos yazar."""
import json, os, time, urllib.parse, urllib.request
import jwt
API="https://api.appstoreconnect.apple.com"
def tok():
    n=int(time.time()); return jwt.encode({"iss":os.environ["ISSUER"],"iat":n,"exp":n+900,"aud":"appstoreconnect-v1"},open(os.environ["P8_PATH"]).read(),algorithm="ES256",headers={"kid":os.environ["KEY"]})
def get(p):
    try:
        with urllib.request.urlopen(urllib.request.Request(API+p,headers={"Authorization":"Bearer "+tok()})) as r: return json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        m=json.loads(e.read() or b"{}").get("errors",[{}])[0]; print("  !",p.split("?")[0],e.code,m.get("title")); return {"data":[]}
def show(t,d,hide=()):
    print("##",t)
    for x in (d if isinstance(d,list) else [d] if d else []):
        a=x.get("attributes",{}); print("  -",x["type"],json.dumps({k:(("dolu" if v else "bos") if k in hide else v) for k,v in a.items()},ensure_ascii=False)[:1500])
app=get("/v1/apps?"+urllib.parse.urlencode({"filter[bundleId]":"com.canart99.rushpaca"}))["data"][0]; A=app["id"]
r=get(f"/v1/builds?filter[app]={A}&sort=-uploadedDate&limit=30&include=preReleaseVersion")
inc={x["id"]:x["attributes"]["version"] for x in r.get("included",[]) if x["type"]=="preReleaseVersions"}
print("## derleme -> surum",[(b["attributes"]["version"],inc.get((b["relationships"]["preReleaseVersion"].get("data") or {}).get("id"))) for b in r["data"]])
av=get(f"/v1/apps/{A}/appAvailabilityV2")["data"]["id"]; n=[];u=f"/v2/appAvailabilities/{av}/territoryAvailabilities?limit=200&include=territory"
t=get(u); print("## ulkeler",len(t["data"]),"satista",sum(x["attributes"]["available"] for x in t["data"]))
for x in t["data"]:
    k=x["relationships"]["territory"]["data"]["id"]; c=x["attributes"].get("contentStatuses") or []
    if k in("CHN","VNM","KOR","TUR","DEU","USA","BRA") or not x["attributes"]["available"]: print("  -",k,x["attributes"]["available"],c)

for v in get(f"/v1/apps/{A}/appStoreVersions?limit=1")["data"]:
    for l in get(f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations")["data"]:
        r=get(f"/v1/appStoreVersionLocalizations/{l['id']}/placements?include=image"); print("## yerlesim",l["attributes"]["locale"])
        for x in r["data"]: print("  -",x["id"],x["attributes"],(x.get("relationships",{}).get("image",{}).get("data") or {}).get("id"))
        for x in r.get("included",[]): print("  - resim",x["id"],{k:w for k,w in x["attributes"].items() if k in("fileName","fileSize","state","createdDate","uploadedDate")})
