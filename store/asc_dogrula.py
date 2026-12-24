import json
src=open("store/asc_oku.py").read(); exec(src[:src.index('r=get(f"/v1/builds')])
M=json.load(open("store/metin/metin.json"))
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
