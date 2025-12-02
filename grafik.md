# FLUX AI PRO - Tekil Tema ve Profesyonel Tasarim Rehberi (500+ Satir)

Bu dokuman, butun siteyi tek bir tutarli tema diline baglamak, aydinlik/koyu/renkli (neon) varyantlarini kusursuz calistirmak ve sayfa bazinda profesyonel gorunum saglamak icin kapsamli yol haritasi sunar. Tumu ASCII, TR.

## 01. Amac ve Kapsam
- Tum sayfalarda tek tasarim dili, tek token seti, tek komponent ailesi ile tutarlilik.
- Light / Dark / Neon temalarinda ayni yapisal mantik, degisen palet ve efekt seviyeleri.
- Performans, erisilebilirlik (a11y), responsive ve i18n uyumunu zorunlu hale getirme.
- Explore ve Marketplace gibi kart tabanli akislarda gorsel + prompt eslesmesini garanti etme.
- Builder, Batch, Workflow gibi islevsel sayfalarda bilgi mimarisini netlestirme.

## 02. Tema Sistemi Ozeti
- Token tabanli: renk, tipografi, spacing, radius, shadow, blur, opacity, border, elevation.
- Tema dosyasi tek kaynak: `theme.css` veya Tailwind theme config, her tema icin ayrik palet.
- Componentler token isimleriyle beslenecek; renk ve boyut sablonlari yeniden kullanilacak.
- Glow/gradient gibi ozel efektler sadece opsiyonel modifier class ile acilacak.
- Motion ve focus ringler tema aware; kontrast ve hareket azaltma tercihlerine saygi duyacak.

## 03. Renk Tokenlari ve Katmanlari
- Yuzey katmanlari: `surface-0`, `surface-1`, `surface-2` (arka plan, kart, overlay).
- Metin katmanlari: `text-strong`, `text-default`, `text-muted`, `text-inverse`.
- Vurgu renkleri: `accent`, `accent-strong`, `accent-soft`; neon icin glow buffer.
- Durum renkleri: `positive`, `warning`, `danger`, `info`, hepsi light/dark/neon icin ayri hex.
- Cizgi/border tokenlari: `border-subtle`, `border`, `border-strong`.
- Opaklik presetleri: 0.02, 0.05, 0.08, 0.12, 0.2; tema bazli ayarlanabilir.
- Overlay renkleri: modal/sheet backdrop icin ayri tonlar, neon icin hafif renkli blur.
- Gradient kutuphane: soft gradient (light), deep gradient (dark), glow gradient (neon).
- Ikon/stroke renkleri: `icon-muted`, `icon-default`, `icon-strong`; temaya gore eslesen.
- Grafik paleti: grafik serileri icin 8 renk paleti, light/dark/neon varyant setleri.

## 04. Tipografi Tokenlari
- Font ailesi: display (baslik) + body (icerik); lisansli ve performans dostu secim.
- Hiyerarsi: h1-h6, subtitle, body, small, code; line-height sabit orantilar.
- Buton/input font-size sablonu: xs/s/m/l ile sabit padding yuksekligi.
- Monospace kod bloklari ve prompt metinleri icin tekil font; copy butonu ile uyumlu.
- Harf araligi ve paragraf spacing’i token ile tanimla; sayfa bazinda override edilmesin.
- Baslik altinda opsiyonel aciklama stili (muted metin) tum sayfalarda ayni boy ve renk.
- Mobilde baslik scale duzeltmesi (fluid type) ve min/max clamp.
- Renk kontrasti tipografi tokenlari ile uyumlu; neon modda okunabilirlik testli.
- Placeholder ve disabled metin renkleri tokenli; formlar arasi tutarlilik.
- Link stili: underline offset, hover animasyonu ve focus ring ayni sekilde tanimli.

## 05. Spacing ve Izgara Sistemi
- Grid: desktop 12 kolon, tablet 8, mobil 4; gutter sabit, section padding `px-6`.
- Dikey ritim: section `py-10+`, kart ic padding `p-6`, dar alanlarda `p-4`.
- Stack ve inline gap tokenlari: xs=4, s=8, m=12, l=16, xl=24, xxl=32.
- Kart radius sablonu: sm=8, md=12, lg=16; neon modda glow opsiyonel.
- Navbar/Sidebar yukseklikleri sabit; mobil nav bar 64px, header 72px.
- Modal genislikleri: sm 420px, md 640px, lg 960px; sheet %70 mobilde tam ekran.
- Form alan yuksekligi: input/select 44px, buton min 40px; mobil hit area 44px+.
- Icon boyutlari: xs 14, sm 16, md 18, lg 20, xl 24; stroke width sabit.
- Divider ve separator kalinligi 1px; opaklik tokenli; light/dark/neon farkli opaklik.
- Maksimum icerik genisligi: ana sayfa 1280-1440px; guide/icerik 1024px ideal.

## 06. Shadow, Blur, Glass ve Elevation
- Shadow presetleri: xsmall (card hover), small (modal), medium (dropdown), large (popover), neon-glow (opsiyonel).
- Glass stili: arka plan blur + opaklik; light/dark/neon icin farkli arka plan renkleri.
- Elevation haritasi: navbar/overlay en yuksek; card medium; button none; tooltip minimal.
- Focus ring: 2px solid veya outline + offset; tema bazli renk; neon ring parlaklik sinirli.
- Border radius ve shadow kombinasyonlari sabit; farkli sayfalarda degismiyor.
- Blur arka plan: modal/sheet backdrop icin 8-12px; neon icin renkli hafif tint.
- Hover state’te shadow artisi 1 seviye; active state’te shadow azalir, offset yok.
- Sticky bar’lar icin alt border veya hafif shadow; renklendirilmeyecek.
- Card glass varyanti: border 1px transparent, opaklik 0.08-0.12, blur 10px.
- Glow efektleri yalnizca neon: soft outer glow, metin okunabilirligine dikkat.

## 07. Motion ve Etkilesim
- Animasyon suresi: micro 120-180ms, orta 220-280ms, buyuk 320-400ms.
- Easing: standard cubic-bezier(0.16, 1, 0.3, 1), micro ease-out; neon icin minimal fark.
- prefers-reduced-motion destegi: tum animasyonlar kapatilir veya sure 0’a dusurulur.
- Hover/active durumlari sadece opaklik/scale 1.01; agresif animasyon yok.
- Drawer/Sheet kaydirma: dikey kayis, fade; modal acilis kapalis simetrik.
- Tooltip gecikmesi: acilis 120ms, kapanis 80ms; klavye odaklama ile aninda.
- Lottie/SVG animasyonlari icin CPU limit testi; FPS droplari loglanir.
- Transitionlar token bazli; sayfa arasi route gecis animasyonu hafif fade/slide.
- Loading skeleton shimmer: 1.2s linear gradient; motion reduce modda statik.
- Neon animasyonlari sinirli alanda: glow pulsate; performans izleme gerek.

## 08. Ikonografi ve Ilustrasyon
- Ikon seti tek kaynak (Lucide vb.); stroke width sabit; dolu/outline karisik kullanma.
- Ikon boyutlari semantik: aksi belirtilmedikce 18-20px; butonda 16-18px.
- Ilustrasyonlar (empty/error) hafif, temaya gore renk degisimi; neon icin desaturasyon.
- Durum ikonlari (success/warning/error/info) tek renk tonlari; arka plan badge soft.
- Avatar fallback: gradient arka plan + bas harf; tema paletine bagli.
- Kart kapak gorselleri: kenar radius ile uyumlu; shadow yok; overlay metin okunakli.
- Tab/Sidebar ikon-metin hizasi sabit; aktif durumda renk ve 1px border highlight.
- Button icinde ikon sol/sað padding sabit; sadece ikon butonlari kare sekil.
- Motion reduce modda ikon animasyonlari kapali; loading spinner yavaslatilir.
- Chart legend ikonlari ayni cap; renkler grafik paletinden otomatik gelir.

