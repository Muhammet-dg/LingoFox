// =========================================================================
// --- L1 INTERFERENCE COACH (TÜRKÇE KONUŞANLARA ÖZEL SAHTE DOST & TELAFFUZ KOÇU) ---
// =========================================================================
// %100 Offline-First kural motoru:
// 1. 55+ gerçek TR-EN Sahte Dost (False Friend) uyarı kartı
// 2. SpeechComparator çıktısını analiz eden Türkçe telaffuz tuzakları koçu (/θ/, /w/, sessiz harfler, s+ünsüz)

class L1CoachService {
    static FALSE_FRIENDS = {
        actually: {
            trap: "aktüel / güncel",
            real: "aslında, gerçekten",
            tip: "Güncel anlamı için 'current' kullanılır; 'actually' düzeltme yaparken 'aslında' demektir.",
            exampleEn: "I thought he was Spanish, but he is actually Turkish.",
            exampleTr: "Onu İspanyol sanıyordum ama aslında Türk."
        },
        sensible: {
            trap: "hassas / duygusal",
            real: "mantıklı, sağduyulu",
            tip: "Hassas/duygusal kelimesi 'sensitive'dir. 'Sensible' akıllıca ve mantıklı demektir.",
            exampleEn: "Taking an umbrella today is a sensible decision.",
            exampleTr: "Bugün şemsiye almak mantıklı bir karar."
        },
        sensitive: {
            trap: "mantıklı (sensible ile karışır)",
            real: "hassas, duyarlı",
            tip: "'Sensitive' duygusal veya fiziksel hassasiyet bildirir; mantıklı demek için 'sensible' kullanılır.",
            exampleEn: "My teeth are very sensitive to cold water.",
            exampleTr: "Dişlerim soğuk suya karşı çok hassas."
        },
        sympathetic: {
            trap: "sempatik, sevimli",
            real: "anlayışlı, şefkatli, halden anlayan",
            tip: "Sevimli/cana yakın için 'likeable' veya 'friendly' kullanılır; 'sympathetic' empati kuran demektir.",
            exampleEn: "She was very sympathetic when I lost my job.",
            exampleTr: "İşimi kaybettiğimde bana karşı çok anlayışlıydı."
        },
        receipt: {
            trap: "doktor reçetesi",
            real: "alışveriş fişi, makbuz",
            tip: "Doktor reçetesi 'prescription', yemek tarifi 'recipe'dir. Ayrıca 'receipt'te 'p' okunmaz (ri-siit).",
            exampleEn: "Please keep your receipt in case you want to return it.",
            exampleTr: "İade etmek isterseniz lütfen fişinizi saklayın."
        },
        eventually: {
            trap: "muhtemelen / belki",
            real: "sonunda, eninde sonunda",
            tip: "Olasılık bildirmez; uzun bir süreçten sonra 'nihayet/sonunda' anlamı verir.",
            exampleEn: "After hours of searching, we eventually found the keys.",
            exampleTr: "Saatlerce aradıktan sonra anahtarları sonunda bulduk."
        },
        fabric: {
            trap: "fabrika",
            real: "kumaş, doku",
            tip: "Fabrika İngilizcede 'factory'dir; 'fabric' elbise/perde kumaşı anlamındadır.",
            exampleEn: "This jacket is made of soft cotton fabric.",
            exampleTr: "Bu ceket yumuşak pamuklu kumaştan yapılmış."
        },
        library: {
            trap: "kitapçı (satın alınan yer)",
            real: "kütüphane",
            tip: "Kitap satın alınan yer 'bookshop / bookstore'dur; 'library' ödünç alınan kütüphanedir.",
            exampleEn: "I borrowed three English novels from the library.",
            exampleTr: "Kütüphaneden üç İngilizce roman ödünç aldım."
        },
        novel: {
            trap: "yeni haber",
            real: "roman (kitap) / özgün",
            tip: "İsim olarak uzun edebi roman demektir; sıfat olarak 'yeni, alışılmadık' anlamı da taşır.",
            exampleEn: "She is reading a historical novel before sleep.",
            exampleTr: "Uyumadan önce tarihi bir roman okuyor."
        },
        pretend: {
            trap: "iddia etmek / niyet etmek",
            real: "-mış gibi yapmak, numara yapmak",
            tip: "Gerçek olmayan bir rolü oynamak demektir; iddia etmek için 'claim' kullanılır.",
            exampleEn: "He pretended to be asleep when his phone rang.",
            exampleTr: "Telefonu çaldığında uyuyormuş gibi yaptı."
        },
        attend: {
            trap: "beklemek",
            real: "katılmak (ders, toplantı)",
            tip: "Beklemek 'wait'tir; 'attend' bir etkinliğe veya derse bizzat katılmak demektir.",
            exampleEn: "Over fifty students attended the morning seminar.",
            exampleTr: "Sabah seminerine elliden fazla öğrenci katıldı."
        },
        assist: {
            trap: "sadece gol pası / asistanlık",
            real: "yardım etmek, destek olmak",
            tip: "Günlük ve resmi İngilizcede 'help'in biraz daha nazik karşılığıdır.",
            exampleEn: "How may I assist you today?",
            exampleTr: "Bugün size nasıl yardımcı olabilirim?"
        },
        realize: {
            trap: "gerçekleştirmek (proje)",
            real: "farkına varmak, anlamak",
            tip: "En yaygın kullanımı bir gerçeği sonradan 'fark etmek'tir.",
            exampleEn: "I did not realize how late it was.",
            exampleTr: "Saatin ne kadar geç olduğunu fark etmedim."
        },
        resume: {
            trap: "özetlemek",
            real: "kaldığı yerden devam etmek",
            tip: "Fiil olarak ara verdikten sonra devam etmek demektir (özetlemek: 'summarize').",
            exampleEn: "The match will resume after the rain stops.",
            exampleTr: "Maç yağmur durduktan sonra kaldığı yerden devam edecek."
        },
        argument: {
            trap: "sadece mantıklı tez",
            real: "tartışma, ağız kavgası",
            tip: "Akademik metinde 'sav' anlamına gelse de günlük konuşmada çoğunlukla 'tartışma/kavga' demektir.",
            exampleEn: "They had a loud argument about the bill.",
            exampleTr: "Hesap hakkında yüksek sesli bir tartışma yaşadılar."
        },
        magazine: {
            trap: "mağaza, dükkân",
            real: "dergi",
            tip: "Mağaza 'shop / store'dur; 'magazine' haftalık/aylık dergi demektir.",
            exampleEn: "I bought a science magazine at the airport.",
            exampleTr: "Havaalanında bir bilim dergisi aldım."
        },
        apart: {
            trap: "apartman dairesi",
            real: "ayrı, uzak",
            tip: "Apartman dairesi 'apartment / flat'tir; 'apart' iki şeyin birbirinden ayrı olduğunu bildirir.",
            exampleEn: "The two houses are only fifty meters apart.",
            exampleTr: "İki ev birbirinden sadece elli metre ayrı."
        },
        pasta: {
            trap: "doğum günü pastası",
            real: "makarna",
            tip: "Tatlı pasta İngilizcede 'cake'tir; 'pasta' İtalyan usulü makarnadır.",
            exampleEn: "We cooked tomato pasta for dinner.",
            exampleTr: "Akşam yemeği için domatesli makarna pişirdik."
        },
        chef: {
            trap: "patron / müdür",
            real: "aşçıbaşı, mutfak şefi",
            tip: "İş yeri şefi/patronu 'boss / chief'tir; 'chef' profesyonel aşçıdır.",
            exampleEn: "The chef prepared a special soup for the guests.",
            exampleTr: "Aşçıbaşı misafirler için özel bir çorba hazırladı."
        },
        college: {
            trap: "özel lise",
            real: "üniversite, yüksekokul",
            tip: "Özellikle ABD'de 'college' doğrudan üniversite anlamında kullanılır.",
            exampleEn: "My sister is studying engineering in college.",
            exampleTr: "Kız kardeşim üniversitede mühendislik okuyor."
        },
        comprehensive: {
            trap: "anlayışlı",
            real: "kapsamlı, ayrıntılı",
            tip: "Bir konunun tüm yönlerini kapsayan demektir; anlayışlı için 'understanding' kullanılır.",
            exampleEn: "The book provides a comprehensive guide to grammar.",
            exampleTr: "Kitap dilbilgisine kapsamlı bir rehber sunuyor."
        },
        consequence: {
            trap: "tutarlılık",
            real: "sonuç, netice (çoğunlukla olumsuz)",
            tip: "Bir kararın doğurduğu etki/sonuç anlamındadır.",
            exampleEn: "Skipping sleep has serious consequences for focus.",
            exampleTr: "Uykuyu aksatmanın odaklanma üzerinde ciddi sonuçları vardır."
        },
        demand: {
            trap: "rica etmek / sormak",
            real: "ısrarla talep etmek, istemek",
            tip: "'Ask' gibi yumuşak değil, güçlü ve ısrarlı bir istemeyi ifade eder.",
            exampleEn: "Customers demanded an immediate refund.",
            exampleTr: "Müşteriler derhal para iadesi talep etti."
        },
        educated: {
            trap: "kibar, görgülü",
            real: "eğitimli, tahsilli",
            tip: "Kibar/terbiyeli anlamı için 'polite / well-mannered' kullanılır.",
            exampleEn: "She is a highly educated software engineer.",
            exampleTr: "Oldukça iyi eğitimli bir yazılım mühendisidir."
        },
        engaged: {
            trap: "sadece nişanlı",
            real: "meşgul, ilgili / nişanlı",
            tip: "Telefon hattı veya bir işle 'meşgul/odaklanmış' anlamında da çok sık kullanılır.",
            exampleEn: "The students stayed engaged throughout the lesson.",
            exampleTr: "Öğrenciler ders boyunca ilgili ve odaklanmış kaldı."
        },
        exit: {
            trap: "var olmak (exist ile karışır)",
            real: "çıkış, çıkmak",
            tip: "Var olmak 'exist'tir; 'exit' çıkış kapısı/çıkmak demektir.",
            exampleEn: "The emergency exit is on your left.",
            exampleTr: "Acil çıkış solunuzdadır."
        },
        familiar: {
            trap: "ailesel / akraba",
            real: "tanıdık, aşina",
            tip: "Bir kişiyi veya konuyu önceden biliyor/tanıyor olma durumudur.",
            exampleEn: "Your voice sounds very familiar to me.",
            exampleTr: "Sesin bana çok tanıdık geliyor."
        },
        figure: {
            trap: "figüran",
            real: "rakam, sayı / şekil / şahsiyet",
            tip: "Haberlerde 'figures' çoğunlukla istatistik/rakamlar anlamına gelir.",
            exampleEn: "The latest sales figures look very promising.",
            exampleTr: "Son satış rakamları oldukça umut verici görünüyor."
        },
        gentle: {
            trap: "centilmen (sadece erkek)",
            real: "nazik, yumuşak, hafif",
            tip: "Hem insanlar hem rüzgâr, ses veya dokunuş için 'yumuşak/nazik' anlamında kullanılır.",
            exampleEn: "A gentle breeze cooled the room.",
            exampleTr: "Hafif bir esinti odayı serinletti."
        },
        ignore: {
            trap: "cahil olmak / bilmemek",
            real: "görmezden gelmek, aldırmamak",
            tip: "Bilmemek değil, bilerek dikkate almamak demektir.",
            exampleEn: "You should not ignore warning signs.",
            exampleTr: "Uyarı işaretlerini görmezden gelmemelisin."
        },
        lecture: {
            trap: "kitap okuma",
            real: "üniversite dersi, konferans",
            tip: "Bir eğitmenin topluluğa yaptığı ders anlatımıdır; okuma 'reading'dir.",
            exampleEn: "We have a chemistry lecture at ten o'clock.",
            exampleTr: "Saat onda kimya dersimiz var."
        },
        location: {
            trap: "kira",
            real: "konum, yer",
            tip: "Harita ve adres bağlamında 'konum' demektir.",
            exampleEn: "Can you share your current location with me?",
            exampleTr: "Mevcut konumunu benimle paylaşabilir misin?"
        },
        mark: {
            trap: "ürün markası",
            real: "işaret, iz, sınav notu",
            tip: "Ticari marka İngilizcede 'brand'dir; 'mark' iz veya okul notudur.",
            exampleEn: "She got the highest mark in the class.",
            exampleTr: "Sınıftaki en yüksek notu o aldı."
        },
        notice: {
            trap: "not tutmak",
            real: "fark etmek / duyuru, ilan",
            tip: "Not almak 'take notes'tur; 'notice' gözüne çarpmak/fark etmek demektir.",
            exampleEn: "Did you notice the new cafe on the corner?",
            exampleTr: "Köşedeki yeni kafeyi fark ettin mi?"
        },
        parents: {
            trap: "tüm akrabalar",
            real: "anne ve baba (ebeveynler)",
            tip: "Akrabalar 'relatives'dir; 'parents' yalnızca anne ve babayı kapsar.",
            exampleEn: "My parents live in a small coastal town.",
            exampleTr: "Annem ve babam küçük bir sahil kasabasında yaşıyor."
        },
        policy: {
            trap: "polis teşkilatı",
            real: "politika, ilke, sigorta poliçesi",
            tip: "Polis 'police'tir; 'policy' bir kurumun izlediği kural ve ilkedir.",
            exampleEn: "The store has a thirty-day return policy.",
            exampleTr: "Mağazanın otuz günlük iade politikası var."
        },
        record: {
            trap: "sadece spor rekoru",
            real: "kayıt, kaydetmek / plak",
            tip: "Fiil olarak okunurken vurgu ikinci hecededir (ri-KORD: kaydetmek).",
            exampleEn: "Let me record your pronunciation so you can hear it.",
            exampleTr: "Duyabilmen için telaffuzunu kaydedeyim."
        },
        rest: {
            trap: "restoran",
            real: "dinlenmek / geri kalanı",
            tip: "'The rest of...' kalıbı '...nın geri kalanı' anlamına gelir.",
            exampleEn: "You should get some rest after the long flight.",
            exampleTr: "Uzun uçuştan sonra biraz dinlenmelisin."
        },
        support: {
            trap: "katlanmak / tahammül etmek",
            real: "desteklemek, geçindirmek",
            tip: "Maddi veya manevi destek olmak anlamındadır.",
            exampleEn: "Thank you for supporting my decision.",
            exampleTr: "Kararımı desteklediğin için teşekkür ederim."
        },
        terrible: {
            trap: "müthiş / harika",
            real: "berbat, korkunç",
            tip: "'Terrible' her zaman olumsuz (çok kötü); 'terrific' ise tam tersi olumlu (harika) demektir!",
            exampleEn: "The traffic was terrible this morning.",
            exampleTr: "Bu sabah trafik berbattı."
        },
        terrific: {
            trap: "korkunç, dehşet verici",
            real: "harika, müthiş",
            tip: "'Terrible' ile karıştırılır ama günlük İngilizcede 'muhteşem' anlamında övgüdür.",
            exampleEn: "You did a terrific job on the presentation!",
            exampleTr: "Sunumda harika bir iş çıkardın!"
        },
        billion: {
            trap: "trilyon / bilyon",
            real: "milyar (1.000.000.000)",
            tip: "İngilizcede 'billion' = 1 milyar, 'trillion' = 1 trilyondur.",
            exampleEn: "Over eight billion people live on Earth.",
            exampleTr: "Dünya üzerinde sekiz milyardan fazla insan yaşıyor."
        },
        camera: {
            trap: "oda / kamara",
            real: "fotoğraf makinesi, kamera",
            tip: "Günlük İngilizcede fotoğraf makinesi anlamında kullanılır.",
            exampleEn: "Do not forget to bring your camera to the trip.",
            exampleTr: "Geziye fotoğraf makineni getirmeyi unutma."
        },
        corpse: {
            trap: "kolordu / birlik",
            real: "ceset, cansız beden",
            tip: "Askeri birlik 'corps' (p ve s okunmaz: kor), ceset ise 'corpse' (korps) şeklinde okunur.",
            exampleEn: "The detective examined the scene carefully.",
            exampleTr: "Dedektif olay yerini dikkatlice inceledi."
        },
        gross: {
            trap: "büyük / ulu",
            real: "brüt (kesintisiz) / iğrenç",
            tip: "Ekonomide 'gross income' brüt gelir, günlük dilde 'That's gross!' iğrenç demektir.",
            exampleEn: "What is your gross monthly salary?",
            exampleTr: "Aylık brüt maaşın ne kadar?"
        },
        misery: {
            trap: "cimrilik",
            real: "sefalet, derin mutsuzluk",
            tip: "Cimri kişi 'miser'dır; 'misery' büyük acı ve mutsuzluk halidir.",
            exampleEn: "The winter storm brought misery to the town.",
            exampleTr: "Kış fırtınası kasabaya büyük sıkıntı getirdi."
        },
        scholar: {
            trap: "ilkokul öğrencisi",
            real: "bilgin, akademisyen / burslu öğrenci",
            tip: "Normal öğrenci 'student / pupil'dir; 'scholar' alanında uzman araştırmacıdır.",
            exampleEn: "She is a respected scholar in ancient history.",
            exampleTr: "Antik tarih alanında saygın bir akademisyendir."
        },
        silicon: {
            trap: "estetik silikon (silicone)",
            real: "silisyum (çip elementi)",
            tip: "Teknolojideki 'Silicon Valley' (Silisyum Vadisi) 'silicon'dur; esnek malzeme 'silicone'dur.",
            exampleEn: "Modern microchips are built on silicon.",
            exampleTr: "Modern mikroçipler silisyum üzerine kurulur."
        },
        ordinary: {
            trap: "emir / düzenli",
            real: "sıradan, olağan",
            tip: "Özel veya sıra dışı olmayan günlük şeyler için kullanılır.",
            exampleEn: "It looked like an ordinary Tuesday morning.",
            exampleTr: "Sıradan bir salı sabahı gibi görünüyordu."
        },
        habit: {
            trap: "yaşam alanı (habitat)",
            real: "alışkanlık",
            tip: "Doğal yaşam alanı 'habitat'tır; 'habit' düzenli yapılan alışkanlıktır.",
            exampleEn: "Reading ten pages daily is a great habit.",
            exampleTr: "Her gün on sayfa okumak harika bir alışkanlıktır."
        },
        artist: {
            trap: "sadece sinema oyuncusu",
            real: "sanatçı (ressam, müzisyen vb.)",
            tip: "Sinema oyuncusu 'actor / actress'tir; 'artist' genel olarak sanat üreten kişidir.",
            exampleEn: "The local artist painted a mural on the wall.",
            exampleTr: "Yerel sanatçı duvara bir duvar resmi yaptı."
        },
        control: {
            trap: "sadece kontrol etmek (check)",
            real: "yönetmek, hâkim olmak, denetlemek",
            tip: "Bir şeyi doğrulamak/bakmak için 'check' kullanın; 'control' güç ve yönetim bildirir.",
            exampleEn: "Check your email, and try to control your stress.",
            exampleTr: "E-postanı kontrol et ve stresini yönetmeye çalış."
        }
    };

