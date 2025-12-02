# TO-DO – AI Danışman (ChatGPT benzeri gelişmiş modül)

Amaç: Prompt-Builder içinde kusursuz, üretken ve güvenli bir AI Danışman sunmak. Aşağıdaki gereksinimler ChatGPT’nin en son ücretsiz sürümünden beklenen temel özellikleri kapsar.

## Çekirdek Yetkinlikler
- [x] Çok turlu diyalog: Konuşma geçmişini (session) sakla; her istekle geçmişi modele gönder.
- [x] Bağlamlı öneri: Prompt builder state’ini (scene/env/light/camera/style/negative) okuyup iyileştirme önerileri üret.
- [x] Çoklu görev tipi: (a) Açıklayıcı sohbet, (b) Prompt yazım/düzenleme, (c) Hata/uyarı analizi, (d) Örnek üretme.
- [x] Güvenli yanıtlar: Güvenlik filtreleri (küfür, PII, telifli metin uyarıları) ve içerik politikasına uygunluk.
- [x] Dil desteği: TR/EN otomatik algılama + manuel dil seçimi; çıktıyı kullanıcıya göre ayarla.

## Model/Servis Katmanı
- [x] OpenAI API entegrasyonu (gpt-4o mini/benzeri ücretsiz katman) ve opsiyonel provider fallback (OpenRouter vb.).
- [x] Rate-limit ve maliyet koruması: Kullanıcı başına dakikalık/saatlik limit; uzun cevaplarda token sınırı.
- [x] Sistem prompt şablonu: Ton, güvenlik kuralları, rol tanımı, senaryo uzmanı + prompt koşul yönergeleri.
- [x] Stop/abort desteği: Kullanıcı iptali veya zaman aşımı durumunda temiz iptal.

## UX / UI
- [x] Chat paneli: Sol prompt builder verisi, sağda sohbet; mesaj balonları, kopyalama, yeniden gönderme.
- [x] Öneri butonları: “Prompt’u optimize et”, “Negatif öner”, “Stil öner”, “Kamera/Lens öner”.
- [x] Mesaj aksiyonları: Yeniden yaz, kısalt, detaylandır, farklı üslup, çevir.
- [x] Kaydet ve uygula: Önerilen prompt’u tek tıkla builder config’ine yazma (store update).
- [x] Durum göstergesi: “Yazıyor” animasyonu, token sayacı, hata/limit bildirimleri.

## Backend Gereksinimleri
- [x] `/api/chat` endpoint: POST {messages, locale, mode, configSnapshot}; OpenAI çağrısı + güvenlik filtreleri.
- [x] Prompt builder snapshot serializer: Config’i küçük-özet formatta modele gönder.
- [x] Güvenlik katmanı: Rate-limit (IP+user), input sanitizasyonu, PII/unsafe içerik kontrolü (regex/heuristic) + uyarı.
- [ ] Logging & audit: Sadece meta (userId, tokenCount, duration, status); içerik loglama isteğe bağlı ve maskeli.
- [ ] Testler: API contract, rate-limit, güvenlik reddi, model hatası fallback testi.

## Frontend Gereksinimleri
- [x] Chat UI bileşeni: Zustand/React Query ile mesajları yönet; optimistic append + streaming (mümkünse) veya chunked update.
- [x] State bağlama: Builder config’ini sohbet isteğine ekleyen selector; “apply suggestion” aksiyonu.
- [x] Error/empty states: Limit aşıldı, model kullanılamıyor, güvenlik reddi uyarıları.
- [x] i18n: TR/EN metinleri, uyarılar ve butonlar için sözlük.

## Güvenlik/Politika
- [x] Moderation: Kullanıcı mesajları ve model cevaplarını filtrele; ihlalde uyarı ve isteği reddet.
- [x] PII koruması: E-posta/telefon/kimlik numarası sızıntısında maskleme veya reddetme.
- [x] Telif uyarısı: Telifli içerik talep/cevaplarında bilgilendirme.
- [x] İçerik sınırı: Maks girdi/çıktı uzunluk limiti; dosya yüklenirse tip/limit kontrolü.

## Performans ve İzleme
- [x] Caching: Aynı istek için kısa süreli yanıt cache (hash by messages+config) opsiyonu.
- [x] Metrikler: istek sayısı, ortalama token, hata oranı, reddedilen istekler (lokal telemetry ile).
- [x] Timeout/Retry: Upstream hatasında geri dönüş (friendly error) ve sınırlı retry.

## Yeni eklenen 10 özellik (27/11)
1) IP bazlı rate limit + kısa süreli yanıt cache.
2) OpenAI → OpenRouter fallback, zaman aşımı ve kullanıcı tarafı iptal (stop).
3) Config özetine göre mod bazlı sistem promptu ve bağlamsal yönergeler.
4) Sunucu tarafı güvenlik filtresi (PII/telif/uygunsuz) + uyarı mesajları.
5) TR/EN otomatik algılama, manuel toggle ve sohbetin localStorage’a kaydı.
6) Yeniden üret/durdur kontrolü, hata/limit geri bildirimi.
7) Token/kaynak meta bilgisinin başlıkta gösterimi (cache bilgisi dahil).
8) Hızlı aksiyonlar ve modlar; öneriyi tek tıkla config’e yazma.
9) Lens/en-boy/negatif/optimize önerilerini otomatik çıkarıp apply butonu sunma.
10) Bağlantı hatasında güvenli lokal cevap ve telemetry ile istek süresi takibi.
