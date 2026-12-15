# Rushpaca
Dash games

**Tükür. Gazla. Kaç!**

Dikey ekran için hazırlanmış bağımsız 3D kaçış prototipi, sürüm 0.3. Açık bir çöl haritasında sürücülerden kaçarken güneşleri topla. Güneşlerin peşine düşmek PIRT süresini kısaltır ama seni araçlara yaklaştırabilir. Süre, mesafe ve güneş sayısı ayrı gösterilir. En uzun kaçış süresi tarayıcıda saklanır.

## Kontroller

| Hareket | Telefon | Klavye |
| --- | --- | --- |
| Yön ver | Sol alttaki çubuğu veya boş bir alanı sürükle | WASD veya yön tuşları |
| Tükür | Mavi düğmeye dokun. Seri atış için basılı tut | Boşluk |
| Gaz bırak ve hızlan | Yeşil PIRT düğmesine dokun | F veya Shift |
| Mola | Sağ üstteki düğmeye dokun | Esc |

Ana ekranda lamayı kaydırarak döndürebilir veya üzerine dokunabilirsin. OYNA ile alana geç. İlk hareketinle veya yetenek kullandığında süre başlar. Sürüş ve yetenekler çoklu dokunmayla aynı anda çalışır. Mola menüsünden Uzak, Panoramik ve Yakın kameraları, sesi ve görüntü ayarını değiştirebilirsin.

- Önüne çıkan aracı tükürerek kaydır. Yerde kalan birikinti yaklaşık 0,9 saniye boyunca üzerinden geçen araçları da kaydırır.
- PIRT ile arkanda 2,27 saniye etkili bir gaz bulutu bırakır ve 0,68 saniye hızlanırsın. Bu hızlanma sırasında can kaybetmezsin. PIRT normalde 3,6 saniyede dolar. Her güneş beklemeyi 0,67 saniye azaltır.
- İlk üç takipçiye zamanla beş araç daha katılır. Keskin dönüşler yaparak veya kayaların çevresinden dolanarak araçları atlatabilirsin. Çarpışma bir can götürür ve hemen ikinci kez hasar almanı engelleyen kısa bir koruma başlar. Üçüncü can bittiğinde sonuç ekranı açılır.
- Bu sürüm tek haritada hayatta kalma denemesidir. Kalıcı ilerleme sistemi ve yük dengeleme henüz tasarım aşamasındadır.

## Yerel oyun ve geliştirme

Hazır oyun `index.html` içindedir. Ses, yazı tipi, görseller, geometri ve motor dosyaya gömülüdür. JavaScript ve WebGL 2 destekleyen bir tarayıcı gerekir. Telefonun dosya önizleyicisi JavaScript çalıştırmayabilir. Bilgisayarda tarayıcıdan açabilir veya aşağıdaki komutla yalnızca yerel bağlantı üzerinden [oynayabilirsin](http://127.0.0.1:8080/).

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Kaynak koddan derlemek için Node.js 22 ve npm kullanılır.

```sh
npm ci
npm test
npm run build
```

| Dosya | Görevi |
| --- | --- |
| src/chase.js | Hareket, araç takibi, çarpışma, tükürük fiziği ve gaz |
| src/game.js | Dokunma, klavye, kamera, arayüz ve oyun döngüsü |
| src/mascot.js | Lamanın modeli, yanağı, baş ve boyun hareketi, yürüyüşü |
| src/buggy.js | Arazi araçları, sürücüler, süspansiyon ve sersemleme |
| src/dunes.js | Vahalar, sınırlar, engeller ve güneş dizileri |
| src/desert.js ve src/garden.js | Canlı ana ekran, kanyon, kayalar ve bitkiler |
| src/art.js ve src/light.js | Geometri, ışık, gölge, kum ve su |
| src/effects.js ve src/audio.js | Damlalar, gaz, izler ve Web Audio sesleri |
| src/shell.html | Türkçe arayüz, düğmeler, logo ve simgeler |
| tests/chase.test.js | Oyun mantığı ve fizik testleri |

Görüntü otomatik ayarda oyun sırasında 60, boşta ana ekranda ve tasarruf modunda 30 FPS hedefler. Piksel bütçesi kare süresine göre değişir. Ekrana uzak alanlar çizim dışında tutulur. Gölge haritası daha düşük sıklıkta yenilenir. Uygulama arka plana geçerse tur durur. Hedef kare hızları gerçek cihaz ölçümü değildir.

## Modeller ve test sitesi

Kaynak GLB dosyaları repoya eklenmemiştir. Tekrar işlemek için model dosyalarını özgün adlarıyla `assets` klasörüne koyun. Derleme hazır `src/meshes.json` verisini kullanır. Ham modellerden veriyi yeniden çıkarmak için NumPy kurulu Python 3 ile `npm run mesh` çalıştırılır. Model adları ve değişiklikler `notices/Models.txt` dosyasında kayıtlıdır. Model lisansları dosyalarla birlikte iletilmedi. Dağıtım öncesinde kaynakların kullanım koşullarını doğrulayın.

GitHub Pages için kaynak olarak `Deploy from a branch`, dal olarak `main` ve dizin olarak `/ (root)` seçilir. Test adresi [Rushpaca](https://can-art99.github.io/rushpaca/) olur. Yeni sürümlerde testleri çalıştırıp derlenen `index.html` dosyasını kaynak kodla birlikte güncelleyin. Oyunun çalışması için harici bir sunucu veya API anahtarı gerekmez.
