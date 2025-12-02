Prompt Builder – Multi-AI Local Web App (MVP)

[Inference] Bu doküman, Midjourney, Gemini, Nano Banana, Kling AI vb. sistemler için sahne tabanlı, menü destekli bir prompt yazma aracının minimum uygulanabilir ürün (MVP) kapsamını tanımlar.

1. Amaç & Vizyon

[Inference] Amaç:
[Inference] Kullanıcıya; ışık, gökyüzü, araçlar, insanlar, çevredeki binalar, objeler vb. sahne bileşenlerini seçerek veya yazarak değiştirebildiği, çoklu yapay zekâ sağlayıcısına uygun detaylı ve düzenli prompt üreten lokal bir mini web uygulaması sunmak.

[Inference] Temel vizyon noktaları:

[Inference] Tüm prompt’u tek textarea’da yazmak yerine, sahne bileşenlerini kartlar/menüler üzerinden seçmek.

[Inference] Hazır şablonlar (template/preset) ile tek tıkla sahne kurmak.

[Inference] Seçilen AI sağlayıcısına göre (Midjourney, Gemini, Kling, vb.) otomatik formatlanan çıktı üretmek.

[Inference] Uygulamanın tamamen local çalışması (tarayıcı + opsiyonel küçük bir local server).

2. Hedef Kullanıcı & Kullanım Senaryoları

[Inference] Hedef kullanıcı:

[Inference] AI görsel üreticileri kullanan tasarımcılar, iç mimarlar, konsept artistler.

[Inference] Farklı AI motorlarıyla çalışan ama prompt yapısını tek ekrandan kontrol etmek isteyen kişiler.

[Inference] Örnek kullanım senaryoları:

[Inference] “Dune 2 atmosferinde, çöl oteli, belirli ışık ve araçlarla sahne kurmak istiyorum.”

[Inference] “Kling için sinematik bir şehir sahnesi, aynı promptu Gemini’de de denemek istiyorum.”

[Inference] “Hazır oluşturduğum ‘Cyberpunk Sokak’ şablonunu çağırıp sadece araba ve hava durumunu değiştirmek istiyorum.”

[Inference] “Midjourney için aspect ratio, stylize, weird vs. parametrelerini UI’dan kontrol etmek istiyorum.”

3. MVP’de Olacak Çekirdek Özellikler
3.1. Çoklu Sağlayıcı (Provider) Seçimi

[Inference] Sağlayıcı listesi (MVP):

[Inference] Midjourney (çıktı: text prompt + parametreler, kullanıcı kopyalar)

[Inference] Gemini (çıktı: text prompt)

[Inference] Nano Banana (çıktı: text prompt)

[Inference] Kling AI (çıktı: text prompt + örn. video/görsel odaklı açıklama)

[Inference] MVP’de entegrasyon zorunlu değil; amaç önce prompt üretmek.
[Inference] Kullanıcı sağlayıcıyı bir dropdown’dan seçer; sağlayıcıya özel alanlar açılır (örneğin Midjourney’de --ar, --stylize, --weird vb.).

3.2. Sahne Bileşenleri Paneli

[Inference] Ana mantık: Prompt; bir dizi “blok”tan oluşur.
[Inference] Her blok UI’da ayrı kart/panel olarak yönetilir:

Temel Sahne / Concept

[Inference] Serbest metin: “desert luxury hotel in Dune 2 style” gibi.

[Inference] Kategori seçimi: Desert / City / Forest / Interior / Exterior / Space vb.

Çevre & Mekân (Environment)

[Inference] Hava durumu: clear sky, overcast, storm, fog, sandstorm…

[Inference] Günün saati: sunrise, golden hour, blue hour, night…

[Inference] Atmosfer: dystopian, utopian, cinematic, realistic, etc.

[Inference] Binalar & çevre:

Tip: brutalist towers, glass skyscrapers, low-rise houses…

Yoğunluk: low / medium / dense.

Işık (Lighting)

[Inference] Ana ışık türü: soft diffused, hard directional, backlit, rim light…

[Inference] Işık kaynağı: sun, neon signs, street lamps, moonlight…

[Inference] Renk sıcaklığı: cold / neutral / warm; (opsiyonel numeric: 3000K–6500K).

Kamera & Kompozisyon

[Inference] Kamera açısı: eye-level, low-angle, high-angle, bird-view…

[Inference] Lens: 24mm, 28mm, 35mm… (senin sevdiğin aralıkları ekleyebilirsin).

[Inference] Kadraj: 9:16, 3:2, 16:9, 4:3 (Midjourney için --ar ile eşlenir).

[Inference] Kompozisyon: rule of thirds, golden ratio, centered.

Ana Objeler (Subjects / Objects)

[Inference] Araçlar:

Tip: classic car, supercar, SUV, motorcycle, horse, drone vs.

Marka/model alanı: serbest input (örn. “1967 Mustang Shelby”).

