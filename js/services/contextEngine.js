// =========================================================================
// --- CONTEXT & COLLOCATION ENGINE (BAĞLAMSAL CÜMLE & EŞDİZİM MOTORU) ---
// =========================================================================
// "Tanı -> Bağlamda Gör (Cloze) -> Üret" Mikro-Ders akışını ve dinamik cümle havuzunu besler.

class ContextEngine {
    static CURATED_CONTEXTS = {
        at: { col: "at home / at 7 o'clock", en: "We usually meet at the train station at seven.", tr: "Genellikle saat yedide tren istasyonunda buluşuruz.", level: "A1" },
        on: { col: "on Monday / on the table", en: "Your keys are on the kitchen table.", tr: "Anahtarların mutfak masasının üzerinde.", level: "A1" },
        in: { col: "in the morning / in Istanbul", en: "She drinks green tea in the morning.", tr: "Sabahları yeşil çay içer.", level: "A1" },
        to: { col: "go to work / listen to music", en: "I walk to the office every morning.", tr: "Her sabah ofise yürüyerek giderim.", level: "A1" },
        of: { col: "a cup of coffee / part of", en: "Would you like a cup of hot tea?", tr: "Bir fincan sıcak çay ister misiniz?", level: "A1" },
        for: { col: "wait for / thank you for", en: "Thank you for your help today.", tr: "Bugünkü yardımın için teşekkür ederim.", level: "A1" },
        with: { col: "agree with / live with", en: "I live with my younger brother.", tr: "Küçük kardeşimle birlikte yaşıyorum.", level: "A1" },
        from: { col: "come from / far from", en: "My closest friend comes from Izmir.", tr: "En yakın arkadaşım İzmir'den geliyor.", level: "A1" },
        by: { col: "by bus / by myself", en: "He travels to university by bus every day.", tr: "Her gün üniversiteye otobüsle gider.", level: "A1" },
        about: { col: "talk about / think about", en: "We talked about our summer plans yesterday.", tr: "Dün yaz planlarımız hakkında konuştuk.", level: "A1" },
        above: { col: "above average / above sea level", en: "The plane flew high above the clouds.", tr: "Uçak bulutların çok üzerinde uçtu.", level: "A1" },
        across: { col: "walk across / across the street", en: "There is a bakery right across the street.", tr: "Caddenin hemen karşısında bir fırın var.", level: "A1" },
        abroad: { col: "study abroad / go abroad", en: "She plans to study abroad next year.", tr: "Gelecek yıl yurt dışında okumayı planlıyor.", level: "A2" },
        will: { col: "will call / will arrive", en: "I will call you as soon as I arrive.", tr: "Varır varmaz seni arayacağım.", level: "A1" },
        would: { col: "would like / would rather", en: "I would like a glass of cold water, please.", tr: "Lütfen bir bardak soğuk su rica ediyorum.", level: "A1" },
        can: { col: "can swim / can help", en: "Can you speak English fluently?", tr: "Akıcı bir şekilde İngilizce konuşabiliyor musun?", level: "A1" },
        could: { col: "could you / could not", en: "Could you repeat that sentence slowly?", tr: "O cümleyi yavaşça tekrar edebilir misiniz?", level: "A1" },
        may: { col: "may I / may rain", en: "It may rain later this evening.", tr: "Bu akşam daha sonra yağmur yağabilir.", level: "A2" },
        might: { col: "might be / might go", en: "We might visit the museum on Sunday.", tr: "Pazar günü müzeyi ziyaret edebiliriz.", level: "A2" },
        should: { col: "should rest / should try", en: "You should drink more water during the day.", tr: "Gün içinde daha fazla su içmelisin.", level: "A1" },
        must: { col: "must finish / must wear", en: "Passengers must fasten their seatbelts.", tr: "Yolcular emniyet kemerlerini takmalıdır.", level: "A1" },
        neither: { col: "neither of / neither ... nor", en: "Neither answer was correct on the first try.", tr: "İlk denemede hiçbir cevap doğru değildi.", level: "A2" },
        hardly: { col: "hardly ever / hardly any", en: "I could hardly hear him because of the traffic.", tr: "Trafik yüzünden onu neredeyse hiç duyamadım.", level: "B1" },
        actually: { col: "actually means / actually live", en: "He looks serious, but he is actually very funny.", tr: "Ciddi görünüyor ama aslında çok komik.", level: "A2" },
        sensible: { col: "sensible decision / sensible advice", en: "Saving money every month is a sensible habit.", tr: "Her ay para biriktirmek mantıklı bir alışkanlıktır.", level: "B1" },
        depend: { col: "depend on", en: "Our picnic plans depend on the weather.", tr: "Piknik planlarımız hava durumuna bağlı.", level: "A2" },
        make: { col: "make a mistake / make a decision", en: "Everyone can make a mistake while learning.", tr: "Öğrenirken herkes hata yapabilir.", level: "A1" },
        take: { col: "take a break / take notes", en: "Let us take a short break before continuing.", tr: "Devam etmeden önce kısa bir mola verelim.", level: "A1" },
        give: { col: "give advice / give up", en: "Never give up when learning a new skill.", tr: "Yeni bir beceri öğrenirken asla vazgeçme.", level: "A1" },
        get: { col: "get ready / get better", en: "Your English will get better with daily practice.", tr: "Günlük pratikle İngilizcen daha iyi olacak.", level: "A1" },
        keep: { col: "keep going / keep a promise", en: "Please keep your voice down in the library.", tr: "Lütfen kütüphanede sesini alçak tut.", level: "A1" },
        even: { col: "even better / not even", en: "She stayed calm even during the storm.", tr: "Fırtına sırasında bile sakin kaldı.", level: "A1" },
        although: { col: "although it rained", en: "Although he was tired, he finished his homework.", tr: "Yorgun olmasına rağmen ödevini bitirdi.", level: "A2" },
        despite: { col: "despite the rain / despite difficulties", en: "They enjoyed the walk despite the cold wind.", tr: "Soğuk rüzgâra rağmen yürüyüşün tadını çıkardılar.", level: "B1" },
        however: { col: "however, we...", en: "The hotel was small; however, the staff were wonderful.", tr: "Otel küçüktü; ancak personel harikaydı.", level: "A2" },
        unless: { col: "unless you hurry", en: "We will miss the bus unless we leave now.", tr: "Şimdi çıkmazsak otobüsü kaçıracağız.", level: "B1" },
        until: { col: "wait until / until tomorrow", en: "Please wait here until I return.", tr: "Ben dönene kadar lütfen burada bekle.", level: "A1" },
        during: { col: "during the meeting / during summer", en: "Do not use your phone during the exam.", tr: "Sınav sırasında telefonunu kullanma.", level: "A1" },
        since: { col: "since 2020 / since morning", en: "I have lived in this neighborhood since 2021.", tr: "2021'den beri bu mahallede yaşıyorum.", level: "A2" },
        already: { col: "already finished / already know", en: "I have already read that book twice.", tr: "O kitabı zaten iki kez okudum.", level: "A2" },
        yet: { col: "not yet / have you ... yet", en: "She has not arrived at the airport yet.", tr: "Henüz havaalanına varmadı.", level: "A2" },
        still: { col: "still working / still remember", en: "It is midnight and he is still studying.", tr: "Gece yarısı oldu ve o hâlâ ders çalışıyor.", level: "A1" },
        receipt: { col: "keep the receipt / sales receipt", en: "Could I have a receipt for my coffee?", tr: "Kahvem için bir fiş alabilir miyim?", level: "B1" },
        eventually: { col: "eventually succeeded / eventually found", en: "With patience, you will eventually reach your goal.", tr: "Sabırla sonunda hedefine ulaşacaksın.", level: "B1" },
        library: { col: "public library / quiet library", en: "I like studying in the university library.", tr: "Üniversite kütüphanesinde ders çalışmayı severim.", level: "A1" },
        sympathetic: { col: "sympathetic listener / feel sympathetic", en: "The nurse was kind and sympathetic to every patient.", tr: "Hemşire her hastaya karşı nazik ve anlayışlıydı.", level: "B2" },
        miss: { col: "miss the bus / miss someone", en: "Hurry up or we will miss the last train.", tr: "Acele et yoksa son treni kaçıracağız.", level: "A1" },
        mean: { col: "what does it mean / mean to", en: "What does this English expression mean?", tr: "Bu İngilizce ifade ne anlama geliyor?", level: "A1" },
        accept: { col: "accept an offer / accept help", en: "She decided to accept the job offer.", tr: "İş teklifini kabul etmeye karar verdi.", level: "A2" },
        achieve: { col: "achieve a goal / achieve success", en: "Consistent effort helps you achieve big goals.", tr: "Düzenli çaba büyük hedeflere ulaşmanı sağlar.", level: "A2" },
        action: { col: "take action / action movie", en: "We need to take action before the deadline.", tr: "Son tarihten önce harekete geçmemiz gerekiyor.", level: "A1" },
        activity: { col: "daily activity / outdoor activity", en: "Cycling is my favorite weekend activity.", tr: "Bisiklet sürmek en sevdiğim hafta sonu etkinliğidir.", level: "A1" },
        advice: { col: "give advice / take advice", en: "My teacher gave me useful advice for the exam.", tr: "Öğretmenim sınav için bana faydalı tavsiyeler verdi.", level: "A1" },
        afford: { col: "can afford / afford to buy", en: "We cannot afford a new car this year.", tr: "Bu yıl yeni bir arabaya gücümüz yetmez.", level: "B1" },
        agree: { col: "agree with / agree on", en: "I completely agree with your point of view.", tr: "Bakış açına tamamen katılıyorum.", level: "A1" },
        allow: { col: "allow someone to", en: "This app allows you to practice offline.", tr: "Bu uygulama çevrimdışı pratik yapmana olanak tanır.", level: "A2" },
        answer: { col: "answer a question / correct answer", en: "Please write your answer clearly on the line.", tr: "Lütfen cevabını satıra açıkça yaz.", level: "A1" },
        appear: { col: "appear on / suddenly appear", en: "A bright rainbow appeared after the rain.", tr: "Yağmurdan sonra parlak bir gökkuşağı belirdi.", level: "A2" },
        apply: { col: "apply for a job / apply a rule", en: "He plans to apply for a scholarship in June.", tr: "Haziran ayında burs için başvurmayı planlıyor.", level: "A2" },
        approach: { col: "new approach / approach the door", en: "We need a practical approach to solve this problem.", tr: "Bu sorunu çözmek için pratik bir yaklaşıma ihtiyacımız var.", level: "B2" },
        arrange: { col: "arrange a meeting / arrange flowers", en: "Let us arrange a meeting for Friday morning.", tr: "Cuma sabahı için bir toplantı ayarlayalım.", level: "A2" },
        arrive: { col: "arrive at / arrive on time", en: "The express train will arrive at platform four.", tr: "Ekspres tren dördüncü perona varacak.", level: "A1" },
        attention: { col: "pay attention / attract attention", en: "Please pay attention to the pronunciation details.", tr: "Lütfen telaffuz detaylarına dikkat et.", level: "A2" },
        avoid: { col: "avoid mistakes / avoid traffic", en: "We left early to avoid the morning traffic.", tr: "Sabah trafiğinden kaçınmak için erken çıktık.", level: "A2" }
    };

