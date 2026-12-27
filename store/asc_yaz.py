"""Rushpaca magaza sayfasini gunceller: metin, gorsel, genis gorsel, derleme secimi. INCELEMEYE GONDERMEZ (reviewSubmissions hic kullanilmaz)."""
import glob, hashlib, json, os, sys, time, urllib.parse, urllib.request
import jwt
API="https://api.appstoreconnect.apple.com"; H=os.path.dirname(os.path.abspath(__file__))
def tok():
    n=int(time.time()); return jwt.encode({"iss":os.environ["ISSUER"],"iat":n,"exp":n+900,"aud":"appstoreconnect-v1"},open(os.environ["P8_PATH"]).read(),algorithm="ES256",headers={"kid":os.environ["KEY"]})
def call(m,p,b=None,soft=False):
    r=urllib.request.Request(API+p,method=m,data=json.dumps(b).encode() if b is not None else None,headers={"Authorization":"Bearer "+tok(),"Content-Type":"application/json"})
    for k in range(4):
        try:
            with urllib.request.urlopen(r) as x: d=x.read(); return json.loads(d) if d else {}
        except urllib.error.HTTPError as e:
            t=e.read().decode()
            if e.code>=500 and k<3: time.sleep(6); continue
            print("  !",m,p.split("?")[0],e.code,[(q.get("title"),q.get("detail")) for q in json.loads(t or "{}").get("errors",[])][:3])
            if soft: return None
            raise
def patch(t,i,a): return call("PATCH",f"/v1/{t}/{i}",{"data":{"type":t,"id":i,"attributes":a}})
def put(ops,data):
    for o in ops:
        q=urllib.request.Request(o["url"],method=o["method"],data=data[o["offset"]:o["offset"]+o["length"]],headers={h["name"]:h["value"] for h in o["requestHeaders"]}); urllib.request.urlopen(q).read()
app=call("GET","/v1/apps?"+urllib.parse.urlencode({"filter[bundleId]":"com.canart99.rushpaca"}))["data"][0]["id"]
if "surum=1.1" in os.environ["ADIM"].split() and not any(v["attributes"]["versionString"]=="1.1" for v in call("GET",f"/v1/apps/{app}/appStoreVersions?limit=5")["data"]):
    x=call("POST","/v1/appStoreVersions",{"data":{"type":"appStoreVersions","attributes":{"platform":"IOS","versionString":"1.1","releaseType":"MANUAL"},"relationships":{"app":{"data":{"type":"apps","id":app}}}}})["data"]; print("surum acildi",x["attributes"]["versionString"],x["attributes"]["appVersionState"]); time.sleep(10)
ver=[v for v in call("GET",f"/v1/apps/{app}/appStoreVersions?limit=5")["data"] if v["attributes"]["appVersionState"] in("PREPARE_FOR_SUBMISSION","READY_FOR_REVIEW")][0]["id"]; ver2=ver
locs={l["attributes"]["locale"]:l for l in call("GET",f"/v1/appStoreVersions/{ver}/appStoreVersionLocalizations")["data"]}
M=json.load(open(H+"/metin/metin.json")); todo=os.environ["ADIM"].split()
DIL=(("en-US","EN"),) if "yalniz-en" in todo else (("tr","TR"),("en-US","EN"))
if "taslaktan-cikar" in todo: # duzenleme icin surumu gonderilmemis taslaktan cikarir
    for r in call("GET",f"/v1/reviewSubmissions?filter[app]={app}&filter[platform]=IOS&limit=20")["data"]:
        if r["attributes"]["state"]=="READY_FOR_REVIEW" and not r["attributes"].get("submittedDate"):
            for x in call("GET",f"/v1/reviewSubmissions/{r['id']}/items")["data"]: call("DELETE",f"/v1/reviewSubmissionItems/{x['id']}"); print("taslaktan cikti")
    time.sleep(5); print("surum",call("GET",f"/v1/appStoreVersions/{ver}")["data"]["attributes"]["appVersionState"])
if "envideoyenile" in todo: # Ingilizce sayfadaki eski video (yedegi git gecmisinde)
    for st in call("GET",f"/v1/appStoreVersionLocalizations/{locs['en-US']['id']}/appPreviewSets")["data"]:
        for x in call("GET",f"/v1/appPreviewSets/{st['id']}/appPreviews")["data"]:
            assert x["attributes"]["fileName"]=="Rushpaca-Tanitim-EN.mp4"; call("DELETE",f"/v1/appPreviews/{x['id']}"); print("eski EN video kaldirildi",st["attributes"]["previewType"])
