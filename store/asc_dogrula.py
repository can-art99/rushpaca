import json
src=open("store/asc_oku.py").read(); exec(src[:src.index('r=get(f"/v1/builds')])
M=json.load(open("store/metin/metin.json"))
for _s in get(f"/v1/reviewSubmissions?filter[app]={A}&limit=5")["data"]: print("## simdi inceleme",_s["attributes"].get("state"),_s["attributes"].get("submittedDate"))
_v=get(f"/v1/apps/{A}/appStoreVersions?limit=1")["data"][0]["attributes"]; print("## simdi surum",_v["versionString"],_v["appVersionState"],_v["releaseType"])
import urllib.request as _u, json as _j
for _c in ("tr","us","de"):
    try:
        _r=_j.loads(_u.urlopen(f"https://itunes.apple.com/lookup?id={A}&country={_c}").read()); print("## simdi magaza",_c,_r["resultCount"],[(q["trackName"],q["version"],q["trackViewUrl"],q.get("formattedPrice")) for q in _r["results"]])
    except Exception as e: print("## simdi magaza hata",_c,e)
raise SystemExit(0) # gonderimden sonra yalniz durum okunur
i=[x for x in get(f"/v1/apps/{A}/appInfos")["data"] if x["attributes"]["state"]=="PREPARE_FOR_SUBMISSION"][0]["id"]
for l in get(f"/v1/appInfos/{i}/appInfoLocalizations")["data"]: print("##",l["attributes"]["locale"],"alt baslik ayni:",l["attributes"]["subtitle"]==M[l["attributes"]["locale"]]["subtitle"])
v=get(f"/v1/apps/{A}/appStoreVersions?limit=1")["data"][0]; print("## surum",v["attributes"]["versionString"],v["attributes"]["appVersionState"],v["attributes"]["releaseType"],"derleme",get(f"/v1/appStoreVersions/{v['id']}/build")["data"]["attributes"]["version"])
for l in get(f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations")["data"]:
    k=l["attributes"]["locale"]; print("##",k,{f:l["attributes"][f]==M[k][f] for f in("description","keywords","promotionalText")})
    for s in get(f"/v1/appStoreVersionLocalizations/{l['id']}/appScreenshotSets")["data"]:
        n=get(f"/v1/appScreenshotSets/{s['id']}/appScreenshots")["data"]; print("  -",s["attributes"]["screenshotDisplayType"],[(x["attributes"]["fileName"],x["attributes"]["assetDeliveryState"]["state"]) for x in n])
print("## inceleme notu ayni:",get(f"/v1/appStoreVersions/{v['id']}/appStoreReviewDetail")["data"]["attributes"]["notes"]==M["review"])
print("## incelemeye gonderim sayisi:",len(get(f"/v1/reviewSubmissions?filter[app]={A}&limit=10")["data"]))

# --- yas siniri ve genel alanlar (salt okuma)
_A=get("/v1/apps?"+urllib.parse.urlencode({"filter[bundleId]":"com.canart99.rushpaca"}))["data"][0]; print("## uygulama",_A["id"],"icerik haklari",_A["attributes"].get("contentRightsDeclaration"))
for _i in get(f"/v1/apps/{_A['id']}/appInfos")["data"]:
    print("## bilgi",_i["id"],{k:v for k,v in _i["attributes"].items() if v is not None})
    _d=get(f"/v1/appInfos/{_i['id']}/ageRatingDeclaration")["data"]; print("## yas beyani",_d and _d["id"])
    for k,v in sorted((_d or {}).get("attributes",{}).items()): print("   yas:",k,"=",v)
    for l in get(f"/v1/appInfos/{_i['id']}/appInfoLocalizations")["data"]: print("   gizlilik adresi",l["attributes"]["locale"],l["attributes"].get("privacyPolicyUrl"))

# --- simge ve son durum (salt okuma)
def _simge(ad,a):
    ic=a.get("iconAssetToken")
    print("  simge",ad,bool(ic))
    if ic:
        u=ic["templateUrl"].replace("{w}","512").replace("{h}","512").replace("{f}","png"); b=urllib.request.urlopen(u).read(); import hashlib,base64; print("   md5",hashlib.md5(b).hexdigest(),len(b)); print("   url",u)
_r=get("/v1/builds?"+urllib.parse.urlencode({"filter[app]":_A["id"],"sort":"-uploadedDate","limit":4}))["data"]
for b in _r: print("## derleme",b["attributes"]["version"],b["attributes"]["processingState"],b["attributes"]["uploadedDate"],"sifreleme",b["attributes"].get("usesNonExemptEncryption"),"sona erdi",b["attributes"]["expired"]); _simge(b["attributes"]["version"],b["attributes"])
_v=get(f"/v1/apps/{_A['id']}/appStoreVersions?limit=1")["data"][0]; _b=get(f"/v1/appStoreVersions/{_v['id']}/build")["data"]; print("## secili",_b["attributes"]["version"],"telif",_v["attributes"].get("copyright"))
for l in get(f"/v1/appStoreVersions/{_v['id']}/appStoreVersionLocalizations")["data"]:
    a=l["attributes"]; print("## adres",a["locale"],"destek",a.get("supportUrl"),"pazarlama",a.get("marketingUrl"))
    for s in get(f"/v1/appStoreVersionLocalizations/{l['id']}/appPreviewSets")["data"]:
        print("  video",s["attributes"]["previewType"],[(p["attributes"]["fileName"],(p["attributes"].get("videoDeliveryState") or {}).get("state")) for p in get(f"/v1/appPreviewSets/{s['id']}/appPreviews")["data"]])
_d=get(f"/v1/appStoreVersions/{_v['id']}/appStoreReviewDetail")["data"]["attributes"]; print("## inceleme iletisim",{k:bool(_d.get(k)) for k in("contactFirstName","contactLastName","contactPhone","contactEmail")},"demo",_d.get("demoAccountRequired"))
show("fiyat",get(f"/v1/appPriceSchedules/{_A['id']}/manualPrices?include=appPricePoint&limit=3").get("included",[]))
_i=[x for x in get(f"/v1/apps/{_A['id']}/appInfos?include=primaryCategory,secondaryCategory")["data"]][0]; print("## kategori",{k:(v.get("data") or {}).get("id") for k,v in _i["relationships"].items() if "ategory" in k})

# --- derlemelerin simgesini depodaki yeni simgeyle karsilastir (salt okuma)
import subprocess, sys, io
subprocess.run([sys.executable,"-m","pip","install","-q","pillow"],check=True)
from PIL import Image, ImageChops, ImageStat
_n=Image.open("store/simge-yeni.png").convert("RGB").resize((128,128)).crop((16,16,112,112))
for b in get("/v1/builds?"+urllib.parse.urlencode({"filter[app]":_A["id"],"sort":"-uploadedDate","limit":60}))["data"]:
    ic=b["attributes"].get("iconAssetToken")
    if not ic: print("## fark",b["attributes"]["version"],"simge yok"); continue
    u=ic["templateUrl"].replace("{w}","512").replace("{h}","512").replace("{f}","png")
    im=Image.open(io.BytesIO(urllib.request.urlopen(u).read())).convert("RGB").resize((128,128)).crop((16,16,112,112))
    print("## fark",b["attributes"]["version"],b["attributes"]["uploadedDate"][:10],round(sum(ImageStat.Stat(ImageChops.difference(im,_n)).mean)/3,1),"orta renk",[round(v) for v in ImageStat.Stat(im).mean])

# --- inceleme durumu (salt okuma)
for _s in get(f"/v1/reviewSubmissions?filter[app]={_A['id']}&limit=5")["data"]: print("## simdi inceleme",_s["attributes"].get("state"),_s["attributes"].get("submittedDate"))
_v=get(f"/v1/apps/{_A['id']}/appStoreVersions?limit=1")["data"][0]["attributes"]; print("## simdi surum",_v["versionString"],_v["appVersionState"],_v["releaseType"])
# durum 1798495063