## 09. Formlar ve Girdi Bilesenleri
- Input/Select/Combobox ayni yukseklik; border, focus ring ve hata stili tutarli.
- Label ve yardim metni (description) alanlari ayni font-size ve renk; hata metni kirmizi token.
- Placeholder rengi muted; disabled gri; hatada ikon + border rengi tokenli.
- Textarea ve kod bloklari monospaced; copy butonu ayni yerde.
- Slider/Range bilesenleri: track/baseline renkleri tema tokenindan; thumb shadow minimal.
- Toggle/Switch: acik/kapali renk seti; klavye odakda ring; etiket hizasi tek duzlem.
- Checkbox/Radio: 16px cap; focus ring; hata durumunda border renk degisimi.
- Form durumlari: loading (buton disabled + spinner), success (green toast), error (red toast).
- Dosya yukleme: drag-drop alan; border dash; hover state; dosya tip/limit bilgisi.
- Form sekmeleri: birden fazla adim icin stepper veya tabs; consistent margin.

## 10. Kart, Panel ve Liste Bilesenleri
- Kart temel stili: radius md, border subtle, shadow xsmall, padding 20-24px.
- Kart basligi: ikon + title + optional badge; alt satir aciklama muted.
- Kart eylemleri sag uste; icon button’lar ghost; hover opaklik 0.8.
- Panel icinde tablo veya liste varsa ustte filter/sort bar sabit yukseklik.
- List item: 56-64px yukseklik, ikon/avatar + metin + aksiyon butonu.
- Split layout kartlar (Builder): sol ayar paneli, sag onizleme; align to grid.
- KPI kartlari (Dashboard): buyuk rakam, aciklama, ikon; opsiyonel sparkline.
- Tablo satirlari zebra opsiyonel; header sticky; mobilde card stack.
- Empty state karti: ilustrasyon + baslik + aciklama + primary CTA; tum sayfalarda ayni set.
- Error state karti: kirmizi ikon/badge, teknik bilgi icin copy trace ID.
## 11. Modal, Dialog, Sheet, Drawer
- Modal baslik + kapanis butonu ayni hizada; max width sinirlari (sm/md/lg).
- Backdrop blur ve opaklik tema bazli; ESC ve overlay click ile kapanma ayari.
- Dialog icerigi scroll icin body icinde; footer buton hiyerarsisi (primary sagda).
- Form modallari: enter key submit, ESC iptal; focus trap.
- Sheet (yan panel): transform kaydirma + fade; mobilde tam ekran, header sabit.
- Dialog animasyonu: 150-220ms scale + fade; shadow medium.
- A11y: `aria-modal`, role=dialog, labeledby+describedby; odak ilk interaktif elemana.
- Modal icinde uzun liste icin ScrollArea; scrollbar tema dostu.
- Onay modallari: destructive durumda kirmizi vurgu, ikinci onay satiri.
- Keyboard shortcuta tiklama ile kapatma degil; ESC var, Ctrl+Enter submit destegi.

## 12. Navigasyon ve Yerlesim
- TopBar: logo sol, nav linkleri, tema/dil toggle, bildirim ve profil menusu; mobilde hamburger + sheet.
- Sidebar: aktif sekme renkli bar veya arka plan soft; ikon+metin; collapse modu.
- MobileBottomNav: 4-5 ana sekme; ikon + etiket; aktif renk tema tokeni.
- Breadcrumb: Admin ve ic sayfalarda; son adim bold, digerleri muted; hover underline.
- Tabs: underline veya pill sekli; aktif rengin kontrasti tema tokeninden gelir.
- ContentTabs (Builder): durum cache, prefetch; loading bar altinda.
- Footer: basit link seti; mobilde tek sutun; tema uyumlu metin rengi.
- Search bar konumu: Explore/Marketplace/Collections ustte sabit; sticky filter bar.
- Notification bell / badge: global; sayfa icinde de benzer badge stili.

## 13. Tablo, DataGrid ve Grafikler
- Tablo header: uppercase small, muted; border bottom 1px; sticky header.
- Sort ikonlari sagda; siralama aktifken renk vurgusu.
- Satir yuksekligi min 48px; ic padding 12px; mobilde card format.
- Bos durum: tablo icinde empty state karti; CTA var.
- Grafikler: renk paleti tema aware; tooltip stili card ile uyumlu; legend ayni font.
- Eksen/etiket renkleri muted; gridlines opaklik 0.08-0.12; neon icin desaturate.
- Loading: skeleton bars/lines; data geldikten sonra fade in.
- Download/Export butonlari ikonlu; ghost stilde.
- Koyu temada gridline kontrast kontrolu; neon’da parlaklik siniri.
- Grafik icin hata durumunda mesaj + tekrar dene butonu.

## 14. Bildirim, Toast, Tooltip
- Toast stack max 4; konum sag alt; renkler tema tokenli.
- Toast tipleri (success/error/info/warning) renk/border uyumlu; ikon seti sabit.
- Toast metni max iki satir; ekstra bilgi icin "View details" linki modal acabilir.
- Tooltip: gecikme 120ms; kontrastli arka plan; ok ucu opsiyonel.
- Notification list satiri: ikon, baslik, metin, zaman, aksiyon; 56-64px yukseklik.
- Okundu/okunmamis state: arka plan tonu degisir; badge/govde renk degisimi.
- Notification detayinda linkler; guvenli navigate; hover state net.
- Live region (aria-live) ile ekran okuyucu icin anons; klavye ile focus yakalama.
- Mute/filtre islemleri: toggle ile bagli; state renk kodlu.
- Offline bildirimi: bar seklinde, tam genislik; renk warning; retry butonu.

## 15. Loading, Empty, Error, Offline
- Loading: skeleton + spinner; spinner rengi tema accent; skeleton shimmer reduce motion.
- Empty: ilustrasyon + baslik + aciklama + CTA; Explore/Collections/Marketplace ortak sablon.
- Error: kirmizi ikon, teknik ID (trace) kopyalama; "tekrar dene" butonu.
- Offline: sabit bar; onemli aksiyonlari disable; arkaplan sync kapali.
- Partial data: kardinal uyarilar; eksik alanlar gri; "yeniden yukle" butonu.
- Segment bazli loading: sadece ilgili panel skeleton; digerleri interaktif.
- On-demand data: tab degisiminde lazy fetch; loading indicator tab icinde.
- Form hatalarinda alan bazli mesaj; genel hata toast; guidance linki.
- Maintenance modu: global banner + modal; planlanan kesinti saati.
- Uzun isler: progress bar + asama listesi; iptal/yeniden dene butonu.

## 16. Performans ve Kaynak Kullanimi
- next/image veya esdeger ile gorsel optimizasyon; width/height belirtilmis.
- Kaynak on yukleme: font preconnect, kritik CSS inline; JS chunk split.
- LCP optimize: hero ve kritik gorsel priority; skeletonlar dogru boyutta.
- Lazy load: modallar, dialoglar, ikincil listeler; builder panelleri parcalara ayrilmis.
- Offline cache: ikon/font; gorsel cache icin cache-control; CDN parametreleri.
- FPS izlemesi: neon animasyonlarinda; log to console/monitoring.
- Event handler’lari throttle/debounce; scroll/resize optimize.
- Memorization ve virtualization: uzun listeler (Explore/Collections) icin.
- Background fetch: SWR/React Query; stale-while-revalidate; error boundary sarimi.
- Render tree temizligi: unmount on close; modal kapatinca state reset.