if "metin" in todo:
    info=[i for i in call("GET",f"/v1/apps/{app}/appInfos")["data"] if i["attributes"]["state"]=="PREPARE_FOR_SUBMISSION"][0]["id"]
    il={l["attributes"]["locale"]:l["id"] for l in call("GET",f"/v1/appInfos/{info}/appInfoLocalizations")["data"]}
    for k in("tr","en-US"):
        patch("appInfoLocalizations",il[k],{"subtitle":M[k]["subtitle"]}); patch("appStoreVersionLocalizations",locs[k]["id"],{f:M[k][f] for f in("description","keywords","promotionalText")}); print("metin yazildi",k)
    patch("appStoreReviewDetails",call("GET",f"/v1/appStoreVersions/{ver}/appStoreReviewDetail")["data"]["id"],{"notes":M["review"]}); print("inceleme notu yazildi")
if "gorsel" in todo:
    os.makedirs("yedek",exist_ok=True)
    for k,L in DIL:
        sets={s["attributes"]["screenshotDisplayType"]:s["id"] for s in call("GET",f"/v1/appStoreVersionLocalizations/{locs[k]['id']}/appScreenshotSets")["data"]}
        for typ,d in(("APP_IPHONE_67","buyuk-1320x2868"),("APP_IPHONE_61","orta-1206x2622")):
            files=sorted(glob.glob(f"{H}/gorsel/{L}/{d}/*.jpg")); assert len(files)==8
            if typ in sets:
                for x in call("GET",f"/v1/appScreenshotSets/{sets[typ]}/appScreenshots")["data"]:
                    a=x["attributes"]; im=a.get("imageAsset")
                    if im:
                        u=im["templateUrl"].replace("{w}",str(im["width"])).replace("{h}",str(im["height"])).replace("{f}","jpg"); open(f"yedek/{k}-{typ}-{a['fileName']}","wb").write(urllib.request.urlopen(u).read())
                    call("DELETE",f"/v1/appScreenshots/{x['id']}"); print("yedeklenip kaldirildi",k,a["fileName"])
            else: sets[typ]=call("POST","/v1/appScreenshotSets",{"data":{"type":"appScreenshotSets","attributes":{"screenshotDisplayType":typ},"relationships":{"appStoreVersionLocalization":{"data":{"type":"appStoreVersionLocalizations","id":locs[k]["id"]}}}}})["data"]["id"]
            ids=[]
            for f in files:
                b=open(f,"rb").read(); s=call("POST","/v1/appScreenshots",{"data":{"type":"appScreenshots","attributes":{"fileName":os.path.basename(f),"fileSize":len(b)},"relationships":{"appScreenshotSet":{"data":{"type":"appScreenshotSets","id":sets[typ]}}}}})["data"]
                put(s["attributes"]["uploadOperations"],b); patch("appScreenshots",s["id"],{"uploaded":True,"sourceFileChecksum":hashlib.md5(b).hexdigest()}); ids.append(s["id"])
            for _ in range(40):
                st=[call("GET",f"/v1/appScreenshots/{i}")["data"]["attributes"]["assetDeliveryState"] for i in ids]
                if all(q["state"] in("COMPLETE","FAILED") for q in st): break
                time.sleep(6)
            call("PATCH",f"/v1/appScreenshotSets/{sets[typ]}/relationships/appScreenshots",{"data":[{"type":"appScreenshots","id":i} for i in ids]})
            print("gorsel",k,typ,[q["state"] for q in st],[q.get("errors") for q in st if q.get("errors")])
if "genis" in todo:
    lib=call("GET",f"/v1/apps/{app}/assetLibrary",soft=True); lib=(lib or {}).get("data",{}).get("id",app)
    for f,pt in(("sayfa-basligi.png","PRODUCT_PAGE_HEADER_ASSET"),("arama.jpg","APP_STORE_SEARCH_RESULTS_ASSET")):
        b=open(f"{H}/gorsel/genis/{f}","rb").read()
        r=call("POST","/v1/appAssetLibraryImages",{"data":{"type":"appAssetLibraryImages","attributes":{"category":"CREATIVE_ASSETS","fileName":f,"fileSize":len(b)},"relationships":{"assetLibrary":{"data":{"type":"appAssetLibraries","id":lib}}}}},soft=True)
        if not r: continue
        i=r["data"]["id"]; put(r["data"]["attributes"]["uploadOperations"],b); patch("appAssetLibraryImages",i,{"uploaded":True})
        for _ in range(40):
            a=call("GET",f"/v1/appAssetLibraryImages/{i}")["data"]["attributes"]
            if a.get("state") not in("AWAITING_UPLOAD","UPLOAD_COMPLETE"): break
            time.sleep(6)
        print("genis",f,a.get("state"))
        for k in("tr","en-US"):
            q=call("POST","/v1/appAssetLibraryPlacements",{"data":{"type":"appAssetLibraryPlacements","attributes":{"placementType":pt},"relationships":{"appStoreVersionLocalization":{"data":{"type":"appStoreVersionLocalizations","id":locs[k]["id"]}},"image":{"data":{"type":"appAssetLibraryImages","id":i}}}}},soft=True); print("  yerlesim",k,pt,bool(q),(q or {}).get("data",{}).get("attributes"))
