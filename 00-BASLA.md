# Rushpaca • 17 Aralık 2026

[GitHub kaynak sürümü](https://github.com/can-art99/rushpaca/tree/4dd983f058a117be5a160afd62bc4a36633dfa94) • main • 4dd983f

## Hızlı başlangıç

Arşivi tamamen çıkar. Hazır Hatıra Kilimi oyununu bilgisayarda WebGL 2 destekli tarayıcıyla index.html üzerinden aç. En yeni deneme test/can-dengesi/index.html içinde. Bu sürümde tilki ve kurt hasarı sonrası koruma süreleri değişir ve kırmızı elma can kazandırır.

Klasörü editöründe aç. Başka bir kodlama asistanına ZIP ile birlikte aşağıdaki metni verebilirsin.

> Önce 00-BASLA.md dosyasını oku. Ana oyun web/main, en yeni deney web/balance içinde. Güncel kaynakları düzenle ve node check-export.mjs çalıştır. Kayıt ayrımını koru. Değişiklikleri dist üzerinden önizlet. Ben onaylamadan ana sürümü değiştirme, GitHub'a gönderme veya mağazaya yükleme.

## Geliştirme

Node.js 22 veya 24 ile proje kökünde aşağıdaki komutu çalıştır. npm kurulumu gerekmez.

```sh
node check-export.mjs
```

Komut iki sürümü yeniden oluşturur, JavaScript sözdizimini, kayıt aktarımını, test kayıtlarının ayrılığını ve kilim ilerlemesini kontrol eder. Her düzenlemeden sonra tekrar çalıştır. Yalnızca çıktı almak için node export.mjs kullan. dist yeniden üretilir. Kalıcı değişiklikleri web içinde yap.

Yerel sunucu için Python 3 ile şu komutu çalıştır. Windows'ta python3 yerine py kullanabilirsin.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

- [Ana oyun](http://127.0.0.1:8080/)
- [Can dengesi](http://127.0.0.1:8080/test/can-dengesi/)
- [Sisli Vadi](http://127.0.0.1:8080/test/sisli-vadi/)
- [Serbest Koşu](http://127.0.0.1:8080/test/)

Statik web platformunda derleme komutu olarak node export.mjs, çıktı klasörü olarak dist seç. dist deneyleri de içerir. Yalnızca ana oyun için dist/index.html, privacy.html ve support.html yeterli. Oyuncu ilerlemesi tarayıcıdaki localStorage alanındadır. Alan adı veya port değişirse eski kayıt otomatik taşınmaz.

## Nerede ne var?

| Dosya | İşlev |
| --- | --- |
| web/main/game.js | Hatıra Kilimi. AK oyun kuralları, wM kayıt, rpPacked sahne modelleri, aI sesler, dg(X) kare güncellemesi |
| web/balance/game.js | Bağımsız test kopyası. Elma için rpFood, hasar için E.stun ara |
| Her iki klasörde shell.html ve style.css | Ekran yapısı ve görünüm. @@ işaretli yerleri derleyici doldurur |
| web/assets | Ortak 62 dosya. PCM sesler 24 kHz, mono, 16 bit little-endian. BIN dosyaları oyuna özgü geometri ve animasyon verileridir |
| art/Models ve art/Blender | Güneş Kapısı arşivinden 21 GLB ve 5 Blender projesi. Başlangıç sahnesi Gunes-Vadisi.blend |
| ios/ | Swift kabuğu ve XcodeGen tanımı. Kök index.html dosyasını paketler |
| GITHUB.sha256 | Depodan alınan 36 dosyanın değişiklik öncesi özeti. Git geçmişi dahil değildir |

Ana oyun ve denemenin JS ve CSS dosyaları birbirinden bağımsızdır. Ortak varlığı tek modda değiştirmek için yeni adla kaydet ve sadece ilgili dosyada @@asset:dosya-adı@@ başvurusunu güncelle. GLB değişiklikleri oyuna otomatik aktarılmaz. BIN biçimine dönüştürme veya yeni bir yükleyici gerekir. art/Source tarihsel üretim betiklerini içerir. Bunların sıfırdan çalışması için Kurulum.txt içinde belirtilen ek eski arşivler gerekir. Hazır modelleri düzenlemek ve oyunu derlemek için bunlara ihtiyaç yoktur.

Güncel kod, depoda tek HTML içinde sıkıştırılmıştı. web klasörü bu kodun ayrıştırılıp biçimlendirilmiş halidir. Kısaltılmış isimler ve Three.js motoru korunmuştur. Özgün modül yapısı geri getirilemedi. src, README.md ve tests eski çöl prototipini anlatır. npm run build kökteki oyunu doğrular. Güncel kaynakları derlemek için export.mjs kullan.

## iOS ve sürüm geçişi

Yeni ana oyunu onayladıktan sonra kökteki index.html dosyasını yedekleyip dist/index.html ile değiştir. Mac üzerinde ios klasöründe xcodegen generate çalıştır, Rushpaca.xcodeproj dosyasını Xcode ile aç ve imzalama ekibini seç. Paket kimliğini ios/project.yml içinde kontrol et. Apple anahtarları, sertifikalar ve GitHub Secrets pakete dahil değildir. .github/workflows içindeki özgün otomasyon main dalına gönderimde tetiklenebilir. Yeni depoya aktarırken önce bunu incele.

Bu bir web ve iOS kaynak paketidir. Unity, Godot veya Android için yerel proje içermez. GLB modelleri başka bir motora aktarılabilir. Oyun mantığı ve kontroller o motor için uyarlanmalıdır. Dağıtımda notices, HTML sonundaki lisanslar ve art/OKU.txt içindeki kaynak bilgilerini koru.
