Gerçekçi Sahne Oluşturma için Kaynaklar ve Entegrasyon Rehberi
1. Gökyüzü HDRI Veri Setleri

Gerçekçi aydınlatma ve arkaplan için farklı saatlerde ve hava durumlarında çekilmiş HDRI (High Dynamic Range Image) gökyüzü panoramaları sağlayan kaynaklar şunlardır:

Kaynak	Özellikler (HDRI İçeriği)	Lisans / Erişim	Entegrasyon İmkanları
Poly Haven (HDRI)	Yüzlerce yüksek çözünürlüklü (8K–16K) gökyüzü HDRI ortamı; farklı saatler (gün doğumu, öğlen, akşam) ve hava koşulları mevcuttur
cgchannel.com
cgchannel.com
. Daha önce HDRI Haven olarak biliniyordu.	CC0 (Public Domain) – Tüm HDRI’lar telifsiz ve her amaçla kullanılabilir
polyhaven.com
.	Public API sunar (JSON ile varlık listeleri ve indirme URL’leri). Kâr dışı projelerde ücretsiz; ticari kullanım için özel izin gerekiyor
polyhaven.com
. API, HDRI listesini, etiketlerini ve dosya adreslerini sağlar
polyhaven.com
.
AmbientCG (HDRI)	~130 adet HDRI çevre haritası (gökyüzü ve iç/dış mekân) içeren ücretsiz koleksiyon
docs.ambientcg.com
. Farklı saat dilimleri (gündüz, akşam, gece) ve atmosfer koşullarını kapsayan 2K–8K HDRI’lar.	CC0 1.0 (Kamusal Alan) – Tüm varlıklar tamamen serbest kullanımda
docs.ambientcg.com
.	Resmî API (v2) ile JSON formatında HDRI listesi ve indirme linkleri sunar; 2024 sonu için v3 API güncellemesi planlanmıştır
docs.ambientcg.com
. Ayrıca tüm içerik HuggingFace veri seti olarak da mevcut (JSON metadatalı)
huggingface.co
huggingface.co
.
HDRI Skies (Free HDRIs)	Farklı zaman ve bulutluluk filtreleriyle ~500 adet gökyüzü HDRI sunar (2K çözünürlük ücretsiz)
cgchannel.com
. Gün doğumu, öğle, akşamüstü gibi kategorilere ayrılmıştır. Yüksek çözünürlük (8K–20K) sürümleri ücretli sunulur.	Ücretsiz (2K) – 2K HDRI’lar ticari projelerde dahi ücretsiz kullanılabilir; tam çözünürlüklü dosyalar için ücretli üyelik mevcut
hdri-skies.com
.	Her HDRI doğrudan site üzerinden indirilebilir (ZIP/EXR). Otomatik indirme için doğrudan linkler sağlanmış olup API bulunmamaktadır.
MattePaint (Free Sky HDRI)	Profesyonel timelapse HDRI sekanslarından türetilmiş 3,800+ adet gökyüzü HDRI (7 farklı seri, her biri 150–200 HDRI) – düşük çözünürlüklü 2K .EXR formatında ücretsiz sunulmaktadır
cgchannel.com
cgchannel.com
. Geniş dinamik aralıklı (41 EV) ve farklı hava şartlarında çekimler içerir.	Free (Commercial-use) – 2K HDRI’lar ticari kullanıma izin verecek şekilde ücretsiz yayınlanmıştır
cgchannel.com
. Tam çözünürlük (50K) sürümler abonelik gerektirir.	HDRI paketleri toplu halde Google Drive üzerinden paylaşılır
cgchannel.com
. Ayrıca MattePaint sitesi üzerinden kayıt olup ihtiyaç duyulan sekanslar tek tek indirilebilir. API erişimi yoktur (veriler toplu indirme şeklinde sağlanır).
2. Kamera Açıları ve Sinematografi Kompozisyon Veri Katalogları

Farklı çekim açıları, kadrajlama ve sahne kompozisyonlarını örnekleyen veri kaynakları ve arşivler:

