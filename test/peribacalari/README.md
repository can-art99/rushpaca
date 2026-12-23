# Rushpaca · Peribacaları testi

Bu klasör `test/peribacalari-bobcat` dalındaki 6. bölüm içindir. Bu çalışmada ana dal, canlı oyun ve diğer testler değişmedi.

## Kaldığımız yer

- Önceki sürüm `096a814` kullanıcının gönderdiği Bobcat modelini, kayaların etrafından dolaşmayı ve her vaşağın kendi sıçramasında temas kontrolünü içeriyor.
- Bu adımda oyun kodu küçük dosyalara ayrıldı. İlk derlemenin HTML çıktısı önceki sürümle bayt bayt aynı. Bu düzenleme oynanışı veya kare hızını değiştirmiyor.
- Açık konu saldırı anında bildirilen takılma. Sonraki incelemede gerçek cihazda ilk vaşak görünümü, nişan, sıçrama ve iniş sırasında kare sürelerini ayrı ölç. Simülasyon testleri cihaz performansını ölçmez.

## Vaşağın dengesi

Vaşak normalde kurt gibi kovalar: hız, dönüş ve sürü davranışı `src/pursuit.js` içindeki `Zs` ile aynıdır ve değmesi can götürür. Atılma ayrı ve seyrektir. Ayarlar `src/lynx.js` başındaki `CAP_` sabitlerindedir.

- Atılmadan 0,8 saniye önce pati izleri çıkar. Yön son 0,36 saniyede sabitlenir, izlerin üstünden çekilen oyuncu kurtulur.
- Bir vaşak en erken 6 saniyede bir, vaşakların hepsi birlikte en erken 3 saniyede bir atılır. Aynı anda tek vaşak atılır.
- Iskalayan vaşak kısa süre ısıramaz, sonra yavaş koşar.

## Çalışma düzeni

Önce bu klasörde `git log -3 --oneline` ve `git status --short` ile son kaydı ve yerel değişiklikleri kontrol et. Ardından yalnızca ilgili kaynakları aç.

| Konu | Dosya |
| --- | --- |
| Doğma, engelden kaçma, takip, sıçrama | `src/lynx.js` |
| Balon gölgesi, pınarlar ve duraklar | `src/shade.js` |
| Vaşak geometrisi ve adım animasyonu | `src/bobcat.js` |
| Takipçilerin ekrana çizimi | `src/chasers.js` |
| Hareket, temas ve hasar | `src/simulation.js`, `src/physics.js` |
| Harita, engeller ve bölüm hedefleri | `src/cappadocia.js`, `src/chapter-six.js` |
| Kamera, kare döngüsü ve ekran | `src/controls.js`, `src/loop.js`, `src/hud.js` |

Node.js 20 veya üzeri yeterli. Ek paket kurulumu gerekmez.

```sh
cd test/peribacalari
node build.mjs check
node --test lynx.test.mjs
```

Kaynakları değiştirdikten sonra `node build.mjs build`, ardından yukarıdaki iki kontrolü çalıştır. Her tamamlanmış küçük işi test dalında ayrı kaydet. Değişen kaynaklar, üretilen HTML ve `index.sha256` birlikte kaydedilir. Yarım kalan kaynak düzenlemeleri varsa önce farkı incele. Kontrol komutu dosya yazmaz.

## Tek dosyalık çıktı

Kaynak parçaları ortak kapsama eklenir. Sırayı `build.mjs` ve `src/main.js` belirler. `@asset` satırları paketleme sırasında doldurulur. Mevcut `index.html` aynı zamanda motor, model, ses, yazı tipi, arayüz ve lisansların kaynağıdır. Derlemeden önce bu dosyayı silme. HTML dışarıdan değiştiyse araç üzerine yazmayı durdurur. Önce farkı kontrol et ve iki sürümü uzlaştır.