## 17. Erisilebilirlik (A11y)
- Renk kontrast testi (AA+); metin, ikon, border; neon icin ozellikle.
- Klavye navigasyonu: tab sirasi mantikli; skip-to-content linki; focus trap modallar.
- ARIA etiketleri: form alanlari, modal dialog, tab/accordion relation.
- Screen reader: live regions for toast/notification; loader role=status.
- Hit alanlari: buton/min tap 44px; spacing yeterli; radio/checkbox label clickable.
- Dil ve i18n: lang attribute; TR/EN metinleri; numerik formatlama.
- Motion reduce: animasyon kapama; skeleton shimmer statik; parallax yok.
- Form hatasi: aria-invalid, aria-describedby; hata mesajlari altinda.
- Icon-only butonlar icin aria-label zorunlu; close, back, menu vb.
- Link vs buton ayrimi: semantik dogru; router linkleri focusable.

## 18. Tema Varyantlari (Light / Dark / Neon)
- Light: yuksek okunabilirlik, soft border, dusuk shadow; gradientler soft.
- Dark: derin yuzeyler, dusuk saturation; border ve separator daha net.
- Neon: ayni layout, renk paleti parlak ama kontrastli; glow sadece ornamental siniflarda.
- Her tema icin: border opakligi, overlay rengi, text renkleri ayri token.
- Form, kart, tablo, modal icin her tema varyanti screenshot ve QA check.
- Grafik paletleri 3 tema icin ayrik; neon’da parlaklik azaltici clamp.
- Toggle degisiminde animasyon kisa; tema state localStorage; system preference auto.
- Tema reset to default; cache temizleme butonu; hatali tema key fallback.
- Fokus ring rengi tema bazli; neon icin daha koyu kontrast disliner ring.
- Aydinlik/koyu/neon karsilastirma tablosu: buton, kart, modal, input, tooltip ornekleri.

## 19. Responsive ve Breakpoint Kurallari
- Breakpoints: xs <480, sm 640, md 768, lg 1024, xl 1280, 2xl 1536.
- Navbar: desktop full; tablet minimal; mobil hamburger + sheet.
- Grid kolon: desktop 4-5 kart, tablet 3, mobil 2; tek sutuna dusmezse padding artir.
- Sidebar: md ve uzeri goster; mobilde kapali; sticky top 72px.
- Forms: tek kolon; desktopta iki kolon opsiyonel ama 640px max.
- Modallar: mobil tam ekran sheet; desktop ortali modal.
- Table: mobilde card-list; actions alt satira; badge/ikon boyut kuculmez.
- Typography: fluid type clamp; basliklar mobilde bir kademe kucuk.
- Hero/cover: mobilde yukseklik azalt; gradient overlay arttir.
- Buttons: icon-only mobilde; text kisaltilmis; tooltip mobilde devre disi.

## 20. Copywriting ve Mikro Kopya
- Metin tonu: net, kisaltmasiz, teknik terimler duz ve tutarli.
- CTAlar: tek fiil, kisaltma yok; ornek: "Olustur", "Kaydet", "Indir".
- Bos durum mesajlari: neden + cozum + CTA; teknik detay yok.
- Hata mesajlari: kullanici dostu + teknik ID opsiyonel; tekrarla butonu.
- Form label ve placeholder farkli; placeholder ipucu, label icerik.
- Onay modallari: eylemi ve sonucu acik yazar; geri alinabilirlik bilgisi.
- Bildirimler: 1-2 satir; uzun metin link ile modal acsin.
- Tooltip: tek cumle; jargon yok; sadece destekleyici bilgi.
- Pricing/Plan metinleri: para birimi ve vergi bilgisi net; iade/iptal bilgisi.
- Explore kartlari: prompt kisa ozet; tam prompt modalda; XSS sanitize.
## 21. I18n ve Dil Esleme
- Tum metinler ceviri dosyalarindan; hardcode metin yok.
- Dil toggle header’da; secim localStorage; auto-detect.
- Numerik, tarih formatlari locale aware; saat dilimi bilgi kartlarinda.
- Sagdan sola dil yok ama metin yonu destekli; stil bozulmasi testli.
- Ceviri kapsami test: eksik anahtar raporu; fallback uyarisi.
- Dil degisiminde layout flash olmamali; ssg/ssr prefetch dil dosyasi.
- Tarih/relatif zaman formatlayicilar tokenli; test veri TR/EN.
- Metin kisitlamalari: butonlarda max 2 kelime; overflow wrap testi.
- Dil dosyalarinda prompt/sablon metinleri sanitize; HTML yok.
- Error/empty/notification metinleri ceviri kapsamina eklendi mi kontrolu.

## 22. Sayfa Bazli - Home / Builder
- Layout: sol panel (scene/env/light/camera/style/negative/advanced), orta hero/preview, sag varyasyon/AI chat.
- Panel basliklari ikon + title; altinda ipucu; section padding sabit.
- AI Chat paneli kart ile ayni stil; input bar sabit alt; send buton rengi accent.
- Asset Browser trigger butonlari; modal icinde grid 4-5 kolon; filter bar sticky.
- ContentTabs ustte; aktif tab altinda ince progress; cache ve prefetch.
- Empty state: prompt yoksa ipucu kart; varyasyon listesi bosken CTA.
- Neon modda glow sadece hero kenarlari; okunabilirlik icin overlay.
- Preview alani: aspect ratio 16:9 default; dark overlay; download butonu.
- Form kontrolleri: Zod hatalarini alan bazinda goster; disabled state gri.
- Performans: panel virtualization; debounced updates; offline fallback.
- Access: klavye kisayollari (tab/shift-tab), focus ring; screen reader etiketleri.

## 23. Sayfa Bazli - Explore
- Kart stili: gorsel ustte, altinda baslik, prompt ozet, yazar, model etiketi.
- Like/Share butonlari ghost; ikon boyutu 18; sayac muted.
- Arama bar ustte sticky; filtre taglari yaninda; sort dropdown.
- Gercek gorsel baglantisi: `imageUrl` zorunlu; yoksa placeholder + "beklemede".
- Modal: buyuk gorsel, tam prompt, model bilgisi, copy butonu; ESC/overlay kapanis.
- Infinite scroll: skeleton kartlari; intersection observer; retry butonu.
- Offline durumda: grid disabled, offline banner; cache’ten son goruntuler.
- Card hover: hafif scale + shadow; neon modda glow sinirli.
- Tag badge renkleri tema tokeninden; hover underline yok.
- Error state: trace ID; "yeniden yukle" butonu; sade metin.

## 24. Sayfa Bazli - Marketplace
- Kartlar Explore ile ayni base; kategori, tag, provider, likes gosterimi.
- Filter bar: kategori pill, arama input, siralama select; sticky.
- Preview modal: prompt/negative kod blok; copy buton; provider rozet.
- "Load in builder" CTA primary; ikinci buton "Kaydet" (favori).
- Yetersiz veri: "Top picks" sablon seti; skeleton + dummy data.
- Like korumasi: login yoksa modal veya toast ile login’e yonlendir.
- Trendler: trend arama terimleri badge listesi; clickable.
- Listing sayfasi: pagination veya infinite scroll; skeleton.
- Error handling: toast + inline hata; retry; trace ID.
- Renk uyumu: badge ve butonlar tema tokenli; neon sadece outline glow.

