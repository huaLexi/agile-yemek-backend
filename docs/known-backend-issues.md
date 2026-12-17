# Bilinen Backend Sorunları (Hafta 8)

Teslim anında bilinen ve yayını engellemeyen konular. Ayrıntılar ve sorumlular: [open-backend-issues.md](open-backend-issues.md).

1. **Yenileme token'ı (refresh token) yok.** Token 1 gün geçerli, süre dolunca kullanıcı tekrar giriş yapar. Çıkış (`POST /auth/logout`) token'ı sunucuda hemen geçersiz kılar. Bu özellikten önce verilmiş eski token'lar iptal edilemez, süreleri dolunca geçersiz olur.
2. **Hız sınırı tek sunucu içindir.** Birden fazla süreç veya sunucu olursa her biri ayrı sayar.
3. **Mevcut malzeme eşleşmesi tam ad iledir** (ekip kuralı). "biber" yazmak "sivri biber" ile eşleşmez. Eş anlamlı sözlüğü (54 kayıt) yazım farklarını düzeltir. İstenmeyen malzemede ise kısmi eşleşme kullanılır, daha güvenlidir.
4. **Öğün güncelleme uç noktası yok.** Silip yeniden eklenmeli.
5. **Kalori hesapları genel formüllere dayanır,** tıbbi öneri değildir.
6. **Testler MariaDB 10.11 üzerinde koşuldu.** Kullanılan SQL MySQL 8 ile uyumlu yazıldı, ancak MySQL 8'de ayrıca doğrulanmalı.
7. **Malzeme yazım çiftleri birleşir.** utf8mb4_unicode_ci karşılaştırması nedeniyle "erişte" ve "eriste" tek malzeme sayılır (1.223 → 1.219). Bu davranış ekip import betiğinde de aynıdır.
