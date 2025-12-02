Prompt Builder – ARCHITECTURE

[Inference] Bu doküman, lokal çalışan, çoklu sağlayıcı destekli Prompt Builder mini web uygulamasının proje yapısını ve ana bileşenlerini tarif eder.

1. Teknoloji Yığını

[Inference] Önerilen stack:

[Inference] Vite + React + TypeScript

[Inference] Stil: TailwindCSS (veya sade CSS, ama mimari Tailwind’e göre düşünülmüş)

[Inference] State yönetimi:

[Inference] Basit global state için Zustand (veya React Context)

[Inference] Küçük local state’ler component içinde tutulur

[Inference] Depolama:

[Inference] localStorage ile template’ler ve son kullanılan ayarların saklanması

2. Klasör Yapısı

[Inference] Root düzeyi (özet):

prompt-builder-local/
├─ public/
├─ src/
│  ├─ components/
│  │  ├─ layout/
│  │  ├─ panels/
│  │  ├─ templates/
│  │  ├─ provider/
│  │  └─ common/
│  ├─ hooks/
│  ├─ lib/
│  ├─ store/
│  ├─ types/
│  ├─ styles/
│  ├─ App.tsx
│  └─ main.tsx
├─ index.html
├─ package.json
├─ tsconfig.json
├─ vite.config.ts
└─ README.md


[Inference] Alt klasör detayları:

2.1. src/components/layout/

[Inference] Sayfa iskeletini ve ana grid yapısını tutar.

[Inference] AppLayout.tsx

[Inference] Sol panel, orta panel, sağ panel grid düzeni

[Inference] Desktop ağırlıklı, mobile için basit stack

[Inference] Sidebar.tsx

[Inference] Provider seçimi

[Inference] Template listesi

[Inference] Quick preset butonları

[Inference] MainPanels.tsx

[Inference] Scene / Environment / Lighting / Camera / Subjects / Style / Negative / Advanced panellerinin container’ı

[Inference] RightPanel.tsx

[Inference] Prompt Preview

[Inference] Copy butonu

[Inference] Provider parametre özetleri

2.2. src/components/panels/

[Inference] Tüm sahne bileşenleri burada, her biri ayrı component:

[Inference] ScenePanel.tsx

[Inference] Scene description (textarea / input)

[Inference] Category select (Desert / City / Forest / Interior / Exterior / Space / Other)

[Inference] EnvironmentPanel.tsx

[Inference] Weather select

[Inference] Time of day select

[Inference] Atmosphere tag/multi-select

[Inference] LightingPanel.tsx

[Inference] Lighting type

[Inference] Light sources (multi)

[Inference] Temperature (warm / neutral / cool)

[Inference] CameraPanel.tsx

[Inference] Camera angle

[Inference] Lens (mm)

[Inference] Aspect ratio (9:16, 3:2, 16:9, 4:3)

[Inference] SubjectsPanel.tsx

[Inference] Vehicles list (type, model, position, count)

[Inference] People toggle + style (ileride)

[Inference] Extra objects tags

[Inference] StylePanel.tsx

[Inference] Style references (Dune 2, Blade Runner, Ultra Liberation vs.)

[Inference] Color palette

[Inference] Look (photorealistic, cinematic vs.)

[Inference] NegativePanel.tsx

[Inference] Negative prompt textarea

[Inference] AdvancedPanel.tsx

[Inference] Provider’a özel ayarlar:

[Inference] Midjourney: --stylize, --weird, --v, global aspect ratio gösterimi

[Inference] Diğer provider’lar için basit ayar placeholder’ları

[Inference] Her panel:

[Inference] Başlık + küçük açıklama (opsiyonel)

[Inference] Form elemanları global state ile iki yönlü bağlı

[Inference] Accordion / collapse yapısı ile açılır-kapanır olabilir

2.3. src/components/templates/

[Inference] Template yönetimi için UI bileşenleri:

[Inference] TemplateList.tsx

[Inference] Kayıtlı template’lerin listesi

[Inference] “Load”, “Delete” butonları

[Inference] TemplateSaveButton.tsx

[Inference] “Save as template” butonu

[Inference] Tıklayınca modal açar

[Inference] TemplateSaveModal.tsx

[Inference] Template adı input

[Inference] (Opsiyonel) kısa açıklama input

[Inference] Save/Cancel

2.4. src/components/provider/

[Inference] Provider seçimi ve provider’a özel küçük parçalar:

[Inference] ProviderSelect.tsx

[Inference] Dropdown: Midjourney, Gemini, Nano Banana, Kling, Generic

[Inference] Seçim → global state’te selectedProvider güncellemesi

[Inference] ProviderInfoBar.tsx

[Inference] Seçili provider hakkında küçük bilgi / uyarı:

[Inference] Örn: “Midjourney: aspect ratio, stylize, weird aktif”

[Inference] Örn: “Gemini: açıklayıcı prompt formatı önerilir”

[Inference] (İleriki sürüm) ProviderAdvancedFields.tsx

[Inference] Provider’a özel ekstra alanlar

2.5. src/components/common/

[Inference] Ortak küçük bileşenler:

[Inference] Accordion.tsx (veya hazır bir kütüphane component’i)

[Inference] TagInput.tsx (stil referansları, extra objects, atmosphere vb. için)

[Inference] NumberInputWithLabel.tsx

[Inference] SelectWithLabel.tsx

