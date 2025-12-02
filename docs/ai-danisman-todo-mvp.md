# AI Danýþman - Yeni To-Do ve MVP Seti
_Güncelleme: 2025-11-28 • Sahip: AI Experience_

## To-Do (0-30 Gün)
- [ ] Prompt + çýktý arþivinden semantik veri kümesi çýkar ve RAG katmaný için Pinecone/PGVektör þemasýný oluþtur.
- [ ] Konuþma belleði (önceki 5 adýmý) + kullanýcý baðlamý tutan session store tasarla.
- [ ] Otomatik kalite ölçümleri (toxicity, bias, hallucinasyon) için deðerlendirme scriptleri yaz.
- [ ] AI asistaný için guardrail fonksiyonlarý (araç çaðrýsý sýnýrý, güvenlik filtresi) ve gözlemlenebilirlik hook'larý ekle.
- [ ] Prompt mühendisliði kitaplýðý + yeniden kullanýlabilir þablonlar (stil, hikaye, ürün) oluþtur.
- [ ] Destek personeli için "human handoff" kontrol paneli ve loglama formatý planla.

## MVP Teslim Kapsamý
- Prompt iyileþtirme ve stil öneri motoru (LLM + negatif prompt üretimi).
- Gerçek zamanlý sohbet arayüzü (Next.js paneli) ve backend üzerinden araç çaðrýlarý (görüntü analizi, koleksiyon ekleme).
- Sürüm kontrolü / oturum günlükleri, kullanýcý baþýna kullaným limitleri, otomatik güvenlik kontrolleri.
- Yüksek seviye API: `/api/assistant/chat`, `/api/assistant/suggest` uç noktalarý ve Swagger þemasý.
- Ýzleme metrikleri: öneri baþarý oraný, manuel müdahale sayýsý, ortalama yanýt süresi.
