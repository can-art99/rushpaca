"""App Store Connect'teki en yuksek derleme numarasini bulur ve son hanesini bir artirir: 30.1 -> 30.2.
Hicbir derleme yoksa 1.1 doner. Sadece okur, hicbir sey degistirmez."""
import os, time, json, urllib.parse, urllib.request
import jwt
KEY, ISSUER, P8, BUNDLE = os.environ["KEY"], os.environ["ISSUER"], os.environ["P8_PATH"], os.environ["BUNDLE_ID"]
API = "https://api.appstoreconnect.apple.com/v1"
def get(path):
    now = int(time.time())
    tok = jwt.encode({"iss": ISSUER, "iat": now, "exp": now + 600, "aud": "appstoreconnect-v1"}, open(P8).read(), algorithm="ES256", headers={"kid": KEY})
    with urllib.request.urlopen(urllib.request.Request(API + path, headers={"Authorization": "Bearer " + tok})) as r:
        return json.loads(r.read())
app = get("/apps?" + urllib.parse.urlencode({"filter[bundleId]": BUNDLE}))["data"][0]["id"]
vs = [b["attributes"]["version"] for b in get("/builds?" + urllib.parse.urlencode({"filter[app]": app, "limit": 200, "fields[builds]": "version"}))["data"]]
key = lambda v: tuple(int(x) for x in v.split(".") if x.isdigit())
best = max(vs, key=key) if vs else "1.0"
parts = [int(x) for x in best.split(".")] + [0]
parts = parts[:2] if len(best.split(".")) >= 2 else parts
parts[-1] += 1
print(".".join(map(str, parts)))