Kaynak / Veri Seti	İçerik ve Kapsam	Lisans / Erişim	Entegrasyon ve Kullanım
ShotDeck (Film Görsel Arşivi)	Sinema tarihinden 130.000+ yüksek çözünürlüklü film karesi içeren, etiketlenmiş görsel veri tabanı
cined.com
. Her kare; çekim ölçeği, kamera açısı, lens, ışık rengi/şiddeti, kompozisyon türü, duygu gibi 50’den fazla anahtar kelimeyle detaylı tag’lenmiştir
cined.com
cined.com
. Film türü, sahne tipi, ışıklandırma koşulu vb. kategorilere göre arama yapılabilir.	Telifli İçerik (Ücretsiz Erişim) – Film kareleri telif haklarına tabidir, ancak referans amaçlı kullanım için ShotDeck üzerinden ücretsiz sunulmaktadır. Kişisel/ekip kullanımı için üyelik gereklidir (beta sürecinde üyelik ücretsiz)
cined.com
.	Web arayüzü üzerinden gelişmiş arama ve filtreleme yapılabilir. Henüz herkese açık bir API bulunmamaktadır; ancak üyelik ile istenen görseller indirilip projelerde referans olarak kullanılabilir. (Not: Ticari ürünlerde görsellerin doğrudan kullanımı telif nedeniyle kısıtlıdır, daha çok referans/stil rehberi olarak entegre edilir.)
CineScale2 (Kamera Açısı Dataset)	Akademik bir veri seti: Yaklaşık 24.748 film karesi üzerinde kamera açısı ve kamera seviyesi etiketleri içerir
data.mendeley.com
. 5 kategoride kamera açısı (Overhead, High, Neutral, Low, Dutch) için 9.129 kare; 6 kategoride kamera seviyesi (Aerial, Eye-level, Shoulder, Hip, Knee, Ground) için 15.619 kare uzmanlarca sınıflandırılmıştır.	CC BY 4.0 – Creative Commons Atıf lisansı ile paylaşılmıştır (ticari kullanıma uygun, atıf gerektirir)
data.mendeley.com
. Mendeley Data üzerinden herkese açık indirme mevcuttur (DOI: 10.17632/h4n3gn93gz).	Veri seti kare görüntüler ve JSON/CSV formatlı anotasyon dosyaları şeklinde indirilebilir. Araştırma ve eğitim amaçlı entegrasyon için uygundur – örneğin, makine öğrenimi ile kamera açısı tespiti modellerini eğitmede kullanılabilir.
ShotBench / ShotQA (Cinematography Benchmark)	2025 yılında yayımlanmış, sinematografi dilini anlamaya yönelik kapsamlı bir benchmark veri seti
arxiv.org
. 8 temel sinematografi boyutunda (plan ölçeği, kadrajlama, kamera açısı, lens odak uzaklığı, ışık tipi, ışık durumu, kompozisyon türü, kamera hareketi) sorular ve çoktan seçmeli cevaplar içerir
arxiv.org
. ShotBench bölümü ~3.500 kare için uzmanların hazırladığı test sorularından oluşurken, ShotQA bölümü ~70.000 çift soru-cevap içeren daha geniş bir eğitim veri setidir
arxiv.org
.	Apache 2.0 – Açık kaynak lisanslı (özgürce kullanılabilir, atıf gerekebilir)
huggingface.co
. Görüntüler ve açıklayıcı veriler proje sayfasında (HuggingFace Datasets ve GitHub) paylaşılıyor.	HuggingFace üzerinden doğrudan veri seti olarak çekilebilir (CSV/parquet formatında)
huggingface.co
huggingface.co
. Bu veri, yapay zeka modellerine sinematografik anlamayı öğretmek veya otomatik kamera çalışması planlama algoritmaları geliştirmek için entegre edilebilir. (Not: Bu set bir QA – soru/cevap – formatındadır; gerçek sahne planları yerine sinematografi bilgisini sınamak üzere tasarlanmıştır.)
Film Stills & Metadata (MovieNet)	MovieNet projesi kapsamında sunulan 1.100 filmden oluşan multi-modal bir veri tabanı. Filmlerin sahne ve çekim segmentasyonları, sahne türleri, coğrafi mekanlar, kamera hareketleri vb. meta-verileri içerir
vchitect.github.io
. Özellikle MovieNet Shots alt kümesi, filmlerdeki planların zaman kodları ve temel özellikleri (örn. plan büyüklükleri) üzerine veriler barındırır
vchitect.github.io
.	Akademik Kullanım – MovieNet içeriği araştırma amaçlı ücretsiz sunulur (lisansı proje sayfasında belirtilmiştir). Görseller ve veriler için kayıtlı erişim gerekebilir.	MovieNet ekibi, Python araçları (movienet-tools) sağlamıştır. Bu araçlarla film veri setini indirip JSON formatlı anotasyonları kullanabilirsiniz
github.com
. Plan tespiti, otomatik video düzenleme veya sahne arama motoru gibi uygulamalara entegre edilebilir.
3. PBR Materyal Kütüphaneleri (Taş, Metal, Su, Kumaş vb.)