    static _sentenceIndex = null;

    static _buildSentenceIndex() {
        if (this._sentenceIndex) return this._sentenceIndex;
        const idx = Object.create(null);
        const list = (typeof window !== "undefined" && Array.isArray(window.mockSentences))
            ? window.mockSentences
            : [];
        for (let i = 0; i < list.length; i++) {
            const s = list[i];
            if (!s || !s.english_sentence) continue;
            const tokens = s.english_sentence.toLowerCase().match(/[a-z']+/g) || [];
            for (let t = 0; t < tokens.length; t++) {
                const tok = tokens[t];
                if (tok.length >= 2 && !idx[tok]) {
                    idx[tok] = s;
                }
            }
        }
        this._sentenceIndex = idx;
        return idx;
    }

    static escapeRegExp(str) {
        return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    static makeCloze(sentenceEn, targetWord) {
        if (!sentenceEn || !targetWord) return sentenceEn || "";
        const clean = String(targetWord).replace(/\([^)]*\)/g, "").split(/[,/]/)[0].trim();
        if (!clean) return sentenceEn;
        const re = new RegExp(`\\b${this.escapeRegExp(clean)}\\b`, "i");
        if (re.test(sentenceEn)) {
            return sentenceEn.replace(re, "______");
        }
        // Try stem match (e.g. arrived / making)
        const rePrefix = new RegExp(`\\b${this.escapeRegExp(clean)}[a-z]{0,3}\\b`, "i");
        if (rePrefix.test(sentenceEn)) {
            return sentenceEn.replace(rePrefix, "______");
        }
        return sentenceEn;
    }

    /**
     * Herhangi bir Oxford kelimesi için eşdizim (collocation), bağlamsal cümle ve cloze üretir.
     */
    static getWordContext(wordObj) {
        const rawWord = (wordObj && (wordObj.word || wordObj.question)) ? String(wordObj.word || wordObj.question) : "";
        const cleanWord = rawWord.replace(/\([^)]*\)/g, "").split(/[,/]/)[0].trim();
        const key = cleanWord.toLowerCase();
        const meaning = (wordObj && (wordObj.meaning || wordObj.correct_answer)) ? String(wordObj.meaning || wordObj.correct_answer) : "";
        const shortMeaning = meaning.replace(/\([^)]*\)/g, "").split(/[,/]/)[0].trim() || meaning;
        const pos = String((wordObj && wordObj.type) || "").toLowerCase();

        // 1. Özenle hazırlanmış kürasyonlu sözlükte varsa doğrudan kullan
        if (this.CURATED_CONTEXTS[key]) {
            const c = this.CURATED_CONTEXTS[key];
            return {
                collocation: c.col,
                sentenceEn: c.en,
                sentenceTr: c.tr,
                clozeEn: this.makeCloze(c.en, cleanWord),
                isCurated: true
            };
        }

        // 2. mockSentences havuzunda bu kelimeyi içeren gerçek bir cümle varsa kullan
        const idx = this._buildSentenceIndex();
        if (idx[key]) {
            const s = idx[key];
            return {
                collocation: `"${cleanWord}" in context`,
                sentenceEn: s.english_sentence,
                sentenceTr: s.turkish_translation,
                clozeEn: this.makeCloze(s.english_sentence, cleanWord),
                isCurated: true
            };
        }

        // 3. Sözcük türüne (POS) duyarlı doğal şablon (3004 kelimenin tamamı için garanti kapsam)
        let col = `use "${cleanWord}"`;
        let en = `We often use the word ${cleanWord} in daily English.`;
        let tr = `Günlük İngilizcede "${shortMeaning}" anlamındaki bu kelimeyi sıkça kullanırız.`;

        if (pos.includes("fiil") || pos.includes("verb")) {
            col = `to ${cleanWord} / try to ${cleanWord}`;
            en = `You should try to ${cleanWord} more carefully next time.`;
            tr = `Bir dahaki sefere daha dikkatli bir şekilde "${shortMeaning}" denemelisin.`;
        } else if (pos.includes("sıfat") || pos.includes("adj")) {
            col = `very ${cleanWord} / quite ${cleanWord}`;
            en = `Everyone agreed that the idea was very ${cleanWord}.`;
            tr = `Herkes bu fikrin oldukça "${shortMeaning}" olduğu konusunda hemfikirdi.`;
        } else if (pos.includes("zarf") || pos.includes("adv")) {
            col = `act ${cleanWord} / speak ${cleanWord}`;
            en = `She handled the situation ${cleanWord} from the start.`;
            tr = `Durumu başından beri "${shortMeaning}" bir şekilde ele aldı.`;
        } else if (pos.includes("isim") || pos.includes("noun")) {
            const art = /^[aeiou]/i.test(cleanWord) ? "an" : "a";
            col = `the ${cleanWord} / ${art} ${cleanWord}`;
            en = `We discussed the ${cleanWord} during our meeting today.`;
            tr = `Bugünkü toplantımızda "${shortMeaning}" konusunu ele aldık.`;
        } else if (pos.includes("edat") || pos.includes("prep") || pos.includes("bağlaç") || pos.includes("conj")) {
            col = `${cleanWord} ...`;
            en = `Pay attention to how ${cleanWord} connects the ideas in a sentence.`;
            tr = `"${shortMeaning}" kelimesinin cümlede fikirleri nasıl bağladığına dikkat et.`;
        }

        return {
            collocation: col,
            sentenceEn: en,
            sentenceTr: tr,
            clozeEn: this.makeCloze(en, cleanWord),
            isCurated: false
        };
    }

    /**
     * Kürasyonlu bağlamsal cümleleri Dikte, Telaffuz ve Yapboz havuzuna (mockSentences) ekler.
     */
    static enrichPracticeSentences() {
        if (typeof window === "undefined" || !Array.isArray(window.mockSentences)) return 0;
        const existingLower = new Set(window.mockSentences.map(s => (s.english_sentence || "").toLowerCase().trim()));
        let added = 0;

        for (const [word, c] of Object.entries(this.CURATED_CONTEXTS)) {
            const norm = c.en.toLowerCase().trim();
            if (existingLower.has(norm)) continue;
            existingLower.add(norm);
            window.mockSentences.push({
                id: `ctx_${word}`,
                english_sentence: c.en,
                turkish_translation: c.tr,
                difficulty_level: c.level || "A2",
                source: "context_engine"
            });
            added++;
        }
        this._sentenceIndex = null;
        return added;
    }
}

if (typeof window !== "undefined") {
    window.ContextEngine = ContextEngine;
    window.addEventListener("DOMContentLoaded", () => {
        ContextEngine.enrichPracticeSentences();
    });
}
if (typeof module !== "undefined" && module.exports) {
    module.exports = { ContextEngine };
}
