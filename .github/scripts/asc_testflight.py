"""Yüklenen derlemeyi bekler, şifreleme cevabını verir ve dahili TestFlight grubuna ekler.
Mağaza incelemesine hiçbir şey göndermez."""
import json, os, sys, time, urllib.parse, urllib.request
import jwt

KEY, ISSUER, P8 = os.environ["KEY"], os.environ["ISSUER"], os.environ["P8_PATH"]
BUNDLE, VERSION = os.environ["BUNDLE_ID"], os.environ["BUILD_VERSION"]
GROUP = os.environ.get("GROUP_NAME", "")
API = "https://api.appstoreconnect.apple.com/v1"

def token():
    now = int(time.time())
    return jwt.encode({"iss": ISSUER, "iat": now, "exp": now + 1100, "aud": "appstoreconnect-v1"},
                      open(P8).read(), algorithm="ES256", headers={"kid": KEY})

def call(method, path, body=None):
    url = path if path.startswith("http") else API + path
    req = urllib.request.Request(url, method=method, data=json.dumps(body).encode() if body else None,
                                 headers={"Authorization": "Bearer " + token(), "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req) as r:
            raw = r.read()
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        print(method, path, e.code, e.read().decode()[:600]); raise

app = call("GET", "/apps?" + urllib.parse.urlencode({"filter[bundleId]": BUNDLE}))["data"][0]["id"]
q = urllib.parse.urlencode({"filter[app]": app, "filter[version]": VERSION})
build = None
for _ in range(int(os.environ.get('WAIT_STEPS', '60'))):  # varsayilan ~30 dk
    data = call("GET", "/builds?" + q)["data"]
    if data:
        build = data[0]
        state = build["attributes"].get("processingState")
        print("derleme", VERSION, state)
        if state == "VALID": break
        if state in ("FAILED", "INVALID"): sys.exit("Apple derlemeyi reddetti: " + state)
    else:
        print("derleme henüz görünmüyor", VERSION)
    time.sleep(30)
else:
    sys.exit("Derleme zamanında işlenmedi")

bid = build["id"]

notes_file = os.environ.get("NOTES_FILE", "ios/TestFlight-notlar.txt")
if os.path.exists(notes_file):
    notes = open(notes_file, encoding="utf-8").read().strip()[:4000]
    # Apple alan adı: yeni API "whatsNew", eski "whatToTest"
    field = lambda l: "whatToTest" if "whatToTest" in l.get("attributes", {}) else "whatsNew"
    locs = call("GET", f"/builds/{bid}/betaBuildLocalizations")["data"]
    if locs:
        for l in locs:
            call("PATCH", f"/betaBuildLocalizations/{l['id']}", {"data": {"type": "betaBuildLocalizations",
                 "id": l["id"], "attributes": {field(l): notes}}})
    else:
        locale = call("GET", f"/apps/{app}")["data"]["attributes"].get("primaryLocale") or "tr"
        call("POST", "/betaBuildLocalizations", {"data": {"type": "betaBuildLocalizations",
             "attributes": {"locale": locale, "whatsNew": notes},
             "relationships": {"build": {"data": {"type": "builds", "id": bid}}}}})
    print("test notları yazıldı")
if os.environ.get("NOTES_ONLY"):
    sys.exit(0)
if build["attributes"].get("usesNonExemptEncryption") is None:
    call("PATCH", f"/builds/{bid}", {"data": {"type": "builds", "id": bid,
         "attributes": {"usesNonExemptEncryption": False}}})
    print("şifreleme: yok olarak işaretlendi")

groups = [g for g in call("GET", f"/apps/{app}/betaGroups?limit=50")["data"] if g["attributes"].get("isInternalGroup")]
if GROUP:
    groups = [g for g in groups if g["attributes"]["name"] == GROUP] or groups
for g in groups:
    # Derleme yeni islenince Apple birkac dakika "bulunamadi" diyebiliyor: araliklarla yeniden dene
    for attempt in range(10):
        try:
            call("POST", f"/betaGroups/{g['id']}/relationships/builds", {"data": [{"type": "builds", "id": bid}]})
            print("gruba eklendi:", g["attributes"]["name"]); break
        except urllib.error.HTTPError:
            if attempt == 9: print("gruba eklenemedi:", g["attributes"]["name"])
            else: time.sleep(30)
if not groups: print("Dahili grup bulunamadı")