if "eskivideosil" in todo: # yedegi store/yedek/Rushpaca-Tanitim.mp4
    for st in call("GET",f"/v1/appStoreVersionLocalizations/{locs['tr']['id']}/appPreviewSets")["data"]:
        for x in call("GET",f"/v1/appPreviewSets/{st['id']}/appPreviews")["data"]:
            if x["id"]=="6617855c-ae68-4fc2-a9c7-1840cb37bc1a" and x["attributes"]["fileName"]=="Rushpaca-Tanitim.mp4": call("DELETE",f"/v1/appPreviews/{x['id']}"); print("kaldirildi",x["attributes"]["fileName"])
        print("kalan video",len(call("GET",f"/v1/appPreviewSets/{st['id']}/appPreviews")["data"]))
if "video" in todo: # store/video/Rushpaca-Tanitim-{TR,EN}.mp4 ; kapak karesi 2.87 sn
    isler=[]
    for k,L in DIL:
        f=f"{H}/video/Rushpaca-Tanitim-{L}.mp4"; b=open(f,"rb").read(); ad=os.path.basename(f)
        sets={q["attributes"]["previewType"]:q["id"] for q in call("GET",f"/v1/appStoreVersionLocalizations/{locs[k]['id']}/appPreviewSets")["data"]}
        for typ in("IPHONE_67","IPHONE_61"):
            if typ not in sets: sets[typ]=call("POST","/v1/appPreviewSets",{"data":{"type":"appPreviewSets","attributes":{"previewType":typ},"relationships":{"appStoreVersionLocalization":{"data":{"type":"appStoreVersionLocalizations","id":locs[k]["id"]}}}}})["data"]["id"]
            var=[x["attributes"]["fileName"] for x in call("GET",f"/v1/appPreviewSets/{sets[typ]}/appPreviews")["data"]]
            if var: print("bu kumede zaten video var, atlandi",k,typ,var); continue
            x=call("POST","/v1/appPreviews",{"data":{"type":"appPreviews","attributes":{"fileName":ad,"fileSize":len(b),"mimeType":"video/mp4"},"relationships":{"appPreviewSet":{"data":{"type":"appPreviewSets","id":sets[typ]}}}}})["data"]
            put(x["attributes"]["uploadOperations"],b); patch("appPreviews",x["id"],{"uploaded":True,"sourceFileChecksum":hashlib.md5(b).hexdigest()}); isler.append((k,typ,x["id"])); print("yuklendi",k,typ,ad,flush=True)
    for _ in range(120):
        d={i:call("GET",f"/v1/appPreviews/{i}")["data"]["attributes"] for *_x,i in isler}
        du={i:(a.get("videoDeliveryState") or a.get("assetDeliveryState") or {}) for i,a in d.items()}
        if all(q.get("state") in("COMPLETE","FAILED") for q in du.values()): break
        time.sleep(15)
    for k,typ,i in isler:
        if du[i].get("state")=="COMPLETE": call("PATCH",f"/v1/appPreviews/{i}",{"data":{"type":"appPreviews","id":i,"attributes":{"previewFrameTimeCode":"00:00:02:26"}}},soft=True)
        a=call("GET",f"/v1/appPreviews/{i}")["data"]["attributes"]; print("video",k,typ,a["fileName"],du[i].get("state"),du[i].get("errors"),"kapak",a.get("previewFrameTimeCode"))
