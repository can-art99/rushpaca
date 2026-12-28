# Rushpaca Android

Paket kimliği `com.canart99.rushpaca`. JDK 17, Gradle 8.13 ve Android SDK 36 ile kök klasörde `gradle -p android assembleDebug bundleRelease` çalıştırın. Oyun ana index.html dosyasından, simge ve gizlilik metni iOS kaynaklarından alınır.

GitHub Actions içindeki Rushpaca Android akışı fiziksel cihaz denemesi için debug APK üretir. Menü, WebGL açılışı, çoklu dokunma, arka plana alınca sesin kesilmesi ve yeniden açıldığında ilerlemenin korunmasını deneyin.

Play yüklemesi için Rushpaca-Play çıktısındaki Rushpaca.aab dosyasını kullanın. SHA256SUMS paket bütünlüğü kontrolü, rushpaca-upload.crt ise herkese açık yükleme sertifikasıdır. APK yalnızca cihaz testi içindir.

İmzalama ayrı bir çalıştırıcıda RUSHPACA_UPLOAD_PEM_B64 sırrıyla yapılır. Bu sır Base64 biçiminde özel anahtar ve sertifika içerir. Silmeyin veya üzerine yazmayın. Sertifika özel anahtarı geri getirmez. Anahtar değişirse iş akışındaki SHA-256 değeri de güncellenmelidir. Play'e ilk yüklemeden sonra anahtar değişikliği için Play Console üzerinden yükleme anahtarı sıfırlama sürecini izleyin.

Yeni bir versionCode için yeni bir akış başlatın. Aynı çalışmayı tekrar denemek sürüm kodunu değiştirmez. Google Play'e otomatik gönderim yoktur.