## 25. Sayfa Bazli - Collections
- Liste view: kart grid; select all kutusu; toplu aksiyon bar ustte.
- Public/Private rozet: yesil/gri; ikon lock/unlock; neon glow yok.
- Create modal: isim, aciklama, tag, public toggle; hatalar alan bazinda.
- Drag-drop reorder: handle ikon; hover highlight; optimistic UI.
- Detay sayfasi: grid Explore kartlariyla ayni; filter/sort ustte.
- Export buton: JSON/CSV/ZIP; ikon + metin; ghost.
- Paylasim token bilgisi: banner; sure/tek kullanim; copy buton.
- Empty state: ilustrasyon + CTA "Ilk koleksiyonunu olustur".
- Offline: sadece lokal cache goster; sync kapali; banner.
- Hata: toast + inline; trace ID; rollback secenegi.

## 26. Sayfa Bazli - Batch
- Form adimlari: Prompt > Varyasyon > Saglayici > Onay; stepper ustte.
- Sag panel: maliyet ve tahmini sure; card stili; renkli ikonlar.
- Varyasyon listesi: kart + collapse; her satirda provider/AR/quality/seed.
- Submit buton: primary; disable loader; iptal buton ghost.
- Sonuc listesi: grid kartlar Explore tabanli; karsilastirma toggle.
- Ilerleme: progress bar + timeline; iptal/durdur butonu.
- Uzun sureli is: hibernate/resume token; info banner.
- WebSocket guncelleme; fallback polling; offline banner.
- Hata senaryosu: parcali basari; yeniden dene butonu; rapor indir.
- Export: zip + manifest.json; CTA ghost; info text muted.

## 27. Sayfa Bazli - Workflows
- Recorder: adim listesi timeline; ikon tipleri; add step butonu belirgin.
- Player: hiz kontrolu, geri-sarma; hatali medya fallback placeholder.
- Draft auto-save: banner; resume link; sekme kapanis uyarisi.
- Paylasim token: banner; copy; sureli; tek kullanim.
- Versiyonlama: diff gorunumu; step farklari renklendirilmis.
- Comment/mention: satirici inline; mention popover; notify flag.
- Import/Export: JSON upload/download; validation hatalari.
- Empty state: "Kayda basla" CTA; ilustrasyon.
- Mobile layout: tek sutun; floating action button kayit baslat.
- Error handling: toast + inline; trace ID; rollback step.

## 28. Sayfa Bazli - Dashboard
- KPI kart grid 4lu; altinda tab’li detay (Credits/Generations/Templates).
- Grafikler: soft grid, tooltip, legend; tema paleti ile uyumlu.
- Activity kart: son giris, toplam giris, hesap yasi; ikonlu.
- Template ve generation listeleri: tablo veya kart; inline filtre.
- Bos veri: empty state kart; CTA "Uretim baslat".
- Loading: skeleton KPI; grafik shimmer; tablo skeleton.
- Error: toast + inline; copy trace ID.
- Forecast bileseni: gradient bar; tipografi muted.
- Anomali banner: warning rengi; "detay" buton.
- Export: CSV/JSON; ghost buton; tooltip.

## 29. Sayfa Bazli - Auth ve Recovery
- Form kart: max 480px; center align; padding 32px; radius 16.
- Input + label + hata; ReCaptcha altinda; 2FA kod alani.
- OAuth butonlari: icon + text; outline varyant; hover soft.
- Forgot/Reset: iki adim; token ekraninda bilgi metni muted.
- Callback: loading spinner; hata durumunda toast + inline hata.
- Session info: "Bu cihaz hatirla" toggle; bilgi badge.
- Error mesajlari: kullanici dostu; teknik ID opsiyonel.
- Dark/light uyumu: border/placeholder kontrast.
- Keyboard nav: tab sirasi; submit Enter; cancel ESC modal.
- Microcopy: acik ve kisa; bosluk ve hiza sabit.

## 30. Sayfa Bazli - Settings
- Genel sekme: tema/dil/tercih toggle; card gridi.
- 2FA kart: QR gorsel, kod input, recovery kodlari linki.
- API keys: liste tablosu; scope rozetleri; copy buton; rotate.
- Bildirim tercihleri: toggle listesi; info metin; kaydet butonu.
- Account security: session listesi; sign out all; warning rozet.
- Form hatalari alan bazli; kaydet/don butonlari sabit yerde.
- Skeleton: kart bazli; loading indicator yoksa bos.
- Audit log baglantisi: modal veya sayfa; tablo stili.
- Neon mod: glow yok; yalnizca accent.
- Success toast: yesil accent; net mesaj; auto dismiss.
## 31. Sayfa Bazli - Notifications
- Liste satiri: ikon + baslik + aciklama + zaman + aksiyon.
- Okundu/okunmamis stil farki; badge veya arka plan tonu.
- Filtre bar: tip, tarih, okunmus; clear all.
- SSE/WebSocket push; offline queue; fallback polling.
- Empty state: ilustrasyon; CTA "Bildirim ayarlarini ac".
- Error: toast + inline; retry buton.
- Mobile: swipe to mark read/delete opsiyonel; hit area buyuk.
- Neon: renkli ikonlar, glow yok; arka plan kontrastli.
- Scroll: sonsuz yukleme; skeleton satirlar.
- A11y: role=list, listitem; aria-live none; focus dogru.

## 32. Sayfa Bazli - Pricing
- Plan kart seti: fiyat, kredi, ozellik listesi; CTA alt.
- "Onerilen" plan badge; renkli border; glow yok.
- Ozellik listesi: ikonlu bullet; kisa metin; 2-3 satir limit.
- Kararsiz matris: tablo format; satir ikonlari; responsive stack.
- Kupon input: inline; dogrulama mesaji; loading state.
- SSS: accordion; ikonlu; spacing sabit.
- Guven rozetleri: PCI veya benzeri; muted ikon.
- CTA: scroll on top; sticky checkout butonu mobilde.
- Fiyat format: locale aware; vergi bilgisi acik.
- Error/empty: plan yuklenmedi; skeleton; retry.

## 33. Sayfa Bazli - Guide
- Tabs: getting started, builder, analyzer, assets, providers, formats, advanced.
- Arama: highlight + recent search; clear butonu.
- Kartlar: ikon + baslik + aciklama; duzenli grid.
- Kod bloklari: monospace; copy butonu; line wrap yok.
- Video/JSON slot: responsive embed; border radius.
- Linkler: external link ikon; yeni sekme; underline.
- Sticky side nav (desktop); mobilde accordion TOC.
- Kopyala XSS korumasi; uzun metin uyarisi.
- Broken link checker raporu; 404 yakalama.
- Feedback butonu: faydali/faydasiz; mini toast.

## 34. Sayfa Bazli - Profile
- Hero: avatar, isim, bio, sosyal linkler; follow butonu.
- Grid: portfolyo kartlari Explore stili; lazy load.
- Stats: koleksiyon/sablon/begeni; badge; muted label.
- Filtre: en yeni, en cok begeni; tabs; sort icons.
- Gizlilik: public/friends/closed; rozet renkli.
- Edit modal: inline form; hata alan bazli; save/cancel.
- Background gorsel opsiyonel; blur overlay.
- Action bar: message/follow/block; ghost butonlar.
- Empty: "Henuz icerik yok"; CTA "Paylas".
- Error/offline: banner; retry; cache fallback.