[Inference] İnsanlar:

Görünsün/görünmesin toggle.

Stil: fashion model, explorer, worker, crowd…

Poz / kadraj: close-up, full-body, tiny in distance…

[Inference] Ek objeler: bitkiler, mobilyalar, tabelalar, heykeller, vb.

Stil & Referanslar

[Inference] Stil seçimi: Dune 2 (2024), Blade Runner 2049, Apple Store, Ultra Liberation, brutalist, minimal, etc. (etiket gibi).

[Inference] Renk paleti: muted, pastel, high contrast, monochrome, teal & orange…

[Inference] Render/estetik filtresi: photorealistic, cinematic, analog film, etc.

Negatif Prompt

[Inference] Textarea: “--no people, low quality, distortions…” gibi negatif öğeler.

[Inference] İstersen hazır negatif preset’ler (Low noise / Clean / Realistic gibi).

Gelişmiş (Provider Ayarları)

[Inference] Midjourney: --ar, --stylize, --weird, --quality, --v vb.

[Inference] Kling: video length, motion level (ileri fazlarda).

[Inference] Global: seed, cfg (ileriki sürümde).

3.3. Şablon & Preset Sistemi

[Inference] MVP’de basit bir preset yapısı yeterli:

[Inference] “Template Kaydet”:

[Inference] Tüm seçili alanları bir JSON objesi olarak localStorage’a kaydeder.

[Inference] “Template Yükle”:

[Inference] Solda basit bir liste (örneğin: “Dune Desert Hotel”, “Cyberpunk Street”, “Stranger Things Istanbul”).

[Inference] Şablon türü:

[Inference] Global sahne şablonu (tüm alanlar).

[Inference] Yalnızca belirli blok şablonu (örn. sadece Lighting preset’leri) — bu opsiyonel, V1.1’e kaydırılabilir, MVP’de zorunlu değil.

3.4. Prompt Önizleme & Çıktı

[Inference] Sağ tarafta tek bir “Prompt Preview” paneli:

[Inference] Canlı olarak birleşmiş prompt’u gösterir.

[Inference] Provider’a özel format uygular, örneğin:

[Inference] Midjourney:
luxury desert hotel, brutalist architecture, ... , cinematic lighting, ... --ar 9:16 --stylize 200 --weird 0

[Inference] Gemini / diğerleri:
Generate a hyper realistic image of ... gibi daha açıklayıcı metin.

[Inference] “Copy prompt” butonu (Clipboard’a kopyalar).

[Inference] Ek alan:

[Inference] “Short version” (sadece ana sahne + kritik parametreler).

[Inference] “Long version” (tüm detaylar).

3.5. Verilerin Saklanması

[Inference] MVP’de backend zorunlu değil, her şey local çalışabilir:

[Inference] localStorage kullan:

[Inference] Son kullanılan ayarlar.

[Inference] Kaydedilen şablonlar/preset’ler.

[Inference] İleri aşamada:

[Inference] JSON export/import (ayarları dosya olarak dışarı alıp içeri alma).

4. Ekranlar & Basit Akış
4.1. Ana Ekran Layout (Tek Sayfa)

[Inference] Önerilen layout (desktop):

[Inference] Sol kolon (20–25%)

[Inference] Provider seçimi (dropdown).

[Inference] Template listesi (Load / Save / Delete).

[Inference] Hızlı preset butonları (ör: “Dune Desert”, “Urban Night”, “Forest Fog”).

[Inference] Orta kolon (50–60%)

[Inference] Sahne bileşen panelleri (accordion kartlar):

Scene / Environment / Lighting / Camera / Subjects / Style / Negative / Advanced.

[Inference] Her blok açılır/kapanır; içeride select, multi-select, text input alanları.

[Inference] Sağ kolon (20–25%)

[Inference] Prompt Preview (readonly textarea).

[Inference] “Copy Prompt” butonu.

[Inference] Provider’a özel mini özet (örn. seçili --ar, --stylize gösterimi).

[Inference] Mobil için MVP’de yalnızca basit stack (üst üste paneller) yeterli; responsive detaylar sonraya bırakılabilir.

5. Teknik MVP Kapsamı
5.1. Teknoloji Seçimi (Öneri)

[Inference] Frontend (minimum):

[Inference] React + Vite (veya Next’i düşünmeden sade SPA).

[Inference] State yönetimi: React state veya ufak bir Zustand/Redux (zorunlu değil).

[Inference] Stil: TailwindCSS veya sade CSS (senin alışkanlığına göre).

[Inference] Backend:

[Inference] MVP’de zorunlu değil.

[Inference] İleride:

[Inference] Basit bir Node/Express API ile:

Kullanıcı bazlı preset kaydı.

Provider API’lerine istek atma (Gemini vb.)

Kullanıcı key’lerini .env içinde tutma.

5.2. Data Model (JSON Şema Önerisi)

