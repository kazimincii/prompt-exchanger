# TODO – Backend (Express/Prisma)

- [ ] Prisma migration: Şema ile kodu eşitle; `Job.model`, `Job.aspectRatio`, `Job.imageUrl` alanlarını kullanarak migration üret, mevcut veriyi taşı.
- [ ] Auth iyileştirme: Refresh token rota için rate-limit + IP/UA kaydı; logout’ta tüm token’ları (device bazlı) iptal seçeneği.
- [ ] Image generation kuyruğu: BullMQ ile `imageGeneration` queue, worker süreci; şu an senkron işleyen servisi kuyrukla değiştir.
- [ ] Credit/transaction tutarlılığı: İşlem türlerini (CREDIT/DEBIT) kod ve şemada hizala, hata durumunda atomik rollback (Prisma transaction).
- [ ] Access kontrolü: Image/template endpoint’lerinde owner/public kontrollerine test ekle; prompt history için kullanıcı ID’si tipini Request’e oturtan middleware kullanımını yaygınlaştır.
- [ ] Config validation: Zod ile request body şemaları (auth, prompt-builder, image generate) ve global 400 hata yanıtı formatı.
- [ ] Logging/metrics: Winston’da request-id ekle, Prometheus endpoint (/metrics) ve temel metrikler (req_count, duration, job_status).