## 35. Sayfa Bazli - Admin
- Layout: sidebar + breadcrumb + page header; action buttons sagda.
- Tablo stili tekil; zebra opsiyonel; header sticky.
- Filter bar: status, rol, tarih; arama; reset buton.
- Formlar: CSRF, rol bazli; action modallari destructive renkte.
- Audit trail: diff gosterimi; tarih/kim; read-only tablo.
- Feature flag panel: toggle grid; aciklama; risk etiketi.
- Publish/deploy kartlari: uyarilar; confirm modallari.
- Empty/error/skeleton: ortak sablon; trace ID.
- Neon: minimal; glow yok; renkler azaltildi.
- A11y: table role; keyboard sort; focus ring.

## 36. Sayfa Bazli - Guide/Static/Eyaletler
- 404/500 sayfalari: ilustrasyon, acik mesaj, CTA home.
- Maintenance: banner + modal; planlanan saat; durum rengi.
- Legal/Terms/Privacy: tek kolon; baslik + paragraf; linkler.
- Support/FAQ: accordion; arama bar; contact CTA.
- Download/Changelog: timeline listesi; badge; kod bloklari.
- Footer linkleri: grid; tema renkli; hover underline.
- Print uyumu: background off; metin okunur; linkler altcizgili.
- High contrast opsiyonu: tema tokenlari degisim; ringler kalin.
- Offline bilgi sayfasi: static; icon + text; copy block.
- Error layout: card; try again; trace ID.

## 37. Gorsel Politikasi ve Explore Gorsel Eslesmesi
- Explore kartlari API’den gelen gercek `imageUrl` kullanir; zorunlu alan.
- Yoksa `status: pending` ile placeholder gradient + spinner.
- Batch/Builder cikislari Explore feed’e SSE/WebSocket ile push; polling fallback.
- Aspect ratio clamp; object-fit cover; radius ayni.
- Gorsel indirme: format secimi (webp/jpg) ve kalite parametresi; neon renk degistirme yok.
- Onizleme modalda daha buyuk gorsel; zoom yok; keyboard nav.
- CDN parametreleri: width/quality; DPR aware; accept next/image pipeline.
- Hatali URL’ler icin retry + fallback; log kaydi.
- Gorsel alt metin: prompt kisaltmasi; a11y icin.
- Izleme: load time metrigˆi; hata orani dashboard’da.

## 38. Komponent Standardizasyonu
- `Button`: 5 varyant, 3 boyut; ikonlu buton; loading state spinner sol.
- `Input/Select/Combobox`: label/hint/error; clear butonu; prefix/suffix ikon.
- `Card`: default, glass, outline; header/body/footer slot; action area.
- `Badge`: solid/soft/outline; status renkleri; pill form.
- `Tabs`: underline/pill; animated indicator; keyboard nav; lazy mount opsiyon.
- `Accordion`: arrow icon; allow multiple; motion reduce.
- `Modal/Dialog`: header/title/description; footer actions; close button icon.
- `Sheet/Drawer`: side slide; overlay; close zone; sticky header.
- `Toast`: success/info/warn/error; max width; truncation; close button.
- `Skeleton`: line/block/avatar/card; shimmer; reduce motion kapatma.

## 39. Durumlar ve Gecisler
- Hover: opaklik 0.9 veya border rengi; scale 1.01 max.
- Active: shadow azalir; scale 0.99; text rengi degismez.
- Focus: ring 2px; offset; tema aware; neon ring parlakligi kontrol.
- Disabled: opaklik 0.5; cursor not-allowed; shadow yok.
- Loading: spinner + disable; text yarisi; aria-busy.
- Selected: background soft accent; border accent; text strong.
- Error: border/durum rengi; ikon; mesaj altinda.
- Warning: amber tonu; ikon; action butonu ghost.
- Success: yesil tonu; ikon; auto dismiss toast.
- Info: mavi tonu; ikon; link to docs.

## 40. Veri Girisi ve Validasyon
- On submit: global error toast + alan bazli hata; hatali alana scroll.
- On blur: alan bazli validation; hatayi hemen goster.
- Success state: yesil check ikon; mesaj; optional auto close.
- Rate limit: mesaj; bekleme suresi; action disabled.
- Realtime validation: email format, password strength bar.
- Mask/formatting: telefon/IBAN vs; placeholder ipucu.
- Limitler: max length; counter; overflow uyarisi.
- File upload: tip/limit kontrol; thumbnail; remove; retry.
- Autosave: status badge; timestamp; error toast.
- Offline form: disable submit; store draft; online olunca gonder.
## 41. Performans ve Test Planlari
- Lighthouse hedef: Perf/A11y/Best/SEO > 90; 3 tema icin rapor.
- Playwright e2e: auth, builder, batch, marketplace, settings, explore feed gorsel kontrol.
- Jest/RTL: form validasyonu, tema toggle, layout snapshot.
- Visual regression: kritic sayfalar icin 3 tema screenshot baseline.
- Load test: /api/v1/batch ve /ai/chat; UI spinner/timeout handling.
- Bundle analiz: buyuk paketler split; ikon tree-shake; fonts subset.
- FPS test: neon glow ve animasyonlu komponentler; reduce motion uyumu.
- CI gate: lint, test, typecheck, a11y lints; gitleaks, npm audit.
- QA checklist: her sayfa icin empty/error/loading/offline; tema karsilastirma.
- Smoke: SSR/CSR farklari; locale build; env degiskenleri.

## 42. Izleme, Telemetri ve Hata Yakalama
- Sentry/Benzeri: UI hatalari; breadcrumb; user agent; tema bilgisi.
- Performance eventleri: LCP/FID/CLS; gorsel yukleme sureleri; neon animasyon FPS.
- Logging: warning/error to console minimal; user mesajlari temiz.
- Metrics: Explore image load success rate; toast/hata oranlari; modal acilis suresi.
- Alerting: hata oraninda threshold; gorsel yukleme hatalari; SSE baglanti kesilmesi.
- Feature flag eventleri: hangi tema kullanildi; hangi varyant acik.
- Privacy: PII maskesi; prompt sanitizasyon; logda gizli bilgi yok.
- Rate limit raporu: UI’da rate limit hatalari sayaci; destek linki.
- Retry stratejisi: fetch hatalarinda max 3; exponential backoff; cancel.
- Offline/online eventleri: banner; telemetri; sync denemesi.

## 43. Kaynak ve Varlik Yonetimi
- Ikon seti: tek paket; duplikasyon yok; dynamic import yoksa tree-shake.
- Fontlar: display/body iki aile; preload; fallback stack.
- Gorsel CDN: width/quality parametreleri; format=auto; cache headers.
- Asset pipeline: svg optimize; lottie boyut kontrol; gradient arka plan file yok.
- Favicon ve manifest: tema renklerine uygun; PWA simgeleri.
- HDRI/material assetleri: preview thumb boyutu; lazy load; offline cache.
- Sprite kullanimi: loading spinner vs; minimal.
- Dokuman/JSON config: static import; caching; versiyon numarasi.
- Dark/neon screenshot setleri: QA icin asset klasoru.
- Dosya adlandirma: kebab-case; tokenlar acik; tema dosyalari ayri.

## 44. Guvenlik ve Gizlilik Tasarimi
- Prompt sanitizasyonu; XSS filtre; HTML render yok.
- Download linklerinde imzali URL; sure siniri.
- Paylasim token banner; sure/tek kullanim; ip tabanli kural.
- OAuth state/nonce; callback hata ekranlari; teknik ID.
- Rate limit UI: bekleme suresi goster; inline mesaj.
- Formda autocomplete kontrolu: hassas alanlarda kapali.
- Clipboard islemleri: izin kontrol; copy icin bilgi.
- Media load: trust domain listesi; CSP uyumu.
- Error detaylari: kullaniciya sade; logda teknik; PII maskeli.
- Theme/localStorage anahtarlari: isimlendirme sablonu; schema version.

