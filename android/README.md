# Rushpaca Android

Paket kimliği `com.canart99.rushpaca`. JDK 17, Gradle 8.13 ve Android SDK 36 ile kök klasörde `gradle -p android assembleDebug bundleRelease` çalıştırın. Oyun ana index.html dosyasından, simge ve gizlilik metni iOS kaynaklarından alınır.

GitHub Actions içindeki Rushpaca Android akışı fiziksel cihaz denemesi için debug APK üretir. Menü, WebGL açılışı, çoklu dokunma, arka plana alınca sesin kesilmesi ve yeniden açıldığında ilerlemenin korunmasını deneyin.

Play için ayrı bir yükleme anahtarı kullanın. Anahtarı ve parolaları depoya koymayın. JKS dosyasının base64 karşılığını RUSHPACA_UPLOAD_BASE64, depo parolasını RUSHPACA_STORE_PASSWORD, anahtar parolasını RUSHPACA_KEY_PASSWORD ve takma adı RUSHPACA_KEY_ALIAS olarak GitHub Actions secrets alanına ekleyin. Anahtarı güvenli bir yerde ayrıca yedekleyin.

İmzalı Rushpaca.aab yalnızca anahtar ayarlandığında çıkar. Her yeni iş akışı çalışması versionCode değerini artırır. Aynı çalışmayı tekrar denemek sürüm kodunu değiştirmez. Play Console’a otomatik gönderim yapılmaz.