    static SILENT_LETTERS = {
        debt: { silent: "b", phonetic: "det" },
        doubt: { silent: "b", phonetic: "daut" },
        subtle: { silent: "b", phonetic: "sat-ıl" },
        climb: { silent: "b", phonetic: "klaym" },
        thumb: { silent: "b", phonetic: "tam (th)" },
        comb: { silent: "b", phonetic: "koum" },
        plumber: { silent: "b", phonetic: "pla-mır" },
        island: { silent: "s", phonetic: "ay-lınd" },
        know: { silent: "k", phonetic: "nou" },
        knee: { silent: "k", phonetic: "nii" },
        knife: { silent: "k", phonetic: "nayf" },
        knock: { silent: "k", phonetic: "nak" },
        knowledge: { silent: "k", phonetic: "na-lıc" },
        write: { silent: "w", phonetic: "rayt" },
        wrong: { silent: "w", phonetic: "rong" },
        wrap: { silent: "w", phonetic: "rep" },
        answer: { silent: "w", phonetic: "en-sır" },
        sword: { silent: "w", phonetic: "sord" },
        listen: { silent: "t", phonetic: "li-sın" },
        often: { silent: "t", phonetic: "o-fın" },
        castle: { silent: "t", phonetic: "ke-sıl" },
        fasten: { silent: "t", phonetic: "fe-sın" },
        whistle: { silent: "t", phonetic: "vi-sıl" },
        hour: { silent: "h", phonetic: "a-vır" },
        honest: { silent: "h", phonetic: "a-nıst" },
        honour: { silent: "h", phonetic: "a-nır" },
        honor: { silent: "h", phonetic: "a-nır" },
        wednesday: { silent: "d", phonetic: "venz-dey" },
        receipt: { silent: "p", phonetic: "ri-siit" },
        psychology: { silent: "p", phonetic: "say-ko-lo-ci" },
        walk: { silent: "l", phonetic: "vok" },
        talk: { silent: "l", phonetic: "tok" },
        half: { silent: "l", phonetic: "haf" },
        calm: { silent: "l", phonetic: "kam" },
        could: { silent: "l", phonetic: "kud" },
        would: { silent: "l", phonetic: "vud" },
        should: { silent: "l", phonetic: "şud" },
        foreign: { silent: "g", phonetic: "fo-rın" },
        sign: { silent: "g", phonetic: "sayn" },
        design: { silent: "g", phonetic: "di-zayn" },
        campaign: { silent: "g", phonetic: "kem-peyn" },
        autumn: { silent: "n", phonetic: "o-tım" },
        column: { silent: "n", phonetic: "ka-lım" },
        through: { silent: "gh", phonetic: "thruu" },
        though: { silent: "gh", phonetic: "dou" },
        thought: { silent: "gh", phonetic: "thot" },
        night: { silent: "gh", phonetic: "nayt" },
        light: { silent: "gh", phonetic: "layt" },
        right: { silent: "gh", phonetic: "rayt" },
        weight: { silent: "gh", phonetic: "veyt" },
        daughter: { silent: "gh", phonetic: "do-tır" },
        muscle: { silent: "c", phonetic: "ma-sıl" },
        scissors: { silent: "c", phonetic: "si-zırz" }
    };