Fiziksel tabanlı render (PBR) için gerekli yüksek kaliteli yüzey dokuları ve malzeme kütüphaneleri:

Kaynak	İçerik ve Kapsam	Lisans	API / Entegrasyon İmkânları
AmbientCG (PBR Textures)	2,000+ adet PBR malzeme seti (doku haritalarıyla birlikte) ve ek HDRI, 3B model varlıkları içerir
ambientcg.com
. Taş, metal, ahşap, kumaş, beton, su yüzeyi gibi kategorilerde dikişsiz dokular bulunur. Her bir malzeme; renk (albedo), normal, roughness, displacement vs. haritalarını farklı çözünürlüklerde (1K–8K) sunar.	CC0 1.0 – Tüm materyaller kamu malı olarak yayınlanmıştır
docs.ambientcg.com
. İstenilen projede atıfsız kullanılabilir, değiştirilip dağıtılabilir.	Doğrudan İndirme & API: AmbientCG, REST API (v1/v2) ile tüm içerik listesini JSON formatında almayı destekler (kategori, indirme linkleri vb.) ve yeni sürüm API v3 planlanmaktadır
docs.ambientcg.com
. Ayrıca HuggingFace’de 14.202 öğelik bütün arşiv tek seferde indirilebilir durumdadır (her varlık için JSON metadata dosyaları ile)
huggingface.co
huggingface.co
.
Poly Haven (Textures)	1.000+ adet yüksek kaliteli PBR doku kütüphanesi (eski Texture Haven). Zemin, duvar, taş, ahşap, deri, kumaş, metal, sıvı yüzeyi vb. kategorilerde 8K çözünürlüğe kadar malzemeler sunar. Her malzeme tüm harita setleriyle gelir (Albedo, Normal, Roughness, AO, Displacement).	CC0 (Public Domain) – Tüm dokular ve materyaller telifsiz, serbestçe kullanılabilir
polyhaven.com
.	Poly Haven API aynı zamanda doku varlıkları için de geçerlidir. API üzerinden malzemelerin listesini, meta verilerini (boyut, yapım yöntemi, etiketler) ve indirme URL’lerini almak mümkündür
polyhaven.com
. Blender gibi araçlar için resmi eklentiler de mevcut (örn. doğrudan kütüphaneden malzeme indirmek için).
ShareTextures	Farklı yüzey tiplerinde yüzlerce PBR dokusu (4K çözünürlüğe kadar) – ahşap, duvar, zemin, taş, metal, kumaş, beton vb. Tüm dokular dikişsiz ve PBR uyumludur; ayrıca bazı 3D model içerikleri de bulunur.	Custom CC0 – Siteye özel bir CC0 tabanlı lisans ile sunulur: içerikler telif kısıtlaması olmadan kişisel ve ticari projelerde kullanılabilir (atıf gerekmez)
sharetextures.com
. Sadece yeniden dağıtım / toplu indirme gibi konularda sınırlamalar vardır
sharetextures.com
.	Web Platformu: Kayıt veya ödeme gerektirmeden web sitesinden seçilen dokular tekil olarak indirilebilir
sharetextures.com
. Toplu entegrasyon için doğrudan bir API yoktur, ancak Blender gibi yazılımlar için gayriresmî entegre çözümler ve indirme komut dosyaları mevcut. (Not: Otomatik indirme trafiğini kısıtladıkları için, yüksek hacimli kullanımda önceden iletişime geçilmesi önerilir
sharetextures.com
.)
CGBookcase	Mimari ve doğal yüzeylere yönelik ücretsiz PBR dokuları (ahşap döşeme, taş duvar, mermer, kumaş, vs.), tüm harita setleriyle birlikte. Topluluk katkılı içerikler de içerir.	CC0 veya Benzeri – Site, tüm içeriklerini “100% free, no restrictions” olarak tanımlar. Çoğu içerik fiilen kamu malı (CC0) olarak kullanılabilir.	Doğrudan web sitesinden kategori filtreleyerek indirme şeklinde kullanım. API bulunmuyor ancak içerikler herhangi bir kısıtlama olmadan pipeline’ınıza dahil edilebilir. Geniş koleksiyonları otomasyonla indirmek için sayfanın HTML’inden URL toplayarak script yazmak mümkündür.
4. Sinematografi Sahneleme ve Işıklandırma Kuralları (Rehberler)

