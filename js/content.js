/*
 * Pıtı'nın Işık Ormanı — içerik ve metin kataloğu.
 * Oyunda seslendirilen HER cümle buradan gelir; cihazın kendi Türkçe sesi okur.
 * allLines() bütün cümlelerin listesini verir (ileride kontrol ya da çeviri için).
 */
(function (root) {
  'use strict';

  const norm = (s) => String(s).replace(/\s+/g, ' ').trim();
  // FNV-1a: metin -> ses dosyası adı (tarayıcı ve node aynı sonucu verir)
  function hash(str) {
    str = norm(str);
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8);
  }

  const SAYI = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on', 'on bir', 'on iki'];

  const CHARS = {
    tavsan:     { name: 'Pamuk',  full: 'Tavşan Pamuk' },
    kurbaga:    { name: 'Vırak',  full: 'Kurbağa Vırak' },
    ordek:      { name: 'Paytak', full: 'Ördek Paytak' },
    kirpi:      { name: 'Diken',  full: 'Kirpi Diken' },
    kedi:       { name: 'Mırmır', full: 'Kedi Mırmır' },
    fil:        { name: 'Pırpır', full: 'Fil Pırpır' },
    ayi:        { name: 'Boncuk', full: 'Ayı Boncuk' },
    baykus:     { name: 'Hu-hu',  full: 'Baykuş Hu-hu' },
    sincap:     { name: 'Fındık', full: 'Sincap Fındık' },
    kaplumbaga: { name: 'Tosbi',  full: 'Kaplumbağa Tosbi' },
    fare:       { name: 'Cik',    full: 'Fare Cik' },
    kuzu:       { name: 'Bulut',  full: 'Kuzu Bulut' },
  };

  const EMO = {
    mutlu: 'Mutlu', uzgun: 'Üzgün', kizgin: 'Kızgın', korkmus: 'Korkmuş', sasirmis: 'Şaşırmış',
    heyecanli: 'Heyecanlı', utanmis: 'Utanmış', gururlu: 'Gururlu', kiskanc: 'Kıskanç',
  };
  // Birbirine çok benzeyen duygular aynı soruda yan yana çıkmasın
  const EMO_GROUPS = [['mutlu', 'heyecanli', 'gururlu'], ['korkmus', 'sasirmis'], ['uzgun', 'utanmis'],
    ['kiskanc', 'uzgun'], ['kiskanc', 'kizgin']];
  const BASIC = ['mutlu', 'uzgun', 'kizgin', 'korkmus'];
  const MID = BASIC.concat(['sasirmis', 'heyecanli']);
  const ALL = Object.keys(EMO);

  /* ---------------- Duygu Ağacı hikâyeleri ---------------- */
  const h = (i, t, ok, r) => ({ i, t, ok, r });
  const SCEN = [
    { who: 'tavsan', emo: 'uzgun',
      story: 'Tavşan Pamuk kumdan kocaman bir kale yaptı. Ama bir dalga geldi ve kaleyi yıktı.',
      hint: "Pamuk'un yüzüne bak: gözünden bir damla yaş geliyor. Kalesi yıkılınca nasıl hissetmiş olabilir?",
      yes: 'Evet, Pamuk üzgün. Emek verdiği şey yıkılınca üzülmek çok normal.',
      q: "Peki Pamuk'a ne iyi gelir? Ona nasıl yardım edebiliriz?",
      helps: [h('🤗', 'Sarılalım', 1, 'Sarıldın! Pamuk yalnız olmadığını hissetti.'),
              h('🏰', 'Yeniden yapalım', 1, 'Birlikte yeni bir kale yaptınız, üstelik daha da büyük!'),
              h('😂', 'Gülelim', 0, 'Ona gülersek Pamuk daha çok üzülebilir. Başka ne yapabiliriz?')] },
    { who: 'kirpi', emo: 'mutlu',
      story: "Bugün Kirpi Diken'in doğum günü! Arkadaşları ona sürpriz bir parti hazırladı.",
      hint: "Diken'in yüzüne bak: kocaman gülümsüyor. Sence nasıl hissediyor?",
      yes: 'Evet, Diken çok mutlu! Sevildiğini bilmek insanı mutlu eder.',
      q: "Peki Diken'in mutluluğunu nasıl paylaşabiliriz?",
      helps: [h('🎂', 'İyi ki doğdun diyelim', 1, 'İyi ki doğdun Diken! Diken kulaklarına kadar gülümsedi.'),
              h('🎁', 'Resim hediye edelim', 1, 'Diken resmini çok sevdi, odasına asacak.'),
              h('🙈', 'Görmezden gelelim', 0, 'Görmezden gelirsek Diken kendini yalnız hisseder. Başka ne yapabiliriz?')] },
    { who: 'kurbaga', emo: 'korkmus',
      story: 'Kurbağa Vırak gece birden kocaman bir gök gürültüsü duydu. Gürüm gürüm!',
      hint: "Vırak'ın gözleri kocaman açıldı, titriyor. Sence nasıl hissediyor?",
      yes: 'Evet, Vırak korkmuş. Yüksek sesler bazen hepimizi korkutur.',
      q: "Peki Vırak'a nasıl yardım edebiliriz?",
      helps: [h('🤝', 'Elini tutalım', 1, 'Elini tuttun. Vırak artık kendini güvende hissediyor.'),
              h('🔦', 'Işık yakalım', 1, 'Işığı yaktın, karanlık kaçtı. Vırak gülümsüyor!'),
              h('👻', 'Korkutalım', 0, 'Korkmuş birini korkutursak daha çok korkar. Başka ne yapabiliriz?')] },
    { who: 'ordek', emo: 'kizgin',
      story: 'Ördek Paytak salıncakta sırasını bekledi, bekledi. Ama Kaz salıncaktan hiç inmedi.',
      hint: "Paytak'ın kaşları çatıldı, yüzü kıpkırmızı. Sence nasıl hissediyor?",
      yes: 'Evet, Paytak kızgın. Sırası gelmeyince kızmak olur. Önemli olan ne yaptığımız.',
      q: 'Peki Paytak ne yapabilir?',
      helps: [h('🌬️', 'Derin nefes alsın', 1, 'Paytak derin bir nefes aldı ve biraz sakinleşti.'),
              h('🗣️', '“Sıra bende” desin', 1, 'Paytak sakince “Sıra bende” dedi. Kaz hemen yer verdi!'),
              h('👊', 'Kazı itsin', 0, 'İterse Kaz düşüp canı yanabilir. Başka ne yapabilir?')] },
    { who: 'kaplumbaga', emo: 'mutlu',
      story: 'Kaplumbağa Tosbi parkta yeni bir arkadaş buldu. Bütün gün birlikte saklambaç oynadılar.',
      hint: "Tosbi'nin yüzüne bak: gülümsüyor, yanakları pembe. Sence nasıl hissediyor?",
      yes: 'Evet, Tosbi mutlu! Yeni bir arkadaş bulmak çok güzel.',
      q: "Peki Tosbi'nin sevincini nasıl paylaşabiliriz?",
      helps: [h('🙌', 'Çak bir beşlik', 1, 'Çak! Tosbi çok sevindi, kahkahayı bastı.'),
              h('🎈', 'Oyuna katılalım', 1, 'Hep birlikte saklambaç oynadınız. Ne eğlenceli!'),
              h('😒', 'Surat asalım', 0, "Surat asarsak Tosbi'nin neşesi kaçar. Başka ne yapabiliriz?")] },
    { who: 'kedi', emo: 'sasirmis',
      story: 'Kedi Mırmır bir kutu buldu. Kutuyu açınca içinden zıp diye bir yay fırladı!',
      hint: "Mırmır'ın gözleri kocaman açıldı, ağzı açık kaldı. Sence nasıl hissediyor?",
      yes: 'Evet, Mırmır şaşırmış! Hiç beklemediği bir şey oldu.',
      q: 'Peki şimdi ne yapalım?',
      helps: [h('😄', 'Birlikte gülelim', 1, 'İkiniz de kahkahalarla güldünüz. Ne komik bir yaydı!'),
              h('🔍', 'Kutuyu inceleyelim', 1, 'Kutuyu birlikte incelediniz. Mırmır artık yayın nasıl çalıştığını biliyor.'),
              h('😠', 'Ona kızalım', 0, 'Mırmır bir şey yapmadı ki, sadece şaşırdı. Başka ne yapabiliriz?')] },
    { who: 'ayi', emo: 'heyecanli',
      story: 'Ayı Boncuk yarın ilk kez denize gidecek! Sabahtan beri çantasını hazırlıyor ve yerinde duramıyor.',
      hint: "Boncuk'un gözleri parlıyor, kocaman gülüyor ve zıplıyor. Sence nasıl hissediyor?",
      yes: 'Evet, Boncuk çok heyecanlı! Yeni bir şey yapacakken içimiz kıpır kıpır olur.',
      q: "Peki Boncuk'a nasıl eşlik edebiliriz?",
      helps: [h('🎒', 'Çantasını hazırlayalım', 1, 'Kovasını ve küreğini birlikte koydunuz. Boncuk hazır!'),
              h('🌊', 'Denizi konuşalım', 1, 'Deniz kabuklarından, dalgalardan konuştunuz. Boncuk daha da sevindi!'),
              h('🙄', '“Ne var ki bunda” diyelim', 0, "Böyle dersek Boncuk'un sevinci söner. Başka ne yapabiliriz?")] },
    { who: 'fil', emo: 'uzgun',
      story: "Fil Pırpır'ın en yakın arkadaşı başka bir ormana taşındı. Artık birlikte oynayamıyorlar.",
      hint: 'Pırpır hortumunu aşağı sarkıtmış, gözleri yaşlı. Sence nasıl hissediyor?',
      yes: 'Evet, Pırpır üzgün. Sevdiğimiz birini özlemek üzer.',
      q: "Peki Pırpır'a ne iyi gelir?",
      helps: [h('✉️', 'Mektup gönderelim', 1, 'Birlikte resimli bir mektup gönderdiniz. Arkadaşı çok sevinecek!'),
              h('🤗', 'Sarılalım', 1, 'Sarıldın. Pırpır yanında bir arkadaşı olduğunu hissetti.'),
              h('🙊', 'Dalga geçelim', 0, 'Dalga geçersek Pırpır daha çok üzülür. Başka ne yapabiliriz?')] },
    { who: 'fare', emo: 'korkmus',
      story: 'Fare Cik gece uyandı ve duvarda kocaman, tuhaf bir gölge gördü.',
      hint: "Cik'in gözleri kocaman, dudakları titriyor. Sence nasıl hissediyor?",
      yes: 'Evet, Cik korkmuş. Karanlıkta gölgeler bazen korkutucu görünür.',
      q: "Peki Cik'e nasıl yardım edebiliriz?",
      helps: [h('💡', 'Lambayı yakalım', 1, 'Lambayı yaktın. Gölge sadece bir sandalyeymiş!'),
              h('🧸', 'Oyuncağını verelim', 1, 'Cik oyuncak ayısına sarıldı ve kendini güvende hissetti.'),
              h('😆', 'Ona gülelim', 0, 'Korkan birine gülersek kendini yalnız hisseder. Başka ne yapabiliriz?')] },
    { who: 'kuzu', emo: 'utanmis',
      story: 'Kuzu Bulut herkesin önünde şarkı söylerken sözleri unuttu. Herkes ona bakıyor, yanakları kıpkırmızı oldu.',
      hint: 'Bulut başını öne eğdi, yanakları kızardı. Sence nasıl hissediyor?',
      yes: 'Evet, Bulut utanmış. Herkes bazen bir şeyi unutur, bu çok normal.',
      q: "Peki Bulut'a nasıl yardım edebiliriz?",
      helps: [h('👏', 'Alkışlayalım', 1, 'Herkes alkışladı. Bulut gülümsedi ve şarkıyı baştan söyledi!'),
              h('🎶', 'Birlikte söyleyelim', 1, 'Birlikte söylediniz, sözler hemen aklına geldi!'),
              h('🤭', 'Fısıldayıp gülelim', 0, 'Fısıldayıp gülersek Bulut daha çok utanır. Başka ne yapabiliriz?')] },
    { who: 'sincap', emo: 'gururlu',
      story: 'Sincap Fındık günlerdir denedi ve sonunda en yüksek dala kendi başına tırmandı!',
      hint: 'Fındık göğsünü kabarttı, gözleri parlıyor. Sence nasıl hissediyor?',
      yes: 'Evet, Fındık gururlu! Çok çalışıp başarınca insan kendiyle gurur duyar.',
      q: "Peki Fındık'a ne diyelim?",
      helps: [h('🌟', '“Aferin, çok çalıştın”', 1, "Fındık'ın yüzü güldü. Çabasını fark etmen ona çok iyi geldi."),
              h('🧗', '“Bana da öğretir misin?”', 1, 'Fındık sana tırmanmayı öğretmeye başladı bile!'),
              h('😏', '“Ben daha iyi yaparım”', 0, "Böyle dersek Fındık'ın sevinci kaçar. Başka ne diyebiliriz?")] },
    { who: 'kaplumbaga', emo: 'kiskanc',
      story: "Kaplumbağa Tosbi'nin kardeşine yeni bir oyuncak geldi. Herkes kardeşiyle ilgileniyor.",
      hint: 'Tosbi göz ucuyla kardeşine bakıyor, dudaklarını büzmüş. Sence nasıl hissediyor?',
      yes: 'Evet, Tosbi kıskanıyor. Kıskanmak da bir duygu. Onu söylemek iyi gelir.',
      q: 'Peki Tosbi ne yapabilir?',
      helps: [h('🗣️', '“Ben de ilgi istiyorum” desin', 1, 'Tosbi duygusunu söyledi. Annesi ona hemen sarıldı.'),
              h('🤝', 'Kardeşiyle oynasın', 1, 'Oyuncakla birlikte oynadılar. İki kat eğlence!'),
              h('💥', 'Oyuncağı saklasın', 0, 'Saklarsa kardeşi üzülür, sorun da çözülmez. Başka ne yapabilir?')] },
    { who: 'baykus', emo: 'kizgin',
      story: 'Baykuş Hu-hu güzel bir resim yapmıştı. Biri sormadan resmin üstüne karaladı.',
      hint: "Hu-hu'nun kaşları çatıldı, tüyleri kabardı. Sence nasıl hissediyor?",
      yes: 'Evet, Hu-hu kızgın. Emeğine zarar gelince kızmak olur.',
      q: 'Peki Hu-hu ne yapabilir?',
      helps: [h('🗣️', '“Bu beni kızdırdı” desin', 1, 'Hu-hu duygusunu sözle anlattı. Karalayan arkadaşı özür diledi.'),
              h('🎨', 'Yeni resim yapsın', 1, 'Hu-hu derin bir nefes aldı ve daha da güzel bir resim yaptı.'),
              h('🖍️', 'O da karalasın', 0, 'O da karalarsa iki resim birden bozulur. Başka ne yapabilir?')] },
    { who: 'ordek', emo: 'sasirmis',
      story: 'Ördek Paytak sabah uyanıp pencereden baktı. Her yer bembeyaz kar olmuş!',
      hint: "Paytak'ın gözleri kocaman, ağzı açık kaldı. Sence nasıl hissediyor?",
      yes: 'Evet, Paytak şaşırmış! Dün akşam hiç kar yoktu.',
      q: 'Peki şimdi ne yapalım?',
      helps: [h('⛄', 'Kardan adam yapalım', 1, 'Kocaman bir kardan adam yaptınız. Paytak ona atkısını taktı!'),
              h('🧤', 'Sıkı giyinip çıkalım', 1, 'Atkı, bere, eldiven! Paytak sıcacık, karda yürüyorsunuz.'),
              h('🙈', 'Perdeyi kapatalım', 0, 'Perdeyi kapatırsak bu güzel sürprizi kaçırırız. Başka ne yapabiliriz?')] },
    { who: 'kurbaga', emo: 'uzgun',
      story: "Kurbağa Vırak'ın arkadaşları onu çağırmadan oyuna başladı. Vırak kenarda tek başına kaldı.",
      hint: 'Vırak başını öne eğmiş, gözleri dolmuş. Sence nasıl hissediyor?',
      yes: 'Evet, Vırak üzgün. Dışarıda kalmak insanı üzer.',
      q: "Peki Vırak'a nasıl yardım edebiliriz?",
      helps: [h('👋', 'Oyuna çağıralım', 1, '“Gel Vırak, birlikte oynayalım!” dedin. Vırak zıplayarak geldi.'),
              h('🪑', 'Yanına oturalım', 1, 'Yanına oturdun ve sohbet ettiniz. Vırak artık yalnız değil.'),
              h('🚶', 'Biz de gidelim', 0, 'Gidersek Vırak daha da yalnız kalır. Başka ne yapabiliriz?')] },
    { who: 'tavsan', emo: 'gururlu',
      story: 'Tavşan Pamuk ilk kez kendi başına havuçlu kek yaptı. Herkes çok beğendi!',
      hint: 'Pamuk gözlerini kapatıp gülümsüyor, çok memnun. Sence nasıl hissediyor?',
      yes: 'Evet, Pamuk gururlu! Kendi başına bir şey başarmak harika bir duygu.',
      q: "Peki Pamuk'a ne diyelim?",
      helps: [h('😋', '“Ellerine sağlık”', 1, 'Pamuk “Afiyet olsun!” dedi ve bir dilim daha verdi.'),
              h('📝', 'Tarifini soralım', 1, 'Pamuk tarifini anlattı. Bir dahaki keki birlikte yapacaksınız!'),
              h('🤢', '“Hiç güzel değil”', 0, 'Böyle dersek Pamuk çok üzülür. Başka ne diyebiliriz?')] },
    { who: 'kirpi', emo: 'heyecanli',
      story: 'Kirpi Diken yarın ilk kez uçurtma uçuracak. Uçurtması rengârenk ve kocaman!',
      hint: "Diken'in gözleri parlıyor, yerinde zıplıyor. Sence nasıl hissediyor?",
      yes: 'Evet, Diken heyecanlı! İlk kez yapacağımız şeyler içimizi kıpır kıpır eder.',
      q: "Peki Diken'e nasıl eşlik edebiliriz?",
      helps: [h('🪁', 'Birlikte uçuralım', 1, 'Uçurtma gökyüzüne yükseldi. Diken sevinçle bağırdı!'),
              h('🌬️', 'Rüzgârı yoklayalım', 1, 'Parmağınızı ıslatıp rüzgârı yokladınız. Yarın tam uçurtma havası!'),
              h('😴', '“Sıkıcı” diyelim', 0, "Böyle dersek Diken'in heyecanı söner. Başka ne yapabiliriz?")] },
    { who: 'kedi', emo: 'utanmis',
      story: 'Kedi Mırmır oyun oynarken yanlışlıkla vazoyu devirdi. Vazo kırıldı ve herkes ona baktı.',
      hint: 'Mırmır başını eğdi, yanakları pembeleşti. Sence nasıl hissediyor?',
      yes: 'Evet, Mırmır utanmış. Yanlışlıkla bir şey yapmak herkesin başına gelir.',
      q: 'Peki Mırmır ne yapabilir?',
      helps: [h('🙏', 'Özür dilesin', 1, 'Mırmır özür diledi. Herkes “Önemli değil” dedi.'),
              h('🧹', 'Yardım istesin', 1, 'Mırmır bir büyükten yardım istedi, parçaları birlikte dikkatlice topladılar.'),
              h('🙈', 'Saklansın', 0, 'Saklanırsa sorun çözülmez. Başka ne yapabilir?')] },
  ];

  // Bölüm bölüm Duygu Ağacı ayarı: hangi hikâyeler, kaç seçenek, yüz baştan görünsün mü
  const EMO_CH = [
    { scen: [0], opts: 2, pool: BASIC, faces: true },
    { scen: [1], opts: 2, pool: BASIC, faces: true },
    { scen: [2], opts: 3, pool: BASIC, faces: true },
    { scen: [3, 4], opts: 3, pool: BASIC, faces: true },
    { scen: [5, 6], opts: 3, pool: MID, faces: false },
    { scen: [7, 8], opts: 3, pool: MID, faces: false },
    { scen: [9, 10], opts: 4, pool: ALL, faces: false },
    { scen: [11, 12], opts: 4, pool: ALL, faces: false },
    { scen: [13, 14], opts: 4, pool: ALL, faces: false },
    { scen: [15, 16, 17], opts: 4, pool: ALL, faces: false },
  ];

  /* ---------------- Nefes Balonu ---------------- */
  const BREATH = [
    { who: 'ayi', mood: 'kizgin', cycles: 3, hold: 3,
      story: "Ayı Boncuk'un bal kavanozu yere düştü ve kırıldı. Boncuk çok kızdı! Ona sakinleşmeyi gösterelim.",
      end: 'Bak, Boncuk sakinleşti! Sen de zor bir anda balonu hatırla: yavaşça al, yavaşça ver.' },
    { who: 'tavsan', mood: 'heyecanli', cycles: 3, hold: 3,
      story: 'Tavşan Pamuk yarın doğum günü partisine gidecek. O kadar heyecanlı ki uyuyamıyor! Birlikte nefes alıp sakinleşelim.',
      end: "Pamuk'un gözleri kapanıyor. Yavaş nefes, uykuya da yardım eder.", endMood: 'uykulu' },
    { who: 'fare', mood: 'korkmus', cycles: 3, hold: 3,
      story: 'Fare Cik karanlıkta bir hışırtı duydu ve korktu. Yavaş nefes korkuyu küçültür. Haydi birlikte!',
      end: 'Cik artık korkmuyor. Hışırtı sadece rüzgârmış!' },
    { who: 'ordek', mood: 'kizgin', cycles: 4, hold: 3,
      story: 'Ördek Paytak yarışı kaybetti ve çok kızdı. Kanatlarını çırpıp duruyor! Ona yardım edelim.',
      end: 'Paytak sakinleşti. Şimdi arkadaşını tebrik etmeye gitti!' },
    { who: 'kurbaga', mood: 'korkmus', cycles: 4, hold: 3.5,
      story: 'Kurbağa Vırak ilk kez sahnede şarkı söyleyecek. Kalbi güm güm atıyor!',
      end: "Vırak'ın kalbi yavaşladı. Şimdi şarkısını söylemeye hazır!" },
    { who: 'fil', mood: 'uzgun', cycles: 4, hold: 3.5,
      story: 'Fil Pırpır en sevdiği oyuncağını kaybetti ve çok üzüldü. Gözleri doldu.',
      end: 'Pırpır biraz rahatladı. Şimdi oyuncağını birlikte arayabilirler.' },
    { who: 'kirpi', mood: 'kizgin', cycles: 5, hold: 4,
      story: "Kirpi Diken'in yaptığı kule tam bitecekken yıkıldı. Diken öfkeyle ayağını yere vurdu!",
      end: 'Diken sakinleşti. Şimdi kuleyi yeniden yapmaya hazır!' },
    { who: 'kaplumbaga', mood: 'heyecanli', cycles: 5, hold: 4,
      story: 'Kaplumbağa Tosbi bugün ilk kez lunaparka gidecek. Yerinde duramıyor!',
      end: 'Tosbi sakinleşti. Şimdi neşeyle yola çıkabilir!' },
    { who: 'kedi', mood: 'korkmus', cycles: 5, hold: 4,
      story: 'Kedi Mırmır gök gürültüsünü duyunca yatağın altına saklandı.',
      end: 'Mırmır yatağın altından çıktı. Fırtına geçince her şey yine güzel.' },
    { who: 'baykus', mood: 'heyecanli', cycles: 5, hold: 4,
      story: 'Baykuş Hu-hu bütün gece uçtu. Şimdi uyumak istiyor ama aklı hâlâ oyunda. Uyku nefesi yapalım.',
      end: "Hu-hu esnedi ve gözleri kapandı. İyi uykular Hu-hu!", endMood: 'uykulu' },
  ];

  /* ---------------- Işık Şarkısı ---------------- */
  const MEMORY = [
    { n: 3, lens: [2, 2] }, { n: 3, lens: [2, 3] }, { n: 3, lens: [3, 3] },
    { n: 4, lens: [3, 4] }, { n: 4, lens: [4, 4] }, { n: 4, lens: [4, 5] }, { n: 4, lens: [5, 5] },
    { n: 5, lens: [4, 5] }, { n: 5, lens: [5, 6] }, { n: 5, lens: [6, 6] },
  ];

  /* ---------------- Paylaşım Sofrası ---------------- */
  const ITEMS = {
    elma: { name: 'elma', dat: 'elmaya' },
    cilek: { name: 'çilek', dat: 'çileğe' },
    ceviz: { name: 'ceviz', dat: 'cevize' },
    havuc: { name: 'havuç', dat: 'havuca' },
    kurabiye: { name: 'kurabiye', dat: 'kurabiyeye' },
    findik: { name: 'fındık', dat: 'fındığa' },
  };
  const SHARE = [
    { n: 2, item: 'elma', friends: ['sincap', 'tavsan'] },
    { n: 4, item: 'cilek', friends: ['sincap', 'tavsan'] },
    { n: 6, item: 'ceviz', friends: ['ayi', 'kirpi'] },
    { n: 6, item: 'havuc', friends: ['tavsan', 'kuzu', 'fare'] },
    { n: 8, item: 'cilek', friends: ['sincap', 'baykus'] },
    { n: 9, item: 'findik', friends: ['ayi', 'kirpi', 'kedi'] },
    { n: 8, item: 'elma', friends: ['fil', 'ordek', 'kurbaga', 'tavsan'] },
    { n: 10, item: 'kurabiye', friends: ['kaplumbaga', 'fare'] },
    { n: 12, item: 'cilek', friends: ['sincap', 'ayi', 'baykus'] },
    { n: 12, item: 'ceviz', friends: ['kedi', 'kuzu', 'fil', 'kirpi'] },
  ];

  /* ---------------- Boyama ---------------- */
  const PICS = [
    { title: 'Pıtı', prompt: "Pıtı'yı istediğin renklerle boya! Önce aşağıdan bir renk seç, sonra resme dokun." },
    { title: 'Mantar Ev', prompt: 'Mantar evi boya! Kapısı hangi renk olsun, sen karar ver.' },
    { title: 'Ayı Boncuk', prompt: "Ayı Boncuk'u boya! Atkısı hangi renk olsun?" },
    { title: 'Kelebek', prompt: 'Kelebeğin kanatlarını boya. İki kanat aynı renk mi olsun, farklı mı?' },
    { title: 'Çiçek', prompt: 'Saksıdaki çiçeği boya! Her yaprağı başka renk yapabilirsin.' },
    { title: 'Baykuş', prompt: "Dalda oturan Hu-hu'yu boya. Ay ne renk olsun?" },
    { title: 'Balık', prompt: 'Denizdeki balığı boya! Çizgilerini renk renk yapabilirsin.' },
    { title: 'Gökkuşağı', prompt: 'Gökkuşağını boya! Kaç renk kullanacaksın?' },
    { title: 'Elma Ağacı', prompt: 'Elma ağacını boya! Elmalar kırmızı mı, yeşil mi, sarı mı?' },
    { title: 'Tavşan Pamuk', prompt: 'Tavşan Pamuk ile havucunu boya!' },
  ];
  const COLORS = [
    { c: '#ff5d5d', n: 'Kırmızı' }, { c: '#ff9f43', n: 'Turuncu' }, { c: '#ffd93d', n: 'Sarı' },
    { c: '#5fd38d', n: 'Yeşil' }, { c: '#4fa3ff', n: 'Mavi' }, { c: '#a777e3', n: 'Mor' },
    { c: '#ff8fc8', n: 'Pembe' }, { c: '#a0673e', n: 'Kahverengi' }, { c: '#3a3550', n: 'Siyah' },
    { c: '#ffffff', n: 'Beyaz' },
  ];

  /* ---------------- Bölümler ve seviyeler ---------------- */
  const CHAPTERS = [
    { name: 'Çam Ormanı', tint: '#2f6b55', welcome: "Çam Ormanı'na hoş geldin! Burada arkadaşlarımız seni bekliyor." },
    { name: 'Göl Kıyısı', tint: '#2f5f8a', welcome: "Göl Kıyısı'na geldik! Suyun üstünde ay parlıyor." },
    { name: 'Çiçek Vadisi', tint: '#8a4f7a', welcome: "Çiçek Vadisi'ne hoş geldin! Mis gibi kokuyor." },
    { name: 'Mantar Tepesi', tint: '#8a5a3c', welcome: "Mantar Tepesi'ne çıktık! Mantarlar ışıl ışıl." },
    { name: 'Şelale Yolu', tint: '#2f7a86', welcome: "Şelale Yolu'na geldik! Şırıl şırıl su sesi geliyor." },
    { name: 'Ay Işığı Çayırı', tint: '#5a5f9a', welcome: "Ay Işığı Çayırı'na hoş geldin! Çimenler gümüş gibi parlıyor." },
    { name: 'Kayalık Patika', tint: '#6b6470', welcome: "Kayalık Patika'ya geldik! Dikkatli ve sakin yürüyelim." },
    { name: 'Sisli Koru', tint: '#4f6b78', welcome: "Sisli Koru'ya hoş geldin! Fenerlerimiz sisi dağıtacak." },
    { name: 'Gökkuşağı Köprüsü', tint: '#7a4f9a', welcome: "Gökkuşağı Köprüsü'ne geldik! Ne çok renk var!" },
    { name: 'Yıldız Tepesi', tint: '#8a6a2f', welcome: "Yıldız Tepesi'ne hoş geldin! Son fenerler burada." },
  ];
  const TYPES = {
    emotion: 'Duygu Ağacı', breath: 'Nefes Balonu', memory: 'Işık Şarkısı', share: 'Paylaşım Sofrası', color: 'Boyama',
  };
  const ORDERS = [
    ['emotion', 'breath', 'memory', 'share'],
    ['memory', 'emotion', 'share', 'breath'],
    ['share', 'memory', 'breath', 'emotion'],
    ['breath', 'share', 'emotion', 'memory'],
  ];
  const LEVELS = [];
  CHAPTERS.forEach((ch, c) => {
    ORDERS[c % ORDERS.length].concat(['color']).forEach((type, pos) => {
      LEVELS.push({ n: LEVELS.length + 1, chapter: c, pos, type });
    });
  });

  /* ---------------- Türkçe ek yardımcısı ---------------- */
  const VOW = 'aeıioöuü';
  function suffixA(name) { // yönelme: Pamuk'a, Diken'e, Hu-hu'ya
    const low = name.toLowerCase();
    const v = [...low].reverse().find((ch) => VOW.includes(ch));
    const back = 'aıou'.includes(v);
    return "'" + (VOW.includes(low.slice(-1)) ? 'y' : '') + (back ? 'a' : 'e');
  }

  /* ---------------- Seslendirilen metinler ---------------- */
  const T = {
    checkinQ: 'Merhaba! Ben Pıtı, küçük bir ateşböceğiyim. Bugün nasıl hissediyorsun?',
    checkinR: {
      mutlu: 'Harika! Mutluluğunu ormana taşıyalım. Arkadaşlarımız buna çok sevinecek.',
      heyecanli: 'Heyecanlısın! Ben de öyleyim. Haydi ormana uçalım!',
      uzgun: 'Üzgün hissetmek olur. Ben yanındayım. Birlikte oynamak belki biraz iyi gelir.',
      kizgin: 'Kızgın hissetmek de olur. İstersen önce bir nefes balonu şişirelim, sonra oynarız.',
      korkmus: 'Korkmuş olmak olur. Benim ışığım hep yanında, merak etme.',
    },
    mapFirst: 'Bak, bu bizim orman yolumuz. Yolda elli fener var. Bir arkadaşa yardım edince fener yanıyor. Haydi, parlayan fenere dokun!',
    mapPick: 'Parlayan fenere dokun, yeni macera başlasın!',
    mapAllDone: 'Bütün fenerler yanıyor! İstediğin fenere dokunup tekrar oynayabilirsin.',
    reward: ['Fener yandı! Orman biraz daha aydınlandı.', 'Harika! Bir fener daha yandı.', 'Işıl ışıl! Arkadaşın çok mutlu.'],
    chapterQ: 'Bu bölümün bütün fenerleri yandı! Sence en çok hangisi hoşuna gitti? Doğru cevap yok, sen seç.',
    chapterR: {
      emotion: 'Ben de! Arkadaşlarının ne hissettiğini anlamak çok güzel bir yetenek.',
      breath: 'Ben de! Nefes balonu sakinleşmenin süper gücü.',
      memory: "Ben de! Hu-hu'nun şarkılarını çok güzel hatırladın.",
      share: 'Ben de! Paylaşınca herkesin yüzü gülüyor.',
      color: 'Ben de! Renklerle oynamak çok eğlenceli.',
    },
    chapterNext: 'Yeni bir bölüm seni bekliyor. Ama önce biraz dinlenmek de çok iyi gelir!',
    final: 'Tebrikler! Elli fenerin hepsi yandı, bütün orman ışıl ışıl! Arkadaşlarına yardım ettin, sakinleşmeyi öğrendin, şarkıları hatırladın, adil paylaştın ve rengârenk resimler yaptın. Sen gerçek bir Işık Kahramanısın!',
    bookIntro: 'Boyama defterine hoş geldin! Hangi resmi boyamak istersin?',

    emoAsk: (sc, faces) => `${sc.story} ${faces ? 'Yüzüne bak. ' : ''}Sence ${CHARS[sc.who].name} nasıl hissediyor?`,
    emoMiss2: 'Hmm, bir tane daha deneyelim. Hangisi olabilir?',
    emoKind: (hp) => hp.r + ' Çok naziksin!',

    breathIntro: (b, c) => b.story + (c < 3 ? ' Balona bas ve basılı tut: burnundan nefes al. Sonra bırak: yavaşça üfle.' : ' Haydi, balonu birlikte şişirelim.'),
    breathIn: 'Burnundan nefes al',
    breathOut: 'Yavaşça üfle',
    breathShort: 'Biraz daha uzun tut ki balon kocaman olsun.',
    breathAgain: 'Harika! Bir daha yapalım.',
    breathLast: 'Çok güzel! Son bir nefes daha.',

    memIntroFirst: 'Baykuş Hu-hu bir ışık şarkısı biliyor. Mantarlar sırayla yanacak. İyi dinle, iyi bak, sonra sen aynısını çal!',
    memIntro: 'Hu-hu yeni bir ışık şarkısı hazırladı. İyi dinle, iyi bak!',
    memIntroMore: 'Bak, bu sefer bir mantar daha var! İyi dinle, iyi bak.',
    memYour: 'Şimdi sıra sende!',
    memLonger: 'Harika! Şimdi biraz daha uzun bir şarkı.',
    memAnother: 'Harika! Bir şarkı daha.',
    memMiss1: 'Hı hı, şarkı biraz karıştı. Birlikte bir daha dinleyelim.',
    memMiss2: 'Hı hı. Bu sefer sana parlayarak yardım edeceğim. Bir daha dinleyelim.',
    memDone: 'Bravo! Hu-hu şarkısını sana öğretti. Belleğin bir fener gibi parlıyor!',

    shareIntro: (s, c) => {
      const it = ITEMS[s.item], who = CHARS[s.friends[0]].full;
      return c < 2
        ? `${who} ${SAYI[s.n]} ${it.name} topladı ve arkadaşlarıyla paylaşmak istiyor. Bir tabağa dokun, ${it.name} koy. Fazla koyarsan ${it.dat} dokunup geri alabilirsin. Herkes aynı sayıda alsın!`
        : `${who} ${SAYI[s.n]} ${it.name} topladı. Tabaklara paylaştır, herkes aynı sayıda alsın!`;
    },
    shareEmpty: 'Sepet boş. Fazla olan tabaktan geri alabilirsin.',
    shareUnfair: 'Hmm, bak, herkes aynı sayıda almadı. Üzgün yüzlü arkadaşa bakalım. Çok olan tabaktan geri alalım mı?',
    shareDone: (s) => `Herkese ${SAYI[s.n / s.friends.length]} ${ITEMS[s.item].name}! Adil paylaştın, herkes mutlu.`,

    colorDone: 'Ne güzel bir resim! Boyama defterine ekledim.',
  };

  /* Seslendirilecek bütün cümleler (ses dosyası üretimi için) */
  function allLines() {
    const out = [];
    const add = (s) => out.push(norm(s));
    ['checkinQ', 'mapFirst', 'mapPick', 'mapAllDone', 'chapterQ', 'chapterNext', 'final', 'bookIntro', 'emoMiss2',
      'breathIn', 'breathOut', 'breathShort', 'breathAgain', 'breathLast',
      'memIntroFirst', 'memIntro', 'memIntroMore', 'memYour', 'memLonger', 'memAnother', 'memMiss1', 'memMiss2', 'memDone',
      'shareEmpty', 'shareUnfair', 'colorDone'].forEach((k) => add(T[k]));
    Object.values(T.checkinR).forEach(add);
    Object.values(T.chapterR).forEach(add);
    T.reward.forEach(add);
    CHAPTERS.forEach((c) => add(c.welcome));
    EMO_CH.forEach((cfg) => cfg.scen.forEach((i) => {
      const sc = SCEN[i];
      add(T.emoAsk(sc, cfg.faces)); add(sc.hint); add(sc.yes); add(sc.q);
      sc.helps.forEach((hp) => add(hp.ok ? T.emoKind(hp) : hp.r));
    }));
    BREATH.forEach((b, c) => { add(T.breathIntro(b, c)); add(b.end); });
    SHARE.forEach((s, c) => { add(T.shareIntro(s, c)); add(T.shareDone(s)); });
    SAYI.slice(1).forEach(add);
    PICS.forEach((p) => add(p.prompt));
    COLORS.forEach((c) => add(c.n));
    return [...new Set(out)];
  }

  root.CONTENT = {
    norm, hash, SAYI, CHARS, EMO, EMO_GROUPS, SCEN, EMO_CH, BREATH, MEMORY, ITEMS, SHARE, PICS, COLORS,
    CHAPTERS, TYPES, LEVELS, T, suffixA, allLines,
  };
})(typeof window !== 'undefined' ? window : globalThis);