## 45. Kopya, Dil ve Mikro Mikro Detaylar
- Button metinleri: tek fiil; 14-16 karakter siniri.
- Uzun promptlar: truncation; "tamamini goster" linki modal.
- Tag’ler: max 3-5; overflow scroll yok; responsive wrap.
- Model/provide rozetleri: renk kodu; tooltip ile aciklama.
- Zaman formatlari: relative + exact tooltip; timezone uyumu.
- Sayfa basliklari: net; meta title/desc doldurulacak.
- Yardim linkleri: guide anchor; external icon; yeni sekme.
- Copy buton: inline; toast "Kopyalandi"; error "Basarisiz".
- Kupon/hata mesajlari: kisa; teknik terim yok.
- CTA hiyerarsisi: primary tek; secondary ghost; destructive kirmizi.

## 46. Neon Mod Spesifik Kurallar
- Glow sadece ornamental siniflarda: neon-border, neon-text, neon-button mod.
- Metin kontrasti icin desaturate; arka plan koyu; overlay artir.
- Hover efekti: shadow + glow; scale yok; motion reduce saygi.
- Gradientler: iki renk; opaklik 0.08-0.14; blur altinda.
- Grafikler: neon paleti ama grid/eksen desaturate; okunabilirlik.
- Formlar: glow yok; sadece accent rengi degisir; ring kontrasli.
- Badge: neon renk soft; text beyaz; border soft.
- Modal backdrop: renkli tint; blur 12; opaklik 0.4.
- Icon stroke: beyaz veya acik gri; glow yok; sert hat.
- Card border: neon accent 1px; opaklik dusuk; shadow minimal.

## 47. Dark Mod Spesifik Kurallar
- Background gradient: koyu gri; cizgi opaklik dusuk; border vurgulu.
- Metin rengi: #e8e8e8 default; muted #a0a0a0; inverse siyah.
- Kartlar: surface-1, border subtle; shadow xsmall; glass opakligi 0.08.
- Tooltip/Dropdown: surface-2; border; shadow medium.
- Grafikler: gridline opaklik 0.1; palet daha parliksiz.
- Form placeholder: muted; focus ring accent; hata kirmizi; disabled gri.
- Tab/Sidebar aktif: soft accent arka plan; ikon acik renk.
- Modal backdrop: siyah 0.6; blur 10.
- Glow yok; neon degil; sade.
- Icon stroke: 1.5; renk acik; hover opaklik 0.8.

## 48. Light Mod Spesifik Kurallar
- Background: acik gri/beyaz; gradient soft; border hafif.
- Metin: #111 strong; #555 muted; link accent.
- Kart: shadow xsmall; border 1px #e5e5e5; glass opaklik 0.6.
- Tooltip/Dropdown: beyaz; shadow medium; border subtle.
- Grafik: gridline 0.08; palet parlak; legend konturlu.
- Form: placeholder gri; focus ring mavi/tema accent; hata kirmizi.
- Tab/Sidebar aktif: accent underline; arka plan soft.
- Modal backdrop: siyah 0.4; blur 8.
- Button: primary accent; secondary outline; ghost gri.
- Icon stroke: koyu; hover opaklik 0.8.

## 49. Migration ve Uygulama Adimlari
- Adim 1: Tema token dosyasini (renk/spacing/radius/shadow/opacity/blur/type) olustur.
- Adim 2: Component library’de token kullanmayan renk/paddingleri kaldir, token’a bagla.
- Adim 3: Global layout (TopBar/Sidebar/MobileNav/PageLayout) tokenli hale getir.
- Adim 4: Kart/tablo/form/modal butun varyantlari tek dosyadan tuketecek sekilde refaktor.
- Adim 5: Tema saglayici (Context) ve storage; tema degisiminde hydration hatasini cozumle.
- Adim 6: Light/Dark/Neon paletlerini uygulayip screenshot regression al.
- Adim 7: Sayfa bazli QA: loading/empty/error/offline, 3 tema; responsive.
- Adim 8: Explore/Marketplace gorsel pipeline baglantisi dogrula; placeholder’lari birlestir.
- Adim 9: Lint/test/a11y raporlari CI gate; Lighthouse raporu pipeline’a ekle.
- Adim 10: Dokumantasyon (README/grafik.md) guncelle ve ekip rehberi paylas.

## 50. QA Checklist (Tema ve Sayfa)
- Light/Dark/Neon: buton, kart, input, modal, tooltip, tab, badge, toast screenshot.
- Responsive: xs/sm/md/lg/xl; navbar, grid, tablolar, modallar.
- A11y: kontrast testi, tab sirasi, screen reader etiketleri, focus trap.
- Performans: LCP <2.5s, CLS <0.1, TBT dusuk; neon animasyon FPS.
- Explore: imageUrl zorunlu; placeholder; retry; SSE/polling.
- Marketplace: arama/filtre/siralama; preview modal; load in builder.
- Collections: select all, batch delete, public toggle; drag-drop; export.
- Batch: stepper, cost/time panel, progress timeline, cancel/resume.
- Workflows: recorder/player; auto-save; share token; diff; comment.
- Dashboard: KPI, grafik, tablo; anomaly banner; export.
- Auth/Settings: 2FA, API key, recaptcha; form hatalari; toast.
- Notifications: okundu/okunmamis; filtre; SSE/polling; swipe mobil.
- Pricing: plan kartlari, matris, kupon; CTA; SSS.
- Guide: tabs, arama, copy, link; broken link check.
- Admin: tablo filtre; audit trail; feature flag; destructive modal.
- Offline: banner; disabled actions; cache fallback; sync uyarisi.
- Error: trace ID; retry; inline + toast; rollback.
- Microcopy: ceviri; metin uzunlugu; CTA net; placeholder vs label ayrimi.
## 51. Visual Regression Kapsami
- Builder ana ekran (light/dark/neon).
- Explore grid + modal; placeholder ve gercek gorsel.
- Marketplace kategori ve preview modal; load in builder.
- Collections list + detail; drag-drop state.
- Batch form ve sonuc grid; timeline.
- Workflows recorder + player.
- Dashboard KPI + grafik; tablar.
- Auth login + 2FA modal.
- Settings 2FA/API key; toast.
- Notifications list; filtre; empty.
- Pricing plan kartlari + matris.
- Guide tab ve kod bloklari.
- Admin tablo ve modal.
- 404/500/maintenance.

## 52. Veri ve Durum Akisi Uyumlari
- API client: tema bagimli degil; hata mesaji sanitize.
- State store: UI store’daki tema/dil/panel state’leri resetlenebilir.
- Cache politikasi: SWR stale-time; focus revalidate; offline disable.
- Polling ve SSE: auto reconnect; backoff; offline’daki bekleme.
- Error boundary: sayfa bazli; fallback UI; reset butonu.
- Suspense/loader: skeleton kullan; spinner sadece kucuk bilesenlerde.
- Form state: optimistic update; rollback; toast.
- URL parametresi: filtre/sort/sayfa durumu; shareable link.
- LocalStorage: tema/dil/prefs; schema version; migration handler.
- Analytics: pageview, tema secimi, kritik hata olayi; gizlilik.