if "altkategori" in todo:
    info=[i for i in call("GET",f"/v1/apps/{app}/appInfos")["data"] if i["attributes"]["state"]=="PREPARE_FOR_SUBMISSION"][0]["id"]
    R=lambda k:{"data":{"type":"appCategories","id":k}}
    call("PATCH",f"/v1/appInfos/{info}",{"data":{"type":"appInfos","id":info,"relationships":{"primaryCategory":R("GAMES"),"primarySubcategoryOne":R("GAMES_ACTION"),"primarySubcategoryTwo":R("GAMES_ADVENTURE")}}})
    q=call("GET",f"/v1/appInfos/{info}?include=primaryCategory,primarySubcategoryOne,primarySubcategoryTwo")["data"]["relationships"]; print("kategori",{k:(q[k].get("data") or {}).get("id") for k in("primaryCategory","primarySubcategoryOne","primarySubcategoryTwo")})
if "kayit" in todo: # inceleme eki: yarim kalan eki kaldirir, kucultulmus kaydi yukler
    d=call("GET",f"/v1/appStoreVersions/{ver}/appStoreReviewDetail")["data"]["id"]
    for x in call("GET",f"/v1/appStoreReviewDetails/{d}/appStoreReviewAttachments")["data"]:
        if (x["attributes"].get("assetDeliveryState") or {}).get("state")=="AWAITING_UPLOAD": call("DELETE",f"/v1/appStoreReviewAttachments/{x['id']}"); print("ek: yarim kalan kaldirildi",x["attributes"]["fileSize"])
    f=H+"/ek/Rushpaca-Ekran-Kaydi.mp4"; b=open(f,"rb").read()
    x=call("POST","/v1/appStoreReviewAttachments",{"data":{"type":"appStoreReviewAttachments","attributes":{"fileName":os.path.basename(f),"fileSize":len(b)},"relationships":{"appStoreReviewDetail":{"data":{"type":"appStoreReviewDetails","id":d}}}}})["data"]
    put(x["attributes"]["uploadOperations"],b); patch("appStoreReviewAttachments",x["id"],{"uploaded":True,"sourceFileChecksum":hashlib.md5(b).hexdigest()}); print("ek: yuklendi",len(b),flush=True)
if "inceleme-notu" in todo:
    d=call("GET",f"/v1/appStoreVersions/{ver}/appStoreReviewDetail")["data"]["id"]; ek=call("GET",f"/v1/appStoreReviewDetails/{d}/appStoreReviewAttachments")["data"]
    print("ek",[(os.path.splitext(x["attributes"]["fileName"])[1],x["attributes"]["fileSize"],(x["attributes"].get("assetDeliveryState") or {}).get("state")) for x in ek])
    if ek: patch("appStoreReviewDetails",d,{"notes":M["review"]}); print("not ayni:",call("GET",f"/v1/appStoreReviewDetails/{d}")["data"]["attributes"]["notes"]==M["review"])
    else: print("ek yok, not degistirilmedi")
if "guncelleme" in todo: # 1.1 metinleri
    for k in("tr","en-US"):
        f={q:M[k][q] for q in("description","whatsNew","keywords","promotionalText")}; patch("appStoreVersionLocalizations",locs[k]["id"],f); g=call("GET",f"/v1/appStoreVersionLocalizations/{locs[k]['id']}")["data"]["attributes"]; print("metin ayni",k,all(g[q]==f[q] for q in f))
        for ty,se,ic in(("gorsel","appScreenshotSets","appScreenshots"),("video","appPreviewSets","appPreviews")): print("  tasinan",k,ty,[len(call("GET",f"/v1/{se}/{z['id']}/{ic}")["data"]) for z in call("GET",f"/v1/appStoreVersionLocalizations/{locs[k]['id']}/{se}")["data"]])
    q=call("GET",f"/v1/appStoreVersions/{ver}/appStoreReviewDetail")["data"]; patch("appStoreReviewDetails",q["id"],{"notes":M["review"]}); print("inceleme notu yazildi, iletisim",bool(q["attributes"].get("contactEmail")),"ek",len(call("GET",f"/v1/appStoreReviewDetails/{q['id']}/appStoreReviewAttachments")["data"]))
for t in todo:
    if t.startswith("derleme="):
        n=t.split("=")[1]; bl=call("GET","/v1/builds?"+urllib.parse.urlencode({"filter[app]":app,"filter[version]":n}))["data"]; assert len(bl)==1 and bl[0]["attributes"]["processingState"]=="VALID",bl
        call("PATCH",f"/v1/appStoreVersions/{ver}/relationships/build",{"data":{"type":"builds","id":bl[0]["id"]}}); print("secilen derleme",call("GET",f"/v1/appStoreVersions/{ver}/build")["data"]["attributes"]["version"])
