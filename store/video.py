import subprocess
src=open("store/asc_oku.py").read(); exec(src[:src.index('r=get(f"/v1/builds')])
v=get(f"/v1/apps/{A}/appStoreVersions?limit=1")["data"][0]["id"]
for l in get(f"/v1/appStoreVersions/{v}/appStoreVersionLocalizations")["data"]:
    for s in get(f"/v1/appStoreVersionLocalizations/{l['id']}/appPreviewSets")["data"]:
        for p in get(f"/v1/appPreviewSets/{s['id']}/appPreviews")["data"]:
            a=p["attributes"]; print("## video",l["attributes"]["locale"],s["attributes"]["previewType"],a["fileName"],a["fileSize"])
            t=urllib.request.urlopen(a["videoUrl"]).read().decode(); print("\n".join("  - "+x for x in t.splitlines() if "RESOLUTION" in x)[:3000])
            subprocess.run(["ffmpeg","-v","error","-y","-i",a["videoUrl"],"-c","copy","-movflags","+faststart","Rushpaca-Tanitim.mp4"],check=True)
