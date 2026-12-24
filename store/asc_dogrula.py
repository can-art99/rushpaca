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