Gerçekçi ve estetik sahne kompozisyonu için sinema dünyasında yaygın olarak uygulanan temel kural ve tekniklerden bazıları şunlardır:

Üç Nokta Aydınlatma Tekniği: Sinema ve fotoğrafçılıkta en temel ışık düzeni. Bir sahneyi üç farklı açıdan ışıkla aydınlatmayı içerir: Ana ışık (konuya 45° açıyla ve hafif yukarıdan gelen temel ışık), Dolgu ışığı (ana ışığın karşı tarafından, gölgeleri yumuşatmak için) ve Arka ışık (konunun arkasından, saç ve kenar hatlarını vurgulayarak arka plandan ayırmak için) kullanılır
rayzeek.com
rayzeek.com
. Bu düzen, konuya derinlik ve boyut kazandırarak daha gerçekçi ve dramatik bir görüntü elde etmeyi sağlar. Üç nokta aydınlatma, düşük bütçeli videolardan büyük film prodüksiyonlarına kadar yaygın şekilde uygulanır.

180 Derece Kuralı (Aksiyon Ekseni Kuralı): İki karakter veya nesnenin etkileştiği sahnelerde, kameranın hayali bir eksenin tek tarafında kalmasını öneren temel kuraldır. İki oyuncu arasına çizilen görünmez çizginin (aksiyon ekseni) aynı tarafında kamera tutulursa, kurgu boyunca taraflar kadrajda tutarlı yönlerde görünür
erturgutsanatmerkezi.com
. Bu kural, karşılıklı diyalog veya takip sahnelerinde mekânsal devamlılığı koruyarak izleyicinin yön duygusunu kaybetmemesini sağlar. Aks atlaması denilen kural ihlali, izleyicide kafa karışıklığı yaratır. Sinemacılar bu kurala genellikle sadık kalarak sahneleri bloklar; gerektiğinde ekseni değiştirmek için ara planlar veya kamera hareketleri kullanılır.

Üçte Bir Kuralı (Rule of Thirds): Kadrajı yatay ve dikey olarak üçer bölüme ayıran ızgara kılavuzuna dayanır. Önemli özne veya odak noktalarının, bu ızgaranın çizgileri ve kesişim noktaları üzerine yerleştirilmesi önerilir. Bu kompozisyon tekniği çerçeveyi dengeleyerek göze daha doğal ve hoş gelen görüntüler oluşturur
snapmuse.com
. İzleyicinin bakışları genellikle önce merkeze, sonra kenarlara kaydığından üçte bir kuralı, bu doğal bakış akışını destekler
snapmuse.com
. Sinematografide çok sık kullanılır; ufuk çizgisinin üst veya alt üçte birde konumlanması, bir karakterin kadrajda güçlü noktaya yerleştirilmesi gibi uygulamalar sahneyi ilgi çekici kılar. (Not: Üçler kuralı katı bir zorunluluk değildir; kimi sahnelerde simetri veya merkezi kompozisyon tercih edilerek bilinçli şekilde de bozulabilir.)

