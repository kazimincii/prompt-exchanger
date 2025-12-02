# Görüntü Analizi - Yeni To-Do ve MVP Seti
_Güncelleme: 2025-11-28 • Sahip: Vision Squad_

## To-Do (0-30 Gün)
- [ ] Segment Anything + CLIP tabanlý pipeline seçimini doðrula, lisans ve model versiyonlarýný sabitle.
- [ ] GPU destekli mikro servis (FastAPI + Triton) için daðýtým þablonu ve otomasyon scriptleri yaz.
- [ ] `imageAnalysis.service.ts` ile yeni servis arasýndaki gRPC/REST protokolünü tanýmla ve hata durumlarýný standartlaþtýr.
- [ ] Toplu iþleme (batch) kuyruðu ve geriye dönük sonuç önbelleði (Redis + TTL) kurgula.
- [ ] Frontend Image Analyzer panelinde region highlight, metadata ve öneri modüllerini güncelle.
- [ ] Doðruluk/performans benchmark'ý (100 görsel seti) hazýrlayýp kalite raporu üret.

## MVP Teslim Kapsamý
- Otomatik etiketleme (nesne, stil, renk paleti), açýklama ve öneri çýktýlarý.
- API uç noktalarý: `/api/image/describe`, `/api/image/tags`, `/api/image/compare` + Swagger dokümantasyonu.
- Kuyruk tabanlý iþlem, geribildirim webhook'u ve hata yeniden deneme stratejileri.
- UI entegrasyonu (ön izleme, öncesi/sonrasý karþýlaþtýrma, tek týkla prompt çýkarma).
- Ýzleme: iþ kuyruðu derinliði, GPU kullanýmý, ortalama iþleme süresi, kalite skorlarý.
