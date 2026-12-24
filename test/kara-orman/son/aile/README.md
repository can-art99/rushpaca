# Aile buluşması finali

`build.py`, 8. bölümü olan bir sayfaya (test ya da ana oyun) yakın çekim kavuşma sahnesini, "Baştan oyna" ve "Aileyi gör" seçeneklerini ekler:

    python3 build.py GIRDI.html CIKTI.html

- `src/family.js`: hareketler, yavaş çekim hızı (`cineRate`), yerler (`CINE`), kamera anahtarları (`CINE_CAM`), kalpler.
- `src/scene.js`: sahnenin akışı, alt yazılar, sesler, atlama.
- Test sayfasında `?harita=aile` sahneyi, `?ekran=son|ana|sahne` yalnız ekran düzenini açar (3B gerekmez).

Denemeler tarayıcısız çalışır (headless WebGL2). Bir klasöre `npm i gl@next jsdom pngjs`, sonra `MODS=<klasör>`:

    node tools/look.cjs SAYFA.html /tmp/kare_        # kareler
    KEY=rushpaca.kilim.desert.1 node tools/flow.cjs TEST.html ANA.html   # kayıt, atlama, kesinti
    node tools/ayni.cjs ESKI.html YENI.html          # bölümler eskisiyle aynı mı