Diğer Önemli İlkeler: Kamera yüksekliği (göz hizası, kuşbakışı, omuz hizası vb. – karakter algısını etkiler), 30° kuralı (ardışık planlarda kamera açısının en az 30° değiştirilmesi – jump cut’ı önler), Alan derinliği ve odaklama teknikleri (izleyicinin dikkatini yönlendirmek için), Üç-akt yapısı sahne planlaması (giriş-gelişme-sonuç düzeni içinde görsel doruk noktaları oluşturma) gibi pek çok kural ve rehber de sahne gerçekçiliği ve anlatımına hizmet eder. Bu konularda StudioBinder gibi sitelerin ücretsiz rehberlerinde usta yönetmenlerin bloklama, kadrajlama ve ışık teknikleri adım adım açıklanmıştır
studiobinder.com
studiobinder.com
. Ayrıca American Cinematographer Manual ve İletişim Ansiklopedisi gibi kaynaklar, sinematografi prensiplerini derli toplu incelemek isteyenler için değerlidir.

5. Midjourney / Leonardo AI Prompt Veri Tabanları

Gerçekçi sahne oluşturmak için AI görsel üretim araçlarına yönelik örnek prompt (komut metni) koleksiyonları ve en iyi uygulama örnekleri sunan platformlar:

PromptHero – Topluluk odaklı AI prompt arama motoru. Midjourney, Stable Diffusion, Leonardo gibi modeller için milyonlarca kullanıcı tarafından paylaşılmış başarılı prompt ve çıktı örneklerini indeksler. Sitede model ve kategori filtresiyle arama yaparak istenen tarzda (ör. sinematik ışık, belirli kamera açısı) yüzlerce hazır prompta ulaşmak mümkündür. Örneğin, yalnızca Midjourney’e ait popüler ve yüksek oy almış istemleri listeleyen bölümü vardır
prompthero.com
. PromptHero, üyelik olmadan tarama imkanı sunar; ayrıca geliştiriciler için API de sağlamaktadır. API ile rasgele prompt+görsel çekme, verilen bir cümlenin benzer başarılı promptlarını önerme veya otomatik tamamlama yapma gibi uç noktalar mevcuttur
prompthero.com
. İlk 2000 API isteği ücretsiz olup üzeri ücretlidir (yüksek hacim kullanımlar için ölçeklendirilmiş fiyatlandırma)
prompthero.com
. Lisans: Kullanıcı tarafından paylaşılan prompt metinleri genellikle telif gerektirmeyen ifadelerdir; PromptHero platformu aracılığıyla bunları uygulamanızda kaynak belirterek kullanabilirsiniz.

PromptLibrary.org – Ücretsiz prompt kütüphanesi. 25.000’den fazla Midjourney promptunu kategorize halde sunan açık bir arşivdir
promptlibrary.org
. İstemler temalara göre (portre, manzara, bilimkurgu, vs.) ayrılmıştır ve yanında üretilen örnek görsellerle birlikte gösterilir. Midjourney dışında DALL-E, Stable Diffusion, ChatGPT gibi araçlar için de kullanıcıların paylaştığı ilginç promptlar bulunur. Bu site herhangi bir üyelik olmadan gezinmeye izin verir. Entegrasyon için şu an özel bir API yoktur ancak geliştirici topluluk tarafından oluşturulan veri setleri mevcuttur (örneğin promptları JSON formatında derleyen GitHub projeleri). Lisans: Sitedeki içerikler kullanıcı katkılı olduğu için açık kullanım odaklıdır; prompt ifadelerini alıntılarken orijinal paylaşan isme atıf yapmak bir nezaket olarak önerilir.