## 53. Kod Organizasyonu ve Yapilandirma
- Tema token dosyasi: `theme/tokens.ts` veya CSS var; 3 palet.
- Global stil: `globals.css` minimal reset; base typography; body bg per theme.
- Component library: `components/ui` tokenli; paylasilan primitive.
- Sayfa layout: `components/layout` (TopBar/Sidebar/PageLayout/BottomNav).
- Feature bilesenleri: Explore/Marketplace/Batch/Workflow moduler; tokenli.
- I18n: `i18n/` klasoru; hook; provider; SSR uyumlu.
- Store: `store/ui` vs; tema/dil state; persistent config.
- Assets: `public` veya `assets`; optimized; manifest.
- Tests: `__tests__` veya `tests/`; Playwright config; snapshots.
- Docs: `grafik.md`, `SYSTEM_FULL_UPDATE_NOTE.md`, `updatev1.md` link.

## 54. Lighthouse ve A11y Raporlama
- 3 tema icin Lighthouse CI; rapor kaydet; skor uyarisi.
- Axe/Pa11y taramasi; kontrast, label, aria, heading hiyerarsi.
- Tap hedef testi; pointer hedef; hatali odaklar.
- CLS kaynaklari: font swap; image dimension; dynamic inject fix.
- FID/TBT: event handler optimizasyonu; heavy JS bolunmesi.
- PWA (opsiyonel): manifest, offline page, add to home; neon uyum.
- Printing: tema background kapat; metin siyah; link altcizgili.
- Screen reader smoke: modallar, tablar, accordions.
- Fokus sirasi test: keyboard nav; skip link; close buttons.
- Motion reduce testi: skeleton shimmer kapat; animasyon yok.

## 55. Explore Gorsel Donus Pipeline Detay
- Backend feed: prompt + imageUrl + status; yoksa pending placeholder.
- SSE endpoint: yeni gorseller push; client subscribe; reconnect strategy.
- Polling fallback: 20-30s; backoff; online SSE olunca dur.
- Client UI: kart component image loader; onError => placeholder + retry.
- Placeholder dizayni: gradient bg; icon; text "Beklemede".
- Modal: data fetch on open; spinner; error state; retry button.
- Cache: image request cache; revalidate on focus; offline fallback last known.
- Metrics: load time, fail rate; log to monitoring; anomaly threshold.
- Security: sanitize prompt; domain whitelist for images.
- CDN: width/quality; DPR aware; accept next/image pipeline.

## 56. Neon/Glow Performans Tedbirleri
- Glow box-shadow limit 2-3 per sayfa; degrade efektleri minimize.
- GPU stil: will-change sadece gerekli elementlerde; degrade yok.
- Animation throttle: requestAnimationFrame; setInterval kullanma.
- Drop shadow vs box shadow: seffaf degrade; stacking context kontrol.
- Monitor: FPS overlay dev; Sentry perf sample; degrade fallback.
- prefers-reduced-motion: glow pulse kapat; static state.
- Gradient overlay: CSS var’lar; reuse; inline base64 yok.
- Icon glow: stroke lighten degil; arka plan parlatma yok.
- Scroll performansi: parallax yok; background fixed yok.
- Memory leak avci: modallar unmount; event listener temizligi.

## 57. Copy ve Icerik Uyarlamalari
- Explore prompt ozet 140 karakter; "devamini gor" modal.
- Marketplace sablon aciklamasi 160 karakter; multi-line clamp.
- Collections ad 60 karakter; aciklama 160; tag sayisi 5.
- Batch prompt alan: 1000 char; counter; soft warn 900+.
- Workflow ad 80; aciklama 200; step note 200.
- Notifications baslik 64; aciklama 120; truncate ellipsis.
- Pricing ozellik bullet 64; max 7 madde; net fiil.
- Guide baslik 48; alt baslik 64; paragraf 120 per cumle.
- Button text 2-3 kelime; placeholde ipucu; label net.
- Toast 2 satir; max 140 char; link var ise "Detaylari ac".

## 58. Mobil Deneyim ve Gestures
- Bottom nav 4-5 tab; icon + text; haptic (opsiyonel).
- Cards: 2 kolon; padding artir; tap target 44px.
- Modallar sheet format; full height; close bar.
- Scroll snap yok; infinite scroll optimize.
- Swipe actions: notification satirinda; confirm toast.
- Keyboard push: input focus’tayken viewport kayma; sticky CTA reposition.
- Offline banner en ust; cift satir degil; close icon.
- Touch states: butonda opaklik; ripple yok.
- Long press: copy prompt; tooltip degil.
- Input icin clear butonu; accesible.

## 59. Hata Mesajlari ve Destek
- Genel hata: "Bir sey ters gitti" + "Tekrar dene" + trace ID kopya.
- Auth hata: "Giris yapilamadi" + sebep; 2FA/Recaptcha uyarisi.
- Network hata: "Ag hatasi" + offline banner; yeniden dene.
- Permission hata: "Erisim reddedildi" + login/rol bilgisi; destek linki.
- Rate limit: kalan sure; bekleme; eylem disabled.
- Form hata: alan altinda; ikon; renklendirme; genel toast.
- SSE/polling kesinti: banner; otomatik yeniden baglanma.
- Upload hata: dosya tipi/limit; tekrar dene; log ID.
- Export hata: "Paket olusturulamadi"; retry; rapor indir.
- Feedback kanali: help link; support email; doc link.

## 60. Stil Kodlama Standartlari
- Sadece token isimlerini kullan; renk hex inline yasak.
- Margin/padding sablonlari; random spacing yok.
- Component props: size/variant only; style override minimal.
- CSS modul/utility karisiminda token referansi; "glass", "pill" classlari ortak.
- Animasyonlar var; reduce motion guard; duration token.
- Shadow/blur sablon; custom shadow yasak.
- Border radius 3 seviye; ayri radius yok.
- Icon size constant; stroke width ayni; doldurma yok.
- Color mode class (light/dark/neon) root’ta; child uyum.
- Z-index haritasi: modal 1300+, dropdown 1200, toast 1100, nav 1000, base 1.
## 61. Uygulama Kontrolleri (Build/Run)
- `.env` tema ayari yok; client store.
- Build warning temiz; CSS basligi az; purge.
- Tree shaking; dead code yok; loglar dev-only.
- Hot reload stabil; theme switch flash yok.
- SSG/SSR hydration: tema/dil fetch; mismatch fix.
- Img optimizer; unoptimized yok; alt text var.
- Fonts preload; CLS dusuk.
- Polyfill sadece gerekirse; bundle buyumesin.
- Monitoring keyleri: Sentry DSN; Prometheus metrics.
- Post-build: screenshot, lighthouse, visual diff.

## 62. Design Tokens Detay Listesi
- Renk: `--color-surface-0/1/2`, `--color-text-strong/default/muted/inverse`, `--color-accent`, `--color-positive/warning/danger/info`, `--color-border/subtle/strong`, `--color-overlay`, `--color-glass`.
- Tipografi: `--font-display`, `--font-body`, `--font-code`; size scale xs-sm-md-lg-xl-2xl; line height tokenlari.
- Spacing: `--space-4/8/12/16/20/24/32/40/48/64`.
- Radius: `--radius-8/12/16`; pill = full; circle = 999.
- Shadow: `--shadow-xs/s/m/l`, `--shadow-glow`; neon modul.
- Blur: `--blur-6/8/10/12`; glass blur.
- Opacity: `--opacity-02/05/08/12/20/40/60/80`.
- Timing: `--ease-standard`, `--ease-exit`, `--dur-fast/med/slow`.
- Elevation z-index: `--z-nav`, `--z-dropdown`, `--z-modal`, `--z-toast`.
- Border width: `--border-1/2`; focus ring width 2; offset 1.

