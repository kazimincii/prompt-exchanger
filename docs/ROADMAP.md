Prompt Builder – Roadmap

Bu roadmap, lokal çalışan, çoklu sağlayıcı destekli (Midjourney, Gemini, Nano Banana, Kling AI vb.) Prompt Builder mini web uygulamasının gelişim adımlarını tarif eder.

0. Hazırlık Aşaması

Hedef: Proje iskeletini ve temel standartları belirlemek.

 Proje adı ve Git repo oluşturma

Repo adı: prompt-builder-local (örnek)

Ana branch: main

 Teknoloji yığını netleştirme

Frontend: React + Vite

Stil: TailwindCSS veya basit CSS

State: React state + gerekirse küçük bir store (Zustand gibi)

 Kod standartları

TypeScript kullanımı (önerilir)

ESLint + Prettier ayarları

 Temel klasör yapısı

src/components/

src/pages/

src/hooks/

src/lib/ (prompt builder, config vb.)

src/types/

1. V0.1 – Core MVP (Local, Single Page)

Hedef: Tek sayfalık, tamamen local, prompt üreten ilk çalışan sürüm.

1.1. UI İskeleti

 Ana layout

 Sol kolon: Provider seçimi + Template listesi

 Orta kolon: Sahne bileşen panelleri (accordion / collapse)

 Sağ kolon: Prompt Preview + Copy butonu

 Basit responsive davranış (desktop öncelikli, mobil minimum)

1.2. Provider Seçimi (En az Midjourney + Generic)

 Provider tipi enum / union:

midjourney, generic (Gemini, Kling vb. için generic format)

 UI: Provider dropdown

 Zustand veya context: selectedProvider state’i

 Provider’a göre dinamik alanlar:

Midjourney için: --ar, --stylize, --weird, --v alanları görünür olsun

Generic için sadece genel prompt

1.3. Sahne Bileşen Panelleri (Temel)

Her biri ayrı component olacak şekilde:

 ScenePanel

 Serbest metin: “scene description”

 Kategori select: Desert / City / Forest / Interior / Exterior / Space / Other

 EnvironmentPanel

 Hava durumu select

 Günün saati select

 Atmosfer için multi-select / tag input

 LightingPanel

 Işık tipi select

 Işık kaynağı select (multi)

 Renk sıcaklığı select (warm/neutral/cool)

 CameraPanel

 Kamera açısı select

 Lens (number input – mm)

 Aspect ratio select (9:16, 3:2, 16:9, 4:3)

 SubjectsPanel

 Araç listesi (simple array): tip + model + pozisyon input

 İnsanlar için toggle (görünsün / görünmesin)

 Extra objects (tag input)

 StylePanel

 Stil referansları (tag input, örn. Dune 2, Blade Runner)

 Renk paleti select

 Look (photorealistic, cinematic vb. için checkbox / tag)

 NegativePanel

 Negatif prompt textarea

1.4. Prompt Builder Servisi

 buildPrompt(config, provider) fonksiyonu (src/lib/promptBuilder.ts)

 Sahne, environment, lighting, camera, subjects, style, negative alanlarını birleştirme

 Provider’a göre farklı son cümle / format

 Midjourney için --ar, --stylize, --weird, --v ekleme

 State her değiştiğinde buildPrompt tetiklenip preview’da gösterilsin

1.5. Prompt Preview & Copy

 PromptPreview component

 Readonly textarea / pre alanı

 “Copy Prompt” butonu

 Kopyalama sonrası küçük toast/mesaj: “Copied!”

2. V0.2 – Template & LocalStorage

Hedef: Aynı sahneyi tekrar tekrar kurmadan çalışmayı hızlandırmak.

2.1. Template Yapısı

 Template tipi (id, name, provider, full config)

 templatesStore (Zustand veya context)

 templates: Template[]

 addTemplate(template)

 removeTemplate(id)

 loadTemplate(id)

 Template adı ve açıklaması için küçük bir modal:

 “Save as template” butonu → modal → isim gir → kaydet

2.2. localStorage Entegrasyonu

 App açılırken:

 localStorage’dan template’ler okunur

 Template her değiştiğinde:

 localStorage’a yazılır

 Son kullanılan sahne config’i de isteğe bağlı kaydedilebilir:

 lastConfig

2.3. Hazır Preset’ler

 Kod içinde sabit birkaç preset:

 “Dune Desert Hotel”

 “Cyberpunk Street”

 “Stranger Things City”

 UI’de ayrı bir bölüm:

 “Quick Presets” → tıklayınca formu doldursun (override etsin)