[Inference] ToggleSwitch.tsx

[Inference] Button.tsx

[Inference] TextAreaWithLabel.tsx

[Inference] Toast.tsx (copy prompt sonrası bildirim)

2.6. src/hooks/

[Inference] Örnek hook’lar:

[Inference] usePromptConfig.ts

[Inference] Global config state ile ilgili yardımcı hook

[Inference] Panellerin içinde kullanılabilecek kısa helper’lar

[Inference] useLocalStorage.ts

[Inference] localStorage okuma/yazma için generic hook

[Inference] useCopyToClipboard.ts

[Inference] Prompt’u clipboard’a kopyalamak için

2.7. src/lib/

[Inference] İş mantığının tutulduğu kısım.

[Inference] promptBuilder.ts

[Inference] buildPrompt(config, provider) ana fonksiyon

[Inference] Provider özel fonksiyonlar:

[Inference] formatForMidjourney(config)

[Inference] formatForGeneric(config)

[Inference] formatForKling(config)

[Inference] templatePresets.ts

[Inference] Hazır preset listesi (Dune Desert Hotel, Cyberpunk Street, vb.)

[Inference] Bu preset’ler PromptConfig tipinde obje döner

[Inference] (İleride) promptParser.ts

[Inference] Var olan bir prompt’u parse edip config’e dağıtmak için deneysel fonksiyonlar

2.8. src/store/

[Inference] Global state yönetimi.

[Inference] promptConfigStore.ts

[Inference] PromptConfig state’i

[Inference] setConfig, updatePartial, resetConfig gibi aksiyonlar

[Inference] templateStore.ts

[Inference] templates array’i

[Inference] addTemplate, removeTemplate, loadTemplate

[Inference] loadFromLocalStorage, saveToLocalStorage

[Inference] providerStore.ts (istersen ayrı)

[Inference] selectedProvider

[Inference] setProvider

[Inference] İstersen hepsini tek store’da toplayabilirsin; mimari sadece konsepti ayırıyor.

2.9. src/types/

[Inference] Tüm tipler burada toplanır.

[Inference] PromptConfig.ts

[Inference] PromptConfig ana tipi

[Inference] Alt tipler:

[Inference] SceneConfig

[Inference] EnvironmentConfig

[Inference] LightingConfig

[Inference] CameraConfig

[Inference] SubjectsConfig

[Inference] StyleConfig

[Inference] NegativeConfig

[Inference] AdvancedConfig (Midjourney-style vb.)

[Inference] Provider.ts

[Inference] export type Provider = "midjourney" | "gemini" | "nano_banana" | "kling" | "generic";

[Inference] Template.ts

[Inference] Template tipi: id, name, provider, config, createdAt, updatedAt (opsiyonel)

2.10. src/styles/

[Inference] Tailwind veya global stil dosyaları.

[Inference] index.css (Vite default)

[Inference] Tailwind kullanıyorsan:

[Inference] tailwind.css

[Inference] tailwind.config.js root’ta

2.11. App.tsx & main.tsx

[Inference] main.tsx

[Inference] ReactDOM.createRoot

[Inference] <App />’i root’a bağlar

[Inference] App.tsx

[Inference] Global layout:

[Inference] <AppLayout> içinde:

[Inference] <Sidebar />

[Inference] <MainPanels />

[Inference] <RightPanel />

[Inference] Gerekirse global provider’lar:

[Inference] Zustand direkt hook ile kullanıldığından ekstra provider şart değil

[Inference] Tema veya Toast provider eklenebilir

3. Akış Örneği

[Inference] Kullanıcı bir değeri değiştirdiğinde neler olur:

[Inference] Kullanıcı LightingPanel içinde “Lighting type” seçer.

[Inference] LightingPanel → usePromptConfig veya usePromptConfigStore ile updatePartial({ lighting: { type: "soft" } }) çağırır.

[Inference] Global PromptConfig güncellenir.

[Inference] PromptPreview component’i PromptConfig’i subscrible ettiği için yeniden render olur.

[Inference] PromptPreview içinde buildPrompt(config, selectedProvider) tekrar çalışır → güncel prompt görünür.

4. MVP İçin Minimum Gerekli Bileşenler

[Inference] Eğer çok minimal başlamak istersen, v0.1 için kritik liste:

[Inference] AppLayout, Sidebar, MainPanels, RightPanel

[Inference] Panellerden sadece:

[Inference] ScenePanel

[Inference] EnvironmentPanel

[Inference] LightingPanel

[Inference] CameraPanel

[Inference] SubjectsPanel

[Inference] StylePanel

[Inference] NegativePanel

[Inference] PromptPreview

[Inference] ProviderSelect

[Inference] promptConfigStore

[Inference] buildPrompt (lib)

[Inference] Basit birkaç ortak component (Button, TextAreaWithLabel, SelectWithLabel)

5. Geliştiriciye Özet Not

[Inference] Hedef:

[Inference] Tüm sahne parametrelerini tek bir PromptConfig state’i üzerinden yönetmek.

[Inference] UI panelleri sadece bu config’i okuyup yazan ince bileşenler olsun.

[Inference] Prompt üretme mantığı (string birleştirme, provider’a göre format) tamamen lib/promptBuilder.ts içinde kalsın.

[Inference] Template/LocalStorage mantığı store/ + hooks/ içinde izole olsun; UI katmanı sadece aksiyon çağırarak çalışsın.