[Inference] Basit tipler:

{
  "id": "string",
  "name": "string",
  "provider": "midjourney | gemini | nano_banana | kling | generic",
  "scene": {
    "title": "string",
    "category": "desert | city | forest | interior | exterior | space | other",
    "description": "string"
  },
  "environment": {
    "weather": "clear | overcast | storm | fog | sandstorm",
    "timeOfDay": "sunrise | golden_hour | noon | blue_hour | night",
    "atmosphere": ["dystopian", "cinematic"]
  },
  "lighting": {
    "type": "soft | hard | backlit | rim",
    "source": ["sun", "neon", "street_lamps"],
    "temperature": "warm | neutral | cool"
  },
  "camera": {
    "angle": "eye_level | low_angle | high_angle | bird_view",
    "lensMm": 28,
    "aspectRatio": "9:16"
  },
  "subjects": {
    "vehicles": [
      {
        "type": "classic_car",
        "model": "1967 Mustang Shelby",
        "count": 1,
        "position": "in front of the hotel"
      }
    ],
    "people": {
      "enabled": false,
      "style": null
    },
    "extraObjects": ["desert rocks", "sci-fi antennas"]
  },
  "style": {
    "references": ["Dune 2 (2024)", "brutalist architecture"],
    "colorPalette": "muted",
    "look": ["photorealistic", "cinematic"]
  },
  "negative": {
    "text": "no low quality, no distortions, no extra people"
  },
  "advanced": {
    "midjourney": {
      "stylize": 200,
      "weird": 0,
      "version": "v7"
    }
  }
}


[Inference] MVP’de bu yapının %100 tam uygulanması zorunlu değil; mantığı göstermek için şema niteliğinde.

5.3. Prompt Oluşturma Mantığı (Pseudo-Code)

[Inference] Basit bir “prompt builder” fonksiyonu:

function buildPrompt(config, provider) {
  const parts = [];

  // Ana sahne
  if (config.scene.description) {
    parts.push(config.scene.description);
  }

  // Çevre
  if (config.environment) {
    parts.push(
      `${config.environment.weather} weather, ${config.environment.timeOfDay}, ${config.environment.atmosphere.join(", ")} atmosphere`
    );
  }

  // Işık
  if (config.lighting) {
    parts.push(
      `${config.lighting.type} lighting from ${config.lighting.source.join(", ")} with ${config.lighting.temperature} color temperature`
    );
  }

  // Kamera
  if (config.camera) {
    parts.push(
      `shot at eye-level with a ${config.camera.lensMm}mm lens, ${config.camera.aspectRatio} composition`
    );
  }

  // Objeler
  if (config.subjects) {
    // Araçlar
    config.subjects.vehicles.forEach(v => {
      parts.push(`${v.count} ${v.model || v.type} ${v.position}`);
    });

    // Ek objeler
    if (config.subjects.extraObjects.length > 0) {
      parts.push(config.subjects.extraObjects.join(", "));
    }
  }

  // Stil
  if (config.style) {
    parts.push(
      `in the style of ${config.style.references.join(", ")}, ${config.style.colorPalette} color palette, ${config.style.look.join(", ")}`
    );
  }

  let prompt = parts.join(", ");

  // Negatif
  if (config.negative?.text) {
    if (provider === "midjourney") {
      prompt += ` --no ${config.negative.text}`;
    } else {
      prompt += `. Negative: ${config.negative.text}`;
    }
  }

  // Provider özel parametreleri
  if (provider === "midjourney") {
    const mj = config.advanced?.midjourney || {};
    if (config.camera?.aspectRatio) {
      prompt += ` --ar ${config.camera.aspectRatio}`;
    }
    if (mj.stylize !== undefined) prompt += ` --stylize ${mj.stylize}`;
    if (mj.weird !== undefined) prompt += ` --weird ${mj.weird}`;
    if (mj.version) prompt += ` --v ${mj.version}`;
  }

  return prompt;
}


[Inference] Bu fonksiyon mantığı React tarafında state’ten gelen config ile tetiklenebilir; her değişiklikte preview güncellenir.

6. Yol Haritası (Kısa)

[Inference] MVP (v0.1):

[Inference] Tek sayfalık React/Vite arayüzü.

[Inference] Provider seçimi + Midjourney özel alanları.

[Inference] Scene / Environment / Lighting / Camera / Subjects / Style / Negative blokları.

[Inference] Prompt preview + Copy button.

[Inference] localStorage tabanlı preset kaydet/yükle.

[Inference] Sonraki adımlar (v0.2+):

[Inference] Daha gelişmiş provider mapping (Gemini, Kling için farklı format).

[Inference] JSON import/export (preset paylaşımı).

[Inference] Light/Dark tema.

[Inference] “Inspector” modu: Mevcut prompt’u parse edip bloklara dağıtmaya yönelik deneysel özellik.