3. V0.3 – Ek Provider Mantığı

Hedef: Midjourney dışında diğer sistemlere göre farklı prompt formatı verebilmek.

3.1. Provider Enum Genişletme

 provider seçeneklerine ekle:

gemini

nano_banana

kling

 UI dropdown’a yeni sağlayıcılar eklenir

3.2. Provider Bazlı Format Fonksiyonları

 formatForMidjourney(config)

 formatForGeneric(config) (Gemini / Nano Banana, vb.)

 formatForKling(config) (görsel/video için açıklayıcı format)

 buildPrompt içinde provider switch-case ile ilgili format fonksiyonunu çağırma

3.3. Provider Özel Küçük UI Alanları

 Gemini için:

 İsteğe bağlı “Instruction style” (örn. “be explicit”, “short prompt”)

 Kling için:

 Shot type (image / short video) select

 Motion intensity (low/medium/high) – sadece UI, şimdilik metne eklenir

4. V0.4 – JSON Export/Import & Paylaşılabilirlik

Hedef: Sahne config’lerini dışarı aktarıp başka projelerde kullanmak.

 “Export config” butonu

 Mevcut config’i JSON olarak indir (prompt-config.json)

 “Import config” butonu

 JSON dosyasını seç → parse et → formu doldur

 Template export/import (opsiyonel):

 Birden fazla template’i tek dosyada dışa aktar

5. V0.5 – UX İyileştirmeleri

Hedef: Aracı “günlük kullanıma” daha akıcı hale getirmek.

 Light / Dark tema toggle

 Panel içinde küçük açıklamalar (tooltip)

 Örn: “stylize 200 = daha stilize, daha deneysel” gibi kısa notlar

 “Short / Long prompt” sekmeleri

 Short: daha sade; Long: tüm detaylı versiyon

 “Reset” butonu

 Tüm formu sıfırla

 Küçük uyarı: provider değişince advanced ayarları uyumlu hale getirme (ör. Midjourney’den Kling’e geçince --stylize vs. anlamsız olduğunda gösterme)

6. V1.0 – “Günlük Kullanılabilir” Sürüm

Hedef: Senin günlük prompt iş akışını gerçekten hızlandıran, stabil ve kullanıcı dostu bir versiyon.

Bu sürümde hedeflenen:

 Stabil, hatasız çalışan form (örn. required alan kontrolü, boş state’lerde mantıklı prompt).

 En az 5–10 hazır preset (kendi tarzlarına göre):

Dune çöl oteli

Ultra Liberation iç mekan

Cyberpunk şehir sokakları

Brutalist villa gece sahnesi

Stranger Things temalı şehir, vb.

 Basit ama temiz bir arayüz:

Minimal renk paleti

Net ikonlar / başlıklar

Gereksiz scroll’u azaltan tasarım

7. İleri Aşama (V1.x ve Sonrası – Opsiyonel)

Bunlar MVP dışı, isteğe göre:

7.1. Gerçek API Entegrasyonları

 Gemini API ile doğrudan istek atma

 (Mümkünse) Kling veya başka servislerin API’lerine istek atma

 Kullanıcı API key yönetimi:

Key’ler local storage veya local config dosyasında tutulur

7.2. Prompt “Inspector” / Parser Modu

 Var olan bir prompt’u tek textarea’ya yapıştırma

 Basit parser ile:

Aspect ratio / stylize / weird / version parametrelerini yakalama

Bazı kelimeleri ilgili bloklara tahmini yerleştirme (deneysel)

7.3. Çoklu Layout / Sahne Versiyonlama

 Aynı sahnenin birden fazla varyasyonunu (A/B) tek ekranda yönetme

 “Clone scene” butonu → bir config kopyası açar

7.4. Pro Mode

 Raw prompt editör sekmesi (otomatik build + manuel override)

 Macro sistemi (örn. {mySignatureStyle} otomatik olarak senin “Ultra Liberation” negatif/pozitif setini ekler)

8. Öncelik Sıralaması (Özet)

V0.1 – Tek sayfa, Midjourney + Generic, sahne panelleri, prompt preview

V0.2 – Template & localStorage

V0.3 – Ek provider formatları (Gemini, Kling, Nano Banana)

V0.4 – JSON export/import

V0.5 – UX iyileştirmeleri, short/long prompt, tema

V1.0 – Stabil, preset’li, günlük kullanım için hazır sürüm