Leonardo AI Community & Guides – Leonardo.ai platformunun kendi topluluk galerisi ve eğitim içerikleri, bu modelle etkili sahneler yaratmak isteyenlere yöneliktir. Leonardo’nun Topluluk Feed’i, kullanıcıların izin verdiği sürece oluşturdukları görüntüleri ve bunların promptlarını sergiler. Burada yüksek kaliteli sahne örnekleri ve bunların nasıl yazıldığı görülebilir. Ayrıca Leonardo AI resmi blogunda “Nasıl daha iyi prompt yazılır?” gibi kapsamlı rehberler yayınlanmıştır
leonardo.ai
. Bu rehberler, örnek promptlar üzerinden ideal anahtar kelime kullanımını, stilleri ve parametreleri açıklar. Örneğin, film logosu tasarımı, karakter konsepti veya sinematik ışıklandırma konusunda en iyi uygulama prompt örnekleri ve ipuçları mevcuttur
metricsmule.com
starryai.com
. Not: Leonardo topluluk galerisine ve rehberlere erişim için platforma üye olmak gerekebilir. Prompt verileri doğrudan API ile dışa sunulmamıştır, ancak kullanıcılar kendi profil sayfalarından beğendikleri promptları kopyalayıp projelerinde kullanabilirler.

Diğer Prompt Kaynakları: PromptHero ve PromptLibrary dışında Lexica (Stable Diffusion odaklı bir arama motoru) ile Krea gibi platformlar da mevcuttur. OpenArt galerisi, Midjourney tarzında üretilmiş görsellerin promptlarını paylaşır. Ayrıca Reddit üzerindeki r/midjourney ve r/LeonardoAI gibi topluluklarda haftalık en iyi prompt örnekleri ve ipuçları tartışılmaktadır. Bu kaynaklar, gerçekçi sahne kurulumları için ilham verici prompt kalıpları elde etmek açısından değerlidir.

6. Entegrasyona Uygun Açık Kaynak / Ücretli API’ler

Gerçekçi sahne kurma uygulamanıza harici veri ve servisleri entegre etmek için kullanabileceğiniz önemli API’ler ve servisler:

Poly Haven API – Poly Haven’in CC0 lisanslı HDRI, doku ve 3D model kütüphanesine programatik erişim sunar. Kamu API’si üzerinden tüm varlıkların listesi, kategori ve etiket bilgileri, dosya boyutları ve indirme URL’leri JSON formatında alınabilir
polyhaven.com
. Bu API, örneğin uygulamanız içinden bir gökyüzü HDRI ya da zemin dokusu seçip indirmeye olanak tanır. API kullanımı gayet rahattır ancak bazı koşulları vardır: Kişisel/akademik projelerde ücretsizdir; ticari kullanım için Poly Haven ile iletişime geçip sponsor olmak gerekebilir
polyhaven.com
. Ayrıca API çağrılarında uygulamanızın adını User-Agent olarak iletmeniz istenir. Özetle Poly Haven API, uygulamanız içinde devasa bir çevresel varlık kütüphanesini otomatik olarak kullandırmak için idealdir (örn. sahne arka planına hava durumuna göre HDRI çekmek veya obje yüzeyine rastgele PBR doku atamak).

ambientCG API – AmbientCG sitesindeki tüm CC0 materyalleri almaya yarayan REST API mevcuttur. 2025 itibarıyla v2 API aktif olup /full_json gibi uç noktalar aracılığıyla tüm malzeme listesini veya belirli kategorileri JSON formatında çekebilirsiniz
docs.ambientcg.com
. Bu API, belirli bir malzemenin indirme linklerini (farklı çözünürlük opsiyonlarıyla) ve teknik verilerini döndürür. Yakın gelecekte v3 API güncellemesi planlanmıştır (beta sürümü test edilebilir durumdadır)
docs.ambientcg.com
. API kullanmak istemeyenler için alternatif olarak ambientCG’nin tüm içerikleri toplu halde HuggingFace gibi platformlarda da sunulur. Not: API kullanımında, indirme linkleri yönlendirmeli sisteme geçtiği için script’lerin HTTP redirect’leri takip edebilmesi gerekir
docs.ambientcg.com
. AmbientCG, açık lisans sayesinde uygulamanıza materyal kütüphanesini gömmekte hiçbir yasal engel çıkarmaz; ister API ile dinamik indirme yapabilir, ister tüm seti önceden indirip birlikte dağıtabilirsiniz.

