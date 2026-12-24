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
show("uygulama",app)
for info in get(f"/v1/apps/{A}/appInfos?include=primaryCategory,primarySubcategoryOne,primarySubcategoryTwo,secondaryCategory")["data"]:
    show("appInfo",info); print("  kategori",{k:(v.get("data") or {}).get("id") for k,v in info["relationships"].items() if "ategory" in k})
    show("ad/alt baslik/gizlilik",get(f"/v1/appInfos/{info['id']}/appInfoLocalizations")["data"])
    show("yas beyani",get(f"/v1/appInfos/{info['id']}/ageRatingDeclaration").get("data"))
for v in get(f"/v1/apps/{A}/appStoreVersions?limit=5")["data"]:
    show("surum",v)
    b=get(f"/v1/appStoreVersions/{v['id']}/build").get("data"); show("secili derleme",b)
    for l in get(f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations")["data"]:
        show("metin",l)
        for s in get(f"/v1/appStoreVersionLocalizations/{l['id']}/appScreenshotSets")["data"]:
            n=get(f"/v1/appScreenshotSets/{s['id']}/appScreenshots")["data"]; print("    gorsel",s["attributes"]["screenshotDisplayType"],len(n),[x["attributes"]["fileName"] for x in n])
    show("inceleme bilgisi",get(f"/v1/appStoreVersions/{v['id']}/appStoreReviewDetail").get("data"),("contactFirstName","contactLastName","contactPhone","contactEmail","demoAccountName","demoAccountPassword"))
show("inceleme gonderimleri",get(f"/v1/reviewSubmissions?filter[app]={A}&limit=10")["data"])
pr=get(f"/v1/apps/{A}/appPriceSchedule").get("data"); print("## fiyat plani","var" if pr else "yok")
if pr:
    m=get(f"/v1/appPriceSchedules/{pr['id']}/manualPrices?include=appPricePoint,territory&limit=5"); print("  ",[(x["type"],x["id"][:8] if x["type"]!="territories" else x["id"],x.get("attributes",{}).get("customerPrice")) for x in m.get("included",[])])
av=get(f"/v1/apps/{A}/appAvailabilityV2").get("data"); show("bulunabilirlik",av)
if av: print("  ulke",get(f"/v2/appAvailabilities/{av['id']}/territoryAvailabilities?limit=1").get("meta"))
show("derlemeler",[{"type":x["type"],"attributes":{k:x["attributes"][k] for k in("version","processingState","expired","uploadedDate","usesNonExemptEncryption","minOsVersion")}} for x in get(f"/v1/builds?filter[app]={A}&sort=-uploadedDate&limit=4")["data"]])
print("## test grubu",[(g["attributes"]["name"],g["attributes"]["isInternalGroup"]) for g in get(f"/v1/apps/{A}/betaGroups")["data"]])
f=get(f"/v1/betaFeedbackScreenshotSubmissions?filter[app]={A}") if 0 else get(f"/v1/apps/{A}/betaFeedbackScreenshotSubmissions?limit=20"); print("## test geri bildirimi",len(f["data"]))
for x in f["data"]: print("  -",x["attributes"].get("createdDate"),x["attributes"].get("deviceModel"),repr((x["attributes"].get("comment") or "")[:300]))
c=get(f"/v1/apps/{A}/betaFeedbackCrashSubmissions?limit=20"); print("## cokme bildirimi",len(c["data"]))
for x in c["data"]: print("  -",x["attributes"].get("createdDate"),x["attributes"].get("deviceModel"),repr((x["attributes"].get("comment") or "")[:300]))