## 63. Component Slot ve API Kurallari
- Card: `header/body/footer`; header icin title, description, actions; body icin content; footer icin buton veya meta.
- Button: props `variant`, `size`, `icon`, `loading`, `disabled`, `fullWidth`.
- Modal: `title`, `description`, `isOpen`, `onClose`, `footer`; close on overlay optional.
- Tabs: `items`, controlled/ uncontrolled; lazy mount flag; indicator width align text.
- Toast: `type`, `title`, `description`, `action`; autoClose ms; position.
- Badge: `variant` (solid/soft/outline); `tone` (accent, info, success, warning, danger).
- FormField: `label`, `description`, `error`, `required`, `iconLeft`, `iconRight`.
- Tooltip: `content`, `delay`, `side`; controlled by hover/focus.
- Progress: `value`, `label`, `indeterminate`; accessible.
- Skeleton: `variant` (text, circle, card, bar); width/height props.

## 64. Sayfa Icerigi ve Bilgi Mimarisi
- Ana menu: Home, Explore, Marketplace, Batch, Collections, Workflows, Dashboard, Notifications, Pricing, Guide, Settings, Profile.
- Secondary: Admin, Auth flows, 404/500, Legal, Support.
- Builder: ana aksiyon "Uret", ikinci aksiyon "Kaydet", "Iptal".
- Explore: arama, filtre, sort; paylas; like; copy prompt.
- Marketplace: kategori, siralama, load in builder; preview modal.
- Collections: olustur, sec, sil, paylas, export.
- Batch: yeni batch, durdur, iptal, export; timeline.
- Workflows: kaydet, paylas, import/export, yorum.
- Dashboard: metrik; filtre; export; anomaly uyarisi.
- Notifications: filtre; okundu; temizle; mute.
- Pricing: plan sec; kupon; matris; SSS.

## 65. Offline ve Degisen Baglanti Senaryolari
- Offline bar: tam genislik; warning; "Tekrar dene" buton.
- Data fetch: stop polling; SSE disconnect; queue actions.
- Forms: disable submit; taslak kaydet; online olunca gonder.
- Explore: son cache gorseller; begeni/like kuyruga eklenir.
- Marketplace: arama devre disi; cache’i goster; uyar.
- Collections: olusturma/duzenleme devre disi; local store; sync.
- Batch: yeni is engellenir; devam eden isler guncellenmez; uyar.
- Workflows: kayit durur; draft saklanir; resume uyarisi.
- Settings: kaydet disabled; bilgilendirme metni.
- Metrics: offline olay sayaci; log to storage.

## 66. Veri Maskeleme ve Gizlilik
- Prompt/isim alanlari sanitize; HTML tag yok.
- PII tespiti: email/telefon/iban; kullaniciya uyari; log maskeleme.
- Loglarda prompt kisalt; hash ID; trace ID.
- Gorsel URL domain whitelist; embed yok.
- Cookie/localStorage anahtar adlari neutral.
- Tokenler (tema/dil) haric hassas veri localStorage’da tutulmaz.
- Download/Export dosyalari imzali URL; sureli.
- Share token: sure/tek kullanim; ip siniri.
- Analytics: anonim; PII yok; opt-out link.
- Error raporu: kullanici verisi maskeleme; PII drop.

## 67. Metin ve Renk Kontrast Ornek Haritasi
- Light: text #111, muted #555, border #e5e5e5, surface #fafafa/#fff, accent #4f46e5 or #2563eb.
- Dark: text #e8e8e8, muted #a0a0a0, border #2a2a2a, surface #0f0f10/#16161a, accent #7c3aed or #38bdf8.
- Neon: text #e6f7ff, muted #9ad7f5, border #123, surface #05060a/#0a0c14, accent #7e3ff2 or #18d1ff; glow #7e3ff233.
- Success: light #16a34a, dark #22c55e, neon #2af598; Warning: light #f59e0b, dark #fbbf24, neon #ffb347; Danger: light #ef4444, dark #f87171, neon #ff6b6b; Info: light #0ea5e9, dark #38bdf8, neon #4fd1ff.
- Badge soft backgrounds: accent 0.1 opaklik; text accent strong; border accent 0.2.
- Tooltip: light bg #111 text #f8f8f8; dark bg #222 text #f0f0f0; neon bg #0b1224 text #e6f7ff.
- Overlay: light #00000055, dark #00000066, neon #0c102280.
- Glass: light #ffffffaa, dark #0f111888, neon #0f1320aa.
- Focus ring: light #2563eb, dark #38bdf8, neon #7e3ff2 with outer #18d1ff.
- Chart palette sample (8 renk): accent, info, success, warning, danger, purple, teal, pink; tema bazli tonlar.

## 68. Build, Deploy ve Onay
- Pre-push: lint, test, typecheck, a11y check, format.
- Pre-deploy: Lighthouse 3 tema, Playwright e2e, visual regression baseline karsilastirma.
- Deploy: blue-green/canary; config health check; metrics izleme.
- Post-deploy: smoke test (auth, builder, explore, marketplace, batch, settings).
- Rollback kural: hata oran threshold; Sentry alert; feature flag kapatma.
- Dokumantasyon: `grafik.md`, `SYSTEM_FULL_UPDATE_NOTE.md`, `updatev1.md` senk.
- Changelog: tema degisimi, token update, yeni component varyantlari.
- Support hazirligi: bilinen sorun listesi; veri temizligi scriptleri.
- Asset purge: eski screenshot ve cache temizligi.
- Monitoring dashboard: tema kullanim orani; hata sayisi; image load metrigˆi.

## 69. Degerlendirme ve Iterasyon
- Haftalik UI incelemesi: temalar arasi tutarlilik; yeni sayfa eklenirse token uyumu.
- Kullanici geri bildirimi: Explore/Marketplace kart okunabilirligi; form hatalari.
- Metin/ceviri bakimi: yeni anahtarlar; eksik ceviriler; kisa metinler.
- Performans takibi: LCP trendleri; neon FPS; skeleton hiz.
- A11y regresyon: kontrast; klavye; screen reader.
- Tema evrimi: yeni renk paleti istekleri; glow azaltma; gradient duzenleme.
- Komponent borcu: duplikasyon temizligi; prop sadelemesi.
- Dokuman guncelleme: her iterasyonda grafik.md eklemeleri.
- QA otomasyonu: screenshot pipeline; a11y gating.
- KPI: bounce rate, CTA click, prompt success; tasarim etkisi olc.

## 70. Son Kontrol ve Onay Akisi
- Tasarim token dosyasi eksiksiz mi? (Renk, spacing, radius, shadow, blur, type, opacity)
- Componentler sadece token mi kullaniyor? (Inline hex, random px yok)
- 3 tema screenshot ve Lighthouse raporu eklendi mi?
- Explore gorsel eslesmesi test edildi mi? (imageUrl, placeholder, retry)
- Sayfa bazli QA tamam mi? (loading/empty/error/offline, responsive)
- A11y testleri gecti mi? (kontrast, focus, aria, keyboard)
- Performans hedefleri tutuldu mu? (LCP, CLS, TBT, FPS)
- CI pipeline calisiyor mu? (lint/test/a11y/visual)
- Dokuman guncel mi? (grafik.md, updatev1.md, SYSTEM_FULL_UPDATE_NOTE.md)
- Onay: PM + Tasarim + QA + Eng approvals; release notu hazir.