PromptHero API – PromptHero’nun geliştirdiği AI Prompt Veritabanı API’si, milyonlarca görüntüye ait prompt bilgisini uygulamalara entegre etmek üzere tasarlanmıştır. Bu API ile örneğin belirli bir metin girdisine uygun muhtemel görsel sonuç önizlemeleri çekilebilir veya girilen kelimelere göre otomatik prompt tamamlama önerileri alınabilir
prompthero.com
. PromptHero API, farklı üretim modellerine ait popüler promptları da sorgulamaya olanak tanır (Midjourney, Stable Diffusion vb. ayrımı yaparak). API anahtarı alarak kullanıma başlanır; ilk 2000 isteğe kadar ücretsiz, sonrası kullanım miktarına göre ücretlidir
prompthero.com
. Bu API, uygulamanız içinde kullanıcıların hızlıca kaliteli promptlar oluşturmasına yardımcı olacak özellikler (autocomplete, benzer prompt önerisi, rastgele ilham verici prompt çekme vb.) implement etmek için ideal bir çözümdür.

ShotDeck (Beta) – ShotDeck’in sağladığı görsel arşiv, şu anda resmi bir public API sağlamıyor, ancak entegrasyon açısından tarayıcı gömme veya kendi arama arayüzünüzde ShotDeck link’leri kullanma şeklinde değerlendirilebilir. Örneğin, uygulamanızdan sahne parametrelerine göre ShotDeck’te arama yapması için URL oluşturup kullanıcıyı yönlendirebilirsiniz (ShotDeck arama URL’leri etiket destekler). ShotDeck ekibi, profesyonel kullanımı desteklemek adına “deck” paylaşım fonksiyonları sunuyor; bu sayede belirli bir film projesi için seçtiğiniz referans görsellerini takımınızla paylaşabilirsiniz
shotdeck.com
. İleride ShotDeck için bir API ya da geliştirme iş birliği imkanı çıkabilir; güncel durumda entegrasyon, web tabanlı kullanım ile sınırlıdır. Yine de, gerçekçi sahne oluşturma sürecinde referans görsel bulma aşamasını iyileştirmek için ShotDeck’in devasa veritabanından faydalanmak mümkündür (örneğin, kullanıcı metinle “akşamüstü gün batımı ışığında şehir manzarası” yazdığında, arka planda ShotDeck araması yapıp sonuçları link olarak göstermek gibi yaratıcı çözümler uygulanabilir).

Diğer API’ler ve Servisler: Poly Haven ve ambientCG dışında Sketchfab API (3D model entegrasyonu), Unsplash API (fotoğraf entegrasyonu) gibi servisler de sahne oluşturma uygulamalarında kullanılabilir. Örneğin AmbientCG AssetFetch protokolü sayesinde Blender eklentileri, ambientCG malzemelerini doğrudan içe aktarabiliyor
docs.ambientcg.com
docs.ambientcg.com
. Benzer şekilde Shotgrid, Unreal Engine Marketplace API veya Unity Asset Store tools gerçek dünya varlıklarını çekmek için değerlendirilebilir. PromptHero, OpenAI veya Stability AI gibi AI servislerinin API’leri de (görüntü üretimi için) sahne prototipinizi gerçekçi görsellere dönüştürmekte kullanılabilir. Seçtiğiniz her API için dokümantasyonunda belirtilen kullanım sınırları ve lisans koşullarına dikkat ederek, uygulamanızda en zengin deneyimi sunmak üzere bu kaynakları bir arada harmanlayabilirsiniz.

Kaynaklar:

Poly Haven – “Our assets are all licensed as CC0… which is effectively Public Domain.” (Lisans Bilgisi)
polyhaven.com
; “public API… used to access and download our assets” (API şartları)
polyhaven.com
polyhaven.com
.

AmbientCG – “All ambientCG assets are provided under the Creative Commons CC0 1.0 Universal License.”
docs.ambientcg.com
; “Since 2021, more than 130 HDRIs have been added… grouping updated to include time of day.”
docs.ambientcg.com
. Ayrıca bkz. ambientCG Docs (API güncelleme duyurusu)
docs.ambientcg.com
.