    static escapeHtml(str) {
        return String(str || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    static normalizeKey(word) {
        return String(word || "")
            .replace(/\([^)]*\)/g, "")
            .split(/[,/]/)[0]
            .toLowerCase()
            .replace(/[^a-z]/g, "")
            .trim();
    }

    static getFalseFriend(word) {
        const key = this.normalizeKey(word);
        if (!key) return null;
        return this.FALSE_FRIENDS[key] ? { word: key, ...this.FALSE_FRIENDS[key] } : null;
    }

    static getSilentLetterInfo(word) {
        const key = this.normalizeKey(word);
        if (!key) return null;
        return this.SILENT_LETTERS[key] ? { word: key, ...this.SILENT_LETTERS[key] } : null;
    }

    /**
     * Bir kelime veya cümle için Türkçe konuşanlara özel telaffuz ipuçlarını çıkarır.
     * evaluatedWords verilmişse öncelikle hatalı/atlanan kelimelere odaklanır.
     */
    static analyzePronunciation(evaluatedWords = [], targetSentence = "") {
        const tips = [];
        let focusWords = [];

        if (Array.isArray(evaluatedWords) && evaluatedWords.length > 0) {
            focusWords = evaluatedWords
                .filter(w => w && w.status !== "correct")
                .map(w => ({ raw: w.original, clean: this.normalizeKey(w.original), spoken: this.normalizeKey(w.spoken) }));
        }

        // Eğer önizleme modundaysak (veya tüm kelimeler doğruysa) cümledeki potansiyel tuzakları tara
        const isPreview = !evaluatedWords || evaluatedWords.length === 0;
        if (focusWords.length === 0 && targetSentence) {
            focusWords = String(targetSentence)
                .split(/\s+/)
                .map(w => ({ raw: w.replace(/[.,!?;:"']/g, ""), clean: this.normalizeKey(w), spoken: "" }))
                .filter(x => x.clean.length >= 2);
        }

        const uniqueClean = new Set();
        const thWords = [];
        const wWords = [];
        const silentHits = [];
        const sClusterWords = [];
        const suffixWords = [];

        for (const item of focusWords) {
            if (!item.clean || uniqueClean.has(item.clean)) continue;
            uniqueClean.add(item.clean);

            // 1. Sessiz harf kontrolü
            const silent = this.SILENT_LETTERS[item.clean];
            if (silent) {
                silentHits.push({ word: item.raw || item.clean, ...silent });
            }

            // 2. /θ/ - /ð/ (th sesi)
            if (item.clean.includes("th") && item.clean !== "lighthouse") {
                thWords.push(item.raw || item.clean);
            }

            // 3. /w/ vs /v/ ayrımı (sessiz wr- hariç)
            if ((item.clean.startsWith("w") && !item.clean.startsWith("wr")) || item.clean === "between" || item.clean === "always") {
                wWords.push(item.raw || item.clean);
            }

            // 4. Başta s + ünsüz (st, sp, sk, sc, sm, sn, sl, sw) -> Türkçede başa 'i' ekleme tuzağı
            if (/^s[ptkcmlnw]/.test(item.clean) && !item.clean.startsWith("sh")) {
                sClusterWords.push(item.raw || item.clean);
            }

            // 5. -tion / -ture son ekleri
            if (item.clean.endsWith("tion") || item.clean.endsWith("ture")) {
                suffixWords.push(item.raw || item.clean);
            }
        }

        if (silentHits.length > 0) {
            const detail = silentHits
                .slice(0, 3)
                .map(h => `<strong>${this.escapeHtml(h.word)}</strong> → "${this.escapeHtml(h.phonetic)}" (<em>'${this.escapeHtml(h.silent)}' okunmaz</em>)`)
                .join(" • ");
            tips.push({
                category: "silent",
                icon: "🤫",
                title: "Sessiz Harf Tuzağı",
                words: silentHits.map(h => h.word),
                tip: detail
            });
        }

        if (thWords.length > 0) {
            tips.push({
                category: "th",
                icon: "👅",
                title: '"TH" Sesi (/θ/ – /ð/)',
                words: thWords.slice(0, 4),
                tip: `<strong>${this.escapeHtml(thWords.slice(0, 3).join(", "))}</strong>: Dil ucunu üst ve alt ön dişlerinin arasına hafifçe koyup hava üfle ("t", "s" veya "z" gibi sertleştirme).`
            });
        }

        if (wWords.length > 0) {
            tips.push({
                category: "w",
                icon: "👄",
                title: '"W" vs "V" Ayrımı',
                words: wWords.slice(0, 4),
                tip: `<strong>${this.escapeHtml(wWords.slice(0, 3).join(", "))}</strong>: "w" sesinde üst dişler alt dudağa DEĞMEZ; dudaklarını "u" der gibi yuvarlayıp hızlıca aç.`
            });
        }

        if (sClusterWords.length > 0) {
            tips.push({
                category: "s-cluster",
                icon: "⚡",
                title: 'Başa "i" Ekleme Tuzağı (s + ünsüz)',
                words: sClusterWords.slice(0, 4),
                tip: `<strong>${this.escapeHtml(sClusterWords.slice(0, 3).join(", "))}</strong>: Kelimenin başına "i" sesi eklemeden doğrudan tıslayan "s" ile başla (örn. <em>is-tation</em> değil, <em>s-tation</em>).`
            });
        }

        if (suffixWords.length > 0) {
            tips.push({
                category: "suffix",
                icon: "🎯",
                title: '"-tion" / "-ture" Okunuşu',
                words: suffixWords.slice(0, 3),
                tip: `<strong>${this.escapeHtml(suffixWords.slice(0, 3).join(", "))}</strong>: "-tion" eki "şın", "-ture" eki "çır" şeklinde yumuşak okunur.`
            });
        }

        return isPreview ? tips.slice(0, 2) : tips.slice(0, 3);
    }

    /**
     * Kelime kartları / Quiz / Mikro-Ders içinde gösterilecek Sahte Dost & Sessiz Harf uyarı şeridi
     */
    static renderWordCoachBanner(word) {
        const ff = this.getFalseFriend(word);
        const sl = this.getSilentLetterInfo(word);
        if (!ff && !sl) return "";

        let html = "";
        if (ff) {
            html += `
                <div class="l1-coach-banner l1-false-friend">
                    <div class="l1-coach-head">
                        <span class="l1-coach-icon">⚠️</span>
                        <strong>Sahte Dost Uyarısı (TR Tuzak):</strong>
                        <span class="l1-trap-pill">≠ ${this.escapeHtml(ff.trap)}</span>
                    </div>
                    <div class="l1-coach-body">
                        <strong>Doğrusu:</strong> ${this.escapeHtml(ff.real)}. ${this.escapeHtml(ff.tip)}
                    </div>
                </div>
            `;
        }
        if (sl) {
            html += `
                <div class="l1-coach-banner l1-pron-hint">
                    <div class="l1-coach-head">
                        <span class="l1-coach-icon">🤫</span>
                        <strong>Telaffuz İpucu:</strong>
                        <span>"${this.escapeHtml(sl.phonetic)}" — <em>'${this.escapeHtml(sl.silent)}' harfi okunmaz</em></span>
                    </div>
                </div>
            `;
        }
        return html;
    }

    /**
     * Speaking modunda analiz veya önizleme telaffuz koçu kutusu üretir
     */
    static renderPronunciationTipsHTML(tips, isPreview = false) {
        if (!Array.isArray(tips) || tips.length === 0) return "";
        const heading = isPreview
            ? "🗣️ Telaffuz Koçu (Okumadan Önce Dikkat)"
            : "🗣️ Türkçe Telaffuz Koçu (Geliştirme İpuçları)";
        const itemsHtml = tips.map(t => `
            <div class="l1-tip-item">
                <span class="l1-tip-emoji">${t.icon}</span>
                <div class="l1-tip-content">
                    <div class="l1-tip-title">${this.escapeHtml(t.title)}</div>
                    <div class="l1-tip-desc">${t.tip}</div>
                </div>
            </div>
        `).join("");

        return `
            <div class="l1-coach-card ${isPreview ? "is-preview" : "is-feedback"}">
                <div class="l1-coach-card-title">${heading}</div>
                <div class="l1-tip-list">${itemsHtml}</div>
            </div>
        `;
    }

    /**
     * Araçlar menüsünden açılan tam Sahte Dost & Telaffuz Tuzakları Rehberi Modalı
     */
    static openCoachModal() {
        if (typeof playSound === "function") playSound("click");
        const modal = document.getElementById("l1CoachModal");
        if (!modal) return;
        this.renderCoachModalTab("falseFriends");
        modal.style.display = "flex";
        document.body.style.overflow = "hidden";
        const body = document.getElementById("l1CoachModalBody");
        if (body) body.scrollTop = 0;
    }

    static closeCoachModal() {
        const modal = document.getElementById("l1CoachModal");
        if (modal) modal.style.display = "none";
        document.body.style.overflow = "";
    }

    static renderCoachModalTab(tab = "falseFriends") {
        const body = document.getElementById("l1CoachModalBody");
        const btnFF = document.getElementById("l1TabFalseFriends");
        const btnPron = document.getElementById("l1TabPronTraps");
        if (!body) return;

        if (btnFF) btnFF.classList.toggle("active", tab === "falseFriends");
        if (btnPron) btnPron.classList.toggle("active", tab === "pronTraps");

        if (tab === "falseFriends") {
            const entries = Object.entries(this.FALSE_FRIENDS);
            body.innerHTML = `
                <p class="l1-modal-intro">Türkçedeki benzer kelimelerle en sık karıştırılan <strong>${entries.length} İngilizce sahte dost</strong>:</p>
                <div class="l1-modal-grid">
                    ${entries.map(([word, info]) => `
                        <div class="l1-modal-item">
                            <div class="l1-modal-item-top">
                                <span class="l1-word-en notranslate" lang="en" translate="no">${this.escapeHtml(word)}</span>
                                <button type="button" class="l1-speak-mini" onclick="pronounceWord('${this.escapeHtml(word)}')" title="Dinle">🔊</button>
                                <span class="l1-trap-pill">≠ ${this.escapeHtml(info.trap)}</span>
                            </div>
                            <div class="l1-real-meaning">✓ ${this.escapeHtml(info.real)}</div>
                            <div class="l1-item-tip">${this.escapeHtml(info.tip)}</div>
                            <div class="l1-item-example notranslate" lang="en" translate="no">"${this.escapeHtml(info.exampleEn)}"</div>
                            <div class="l1-item-example-tr">${this.escapeHtml(info.exampleTr)}</div>
                        </div>
                    `).join("")}
                </div>
            `;
        } else {
            const silentEntries = Object.entries(this.SILENT_LETTERS);
            body.innerHTML = `
                <p class="l1-modal-intro">Türkçe konuşanların İngilizcede en çok zorlandığı 4 ana telaffuz kuralı ve <strong>${silentEntries.length} sessiz harfli kelime</strong>:</p>
                <div class="l1-rule-cards">
                    <div class="l1-rule-card"><strong>👅 TH (/θ/ – /ð/):</strong> Dil ucunu ön dişlerin arasına hafifçe koyup üfle (<em>think, three, with, weather</em>).</div>
                    <div class="l1-rule-card"><strong>👄 W vs V:</strong> "W"de dişler alt dudağa değmez, dudak "u" gibi yuvarlanır (<em>went, water, world</em>).</div>
                    <div class="l1-rule-card"><strong>⚡ s + ünsüz:</strong> Başa "i" eklemeden doğrudan "s" ile başla (<em>school, station, sport, student</em>).</div>
                    <div class="l1-rule-card"><strong>🎯 -tion / -ture:</strong> "-tion" = "şın", "-ture" = "çır" (<em>station, future, nature</em>).</div>
                </div>
                <div class="l1-silent-grid">
                    ${silentEntries.map(([word, info]) => `
                        <button type="button" class="l1-silent-chip" onclick="pronounceWord('${this.escapeHtml(word)}')">
                            <span class="notranslate" lang="en" translate="no"><strong>${this.escapeHtml(word)}</strong></span>
                            <span class="l1-silent-phon">/${this.escapeHtml(info.phonetic)}/</span>
                            <span class="l1-silent-tag">-${this.escapeHtml(info.silent)}</span>
                        </button>
                    `).join("")}
                </div>
            `;
        }
    }
}

if (typeof window !== "undefined") {
    window.L1CoachService = L1CoachService;
}
if (typeof module !== "undefined" && module.exports) {
    module.exports = { L1CoachService };
}