if "denetle" in todo: # taslak gonderime ekleyip Apple'in eksik listesini okur; submitted alani hic yazilmaz
    ds=[r for r in call("GET",f"/v1/reviewSubmissions?filter[app]={app}&filter[platform]=IOS&limit=20")["data"]]; print("var olan gonderimler",[r["attributes"].get("state") for r in ds])
    ds=[r for r in ds if r["attributes"].get("state")=="READY_FOR_REVIEW"] if ds else ds
    for _ in range(60): # ekin yuklenmesini en cok 10 dk bekle
        dd=call("GET",f"/v1/appStoreVersions/{ver}/appStoreReviewDetail")["data"]["id"]; e2=[(x["attributes"]["fileSize"],(x["attributes"].get("assetDeliveryState") or {}).get("state")) for x in call("GET",f"/v1/appStoreReviewDetails/{dd}/appStoreReviewAttachments")["data"]]
        if e2 and all(q[1] in("COMPLETE","FAILED","UPLOAD_COMPLETE") for q in e2): break
        time.sleep(10)
    print("ek son",e2)
    if True:
        r=ds[0] if ds else call("POST","/v1/reviewSubmissions",{"data":{"type":"reviewSubmissions","attributes":{"platform":"IOS"},"relationships":{"app":{"data":{"type":"apps","id":app}}}}})["data"]
        q=urllib.request.Request(API+"/v1/reviewSubmissionItems",method="POST",data=json.dumps({"data":{"type":"reviewSubmissionItems","relationships":{"reviewSubmission":{"data":{"type":"reviewSubmissions","id":r["id"]}},"appStoreVersion":{"data":{"type":"appStoreVersions","id":ver}}}}}).encode(),headers={"Authorization":"Bearer "+tok(),"Content-Type":"application/json"})
        try:
            with urllib.request.urlopen(q) as x: print("eksik yok, taslaga eklendi",json.loads(x.read())["data"]["attributes"].get("state"))
        except urllib.error.HTTPError as e:
            for z in json.loads(e.read() or b"{}").get("errors",[]):
                print("eksik:",z.get("title"),"|",z.get("detail"))
                for k,l in (z.get("meta",{}).get("associatedErrors") or {}).items():
                    for y in l: print("eksik ayrinti:",k.split("/")[2] if k.count("/")>1 else k,y.get("code"),y.get("detail"))
        print("taslak durumu",call("GET",f"/v1/reviewSubmissions/{r['id']}")["data"]["attributes"]); print("surum durumu",call("GET",f"/v1/appStoreVersions/{ver}")["data"]["attributes"]["appVersionState"])
if todo==["GONDER-1.0-30.11"]: # yalniz Erol Can'in acik onayiyla (25 Aralik 2026)
    v=call("GET",f"/v1/appStoreVersions/{ver2}")["data"]["attributes"]; bd=call("GET",f"/v1/appStoreVersions/{ver2}/build")["data"]["attributes"]["version"]
    d=call("GET",f"/v1/appStoreVersions/{ver2}/appStoreReviewDetail")["data"]["id"]; ek=[x["attributes"]["assetDeliveryState"]["state"] for x in call("GET",f"/v1/appStoreReviewDetails/{d}/appStoreReviewAttachments")["data"]]
    ds=[r for r in call("GET",f"/v1/reviewSubmissions?filter[app]={app}&filter[platform]=IOS&limit=20")["data"] if r["attributes"]["state"]=="READY_FOR_REVIEW"]
    it=call("GET",f"/v1/reviewSubmissions/{ds[0]['id']}/items?include=appStoreVersion")["data"]; ids=[(x["relationships"].get("appStoreVersion",{}).get("data") or {}).get("id") for x in it]
    print("son kontrol",v["versionString"],v["appVersionState"],v["releaseType"],"derleme",bd,"ek",ek,"taslak",len(ds),"oge",len(it))
    assert v["versionString"]=="1.0" and v["releaseType"]=="MANUAL" and bd=="30.11" and ek==["COMPLETE"] and len(ds)==1 and ids==[ver2]
    call("PATCH",f"/v1/reviewSubmissions/{ds[0]['id']}",{"data":{"type":"reviewSubmissions","id":ds[0]["id"],"attributes":{"submitted":True}}}); time.sleep(8)
    print("gonderildi",call("GET",f"/v1/reviewSubmissions/{ds[0]['id']}")["data"]["attributes"],"surum",call("GET",f"/v1/appStoreVersions/{ver2}")["data"]["attributes"]["appVersionState"])
    sys.exit()
print("bitti; incelemeye gonderim yapilmadi")