HDRI Skies – “Free 360° HDR sky maps in 2K resolution for commercial use and paid full-res up to 20K.”
hdri-skies.com
; CGChannel haberi (MattePaint 1200 HDRI)
cgchannel.com
.

ShotDeck Tanıtım (CineD) – “fully searchable as each image is tagged with over 50 keywords… genre, lighting, frame size, type of scene, etc.”
cined.com
; “over 130,000 images from over 1,400 films”
cined.com
. ShotDeck Ana Sayfa
shotdeck.com
shotdeck.com
.

CineScale2 Dataset – “camera angle in five categories… camera level into six different classes… performed by expert film scholars”
data.mendeley.com
, “CC BY 4.0” lisans
data.mendeley.com
.

ShotBench Makale (2025) – “spanning eight key cinematography dimensions: shot size, framing, camera angle, lens size, lighting type, lighting condition, composition, camera movement.”
arxiv.org
; Proje Sayfası (ShotBench HuggingFace) – “License: apache-2.0”
huggingface.co
.

Three-Point Lighting (Türkçe açıklama) – “Üç noktalı aydınlatma… üç farklı ışık kaynağının stratejik olarak yerleştirilmesini içerir.”
rayzeek.com
; “…anahtar ışık, dolgu ışığı ve arka ışık. Ana ışık… birincil ışık kaynağı olarak hizmet eder.”
rayzeek.com
.

180° Kuralı (Türkçe açıklama) – “Aksiyon Ekseni (180 Derece Kuralı): İki nesne arasına çekilen hayali bir çizgidir…”
erturgutsanatmerkezi.com
; “aksiyon ekseni kuralı uygulanmazsa bu duruma ‘Aks Atlaması’ denilir.”
erturgutsanatmerkezi.com
.

Üçte Bir Kuralı – “Üçte bir kuralı, film yapımcılarının… çok basit bir kompozisyon tekniğidir… tüm izleyicilere başarıyla hitap eden kareler yaratır.”
snapmuse.com
; “daha dengeli kareler ve kompozisyonlar oluşturmayı sağlar… doğal bakma ve görme biçimimizi tamamlar.”
snapmuse.com
.

StudioBinder Rehberleri – “when a director layers camera placement, camera movement, and performance blocking, they can build an infinite number of cinematic combinations… transports [the viewer] to an emotional destination.”
studiobinder.com
; “staging a scene is the placement and movement of objects in the frame, as well as the camera in relation to your performance blocking… equally important to blocking.”
studiobinder.com
.

PromptHero Platform – “Showing only good prompts for Midjourney, ranked by users’ upvotes”
prompthero.com
; PromptHero API Docs – “endpoints: /v1/random, /v1/thumbnails, /v1/autocomplete, /v1/related”
prompthero.com
; “We aggregate data from more than 10 million images with their prompts”
prompthero.com
; “First 2k requests are free… Following 10k req $0.005/req”
prompthero.com
.

PromptLibrary – “Over 25,000 Free Midjourney Prompts for Your Inspiration…”
promptlibrary.org
.

Leonardo AI Guide – “A complete guide to writing AI image prompts… Build stronger prompts, avoid common mistakes…”
leonardo.ai
; MetricsMule (Leonardo örnekleri)
metricsmule.com
.

Poly Haven API Terms – “The API is free to use for non-commercial projects… Commercial usage requires custom license (sponsorship).”
polyhaven.com
; “API includes: list of all assets, info & metadata (tags, categories, authors, dimensions…), download URLs…”
polyhaven.com
.

ambientCG Docs – “existing APIs (v1/v2) will continue… update leads to a new API (v3)… changes to underlying data model…”
docs.ambientcg.com
; “130 HDRIs added… updated categorization to include time of day.”
docs.ambientcg.com
.

AssetFetch (ambientCG) – “initialization endpoint: https://ambientcg.com/api/af/init – serves materials via AssetFetch protocol v0.3… first client implementation for Blender is being developed.”