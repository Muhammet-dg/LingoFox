// =========================================================================
// --- CURATED CEFR (A1 - C1) SENTENCES FOR DICTATION, SPEAKING & SCRAMBLE ---
// =========================================================================

const mockSentences = [
    // =====================================================================
    // --- A1 LEVEL (20 Temel Günlük İletişim Cümlesi) ---
    // =====================================================================
    {
        id: "sent_a1_1",
        english_sentence: "Good morning, how are you today?",
        turkish_translation: "Günaydın, bugün nasılsın?",
        difficulty_level: "A1"
    },
    {
        id: "sent_a1_2",
        english_sentence: "I would like a cup of coffee, please.",
        turkish_translation: "Lütfen bir fincan kahve rica ediyorum.",
        difficulty_level: "A1"
    },
    {
        id: "sent_a1_3",
        english_sentence: "Where is the nearest train station?",
        turkish_translation: "En yakın tren istasyonu nerede?",
        difficulty_level: "A1"
    },
    {
        id: "sent_a1_4",
        english_sentence: "Nice to meet you, my name is Alex.",
        turkish_translation: "Tanıştığımıza memnun oldum, benim adım Alex.",
        difficulty_level: "A1"
    },
    {
        id: "sent_a1_5",
        english_sentence: "What time does the supermarket close tonight?",
        turkish_translation: "Süpermarket bu akşam saat kaçta kapanıyor?",
        difficulty_level: "A1"
    },
    {
        id: "sent_a1_6",
        english_sentence: "My brother lives in a small apartment near the park.",
        turkish_translation: "Erkek kardeşim parkın yakınında küçük bir dairede yaşıyor.",
        difficulty_level: "A1"
    },
    {
        id: "sent_a1_7",
        english_sentence: "Can we have the menu and two glasses of water?",
        turkish_translation: "Menüyü ve iki bardak su alabilir miyiz?",
        difficulty_level: "A1"
    },
    {
        id: "sent_a1_8",
        english_sentence: "She usually walks to work every morning.",
        turkish_translation: "O genellikle her sabah işe yürüyerek gider.",
        difficulty_level: "A1"
    },
    {
        id: "sent_a1_9",
        english_sentence: "Excuse me, how much does this blue jacket cost?",
        turkish_translation: "Affedersiniz, bu mavi ceketin fiyatı ne kadar?",
        difficulty_level: "A1"
    },
    {
        id: "sent_a1_10",
        english_sentence: "They always eat breakfast together at eight o'clock.",
        turkish_translation: "Her zaman saat sekizde birlikte kahvaltı yaparlar.",
        difficulty_level: "A1"
    },
    {
        id: "sent_a1_11",
        english_sentence: "Is there a bank or a post office on this street?",
        turkish_translation: "Bu caddede bir banka veya postane var mı?",
        difficulty_level: "A1"
    },
    {
        id: "sent_a1_12",
        english_sentence: "I do not have any free time on Monday afternoon.",
        turkish_translation: "Pazartesi öğleden sonra hiç boş vaktim yok.",
        difficulty_level: "A1"
    },
    {
        id: "sent_a1_13",
        english_sentence: "Please open the window because the room is very hot.",
        turkish_translation: "Lütfen pencereyi aç çünkü oda çok sıcak.",
        difficulty_level: "A1"
    },
    {
        id: "sent_a1_14",
        english_sentence: "We watch a movie with our friends every Friday night.",
        turkish_translation: "Her cuma gecesi arkadaşlarımızla bir film izleriz.",
        difficulty_level: "A1"
    },
    {
        id: "sent_a1_15",
        english_sentence: "Can you speak more slowly so I can understand you?",
        turkish_translation: "Sizi anlayabilmem için daha yavaş konuşabilir misiniz?",
        difficulty_level: "A1"
    },
    {
        id: "sent_a1_16",
        english_sentence: "He wants to buy a new ticket for the evening bus.",
        turkish_translation: "Akşam otobüsü için yeni bir bilet satın almak istiyor.",
        difficulty_level: "A1"
    },
    {
        id: "sent_a1_17",
        english_sentence: "The children are playing football in the school garden.",
        turkish_translation: "Çocuklar okul bahçesinde futbol oynuyorlar.",
        difficulty_level: "A1"
    },
    {
        id: "sent_a1_18",
        english_sentence: "I left my keys and my phone on the kitchen table.",
        turkish_translation: "Anahtarlarımı ve telefonumu mutfak masasının üzerinde bıraktım.",
        difficulty_level: "A1"
    },
    {
        id: "sent_a1_19",
        english_sentence: "Do you prefer tea with milk or black coffee?",
        turkish_translation: "Sütlü çayı mı yoksa sade kahveyi mi tercih edersin?",
        difficulty_level: "A1"
    },
    {
        id: "sent_a1_20",
        english_sentence: "It is cold and rainy outside, so take your umbrella.",
        turkish_translation: "Dışarısı soğuk ve yağmurlu, bu yüzden şemsiyeni al.",
        difficulty_level: "A1"
    },

    // =====================================================================
    // --- A2 LEVEL (20 Günlük Yaşam & Geçmiş/Gelecek Zaman Cümlesi) ---
    // =====================================================================
    {
        id: "sent_a2_1",
        english_sentence: "She loves reading books in the quiet library.",
        turkish_translation: "Sessiz kütüphanede kitap okumayı çok sever.",
        difficulty_level: "A2"
    },
    {
        id: "sent_a2_2",
        english_sentence: "We went to the beach last weekend and had great fun.",
        turkish_translation: "Geçen hafta sonu sahile gittik ve çok eğlendik.",
        difficulty_level: "A2"
    },
    {
        id: "sent_a2_3",
        english_sentence: "Can you help me carry these heavy bags?",
        turkish_translation: "Bu ağır çantaları taşımama yardım edebilir misin?",
        difficulty_level: "A2"
    },
    {
        id: "sent_a2_4",
        english_sentence: "I have never visited that museum, but I heard it is amazing.",
        turkish_translation: "O müzeyi hiç ziyaret etmedim ama harika olduğunu duydum.",
        difficulty_level: "A2"
    },
    {
        id: "sent_a2_5",
        english_sentence: "You should wear comfortable shoes before going on a long walk.",
        turkish_translation: "Uzun bir yürüyüşe çıkmadan önce rahat ayakkabılar giymelisin.",
        difficulty_level: "A2"
    },
    {
        id: "sent_a2_6",
        english_sentence: "While I was cooking dinner, the lights suddenly went out.",
        turkish_translation: "Ben akşam yemeği pişirirken ışıklar aniden kesildi.",
        difficulty_level: "A2"
    },
    {
        id: "sent_a2_7",
        english_sentence: "Flight tickets are usually cheaper if you book them early.",
        turkish_translation: "Uçak biletlerini erken ayırtırsanız genellikle daha ucuz olur.",
        difficulty_level: "A2"
    },
    {
        id: "sent_a2_8",
        english_sentence: "He forgot to set his alarm, so he missed the morning train.",
        turkish_translation: "Alarmını kurmayı unuttu, bu yüzden sabah trenini kaçırdı.",
        difficulty_level: "A2"
    },
    {
        id: "sent_a2_9",
        english_sentence: "Could you send me the meeting details by email this afternoon?",
        turkish_translation: "Bu öğleden sonra toplantı detaylarını bana e-postayla gönderebilir misiniz?",
        difficulty_level: "A2"
    },
    {
        id: "sent_a2_10",
        english_sentence: "We are planning to rent a small car during our summer holiday.",
        turkish_translation: "Yaz tatilimiz sırasında küçük bir araba kiralamayı planlıyoruz.",
        difficulty_level: "A2"
    },
    {
        id: "sent_a2_11",
        english_sentence: "This restaurant serves fresh seafood and delicious local desserts.",
        turkish_translation: "Bu restoran taze deniz ürünleri ve lezzetli yerel tatlılar sunuyor.",
        difficulty_level: "A2"
    },
    {
        id: "sent_a2_12",
        english_sentence: "My sister is studying hard because she has an important exam.",
        turkish_translation: "Kız kardeşim sıkı çalışıyor çünkü önemli bir sınavı var.",
        difficulty_level: "A2"
    },
    {
        id: "sent_a2_13",
        english_sentence: "Remember to turn off the oven when the cake is ready.",
        turkish_translation: "Kek hazır olduğunda fırını kapatmayı unutma.",
        difficulty_level: "A2"
    },
    {
        id: "sent_a2_14",
        english_sentence: "How long does it take to get to the airport by bus?",
        turkish_translation: "Otobüsle havalimanına gitmek ne kadar sürer?",
        difficulty_level: "A2"
    },
    {
        id: "sent_a2_15",
        english_sentence: "I met an old friend from school at the shopping centre yesterday.",
        turkish_translation: "Dün alışveriş merkezinde okuldan eski bir arkadaşımla karşılaştım.",
        difficulty_level: "A2"
    },
    {
        id: "sent_a2_16",
        english_sentence: "She promised to call her parents as soon as she arrived safely.",
        turkish_translation: "Sağ salim varır varmaz ailesini aramaya söz verdi.",
        difficulty_level: "A2"
    },
    {
        id: "sent_a2_17",
        english_sentence: "Doctor advised him to drink more water and get enough sleep.",
        turkish_translation: "Doktor ona daha fazla su içmesini ve yeterince uyumasını tavsiye etti.",
        difficulty_level: "A2"
    },
    {
        id: "sent_a2_18",
        english_sentence: "There were too many people in the queue, so we waited outside.",
        turkish_translation: "Sırada çok fazla insan vardı, bu yüzden dışarıda bekledik.",
        difficulty_level: "A2"
    },
    {
        id: "sent_a2_19",
        english_sentence: "Can I borrow your charger for a few minutes, please?",
        turkish_translation: "Şarj aletini birkaç dakikalığına ödünç alabilir miyim lütfen?",
        difficulty_level: "A2"
    },
    {
        id: "sent_a2_20",
        english_sentence: "Learning five new words every day makes a big difference.",
        turkish_translation: "Her gün beş yeni kelime öğrenmek büyük bir fark yaratır.",
        difficulty_level: "A2"
    },

    // =====================================================================
    // --- B1 LEVEL (20 Orta Seviye Akıcı İfade & Bağlaç Cümlesi) ---
    // =====================================================================
    {
        id: "sent_b1_1",
        english_sentence: "Learning a new language opens many doors in life.",
        turkish_translation: "Yeni bir dil öğrenmek hayatta birçok kapı açar.",
        difficulty_level: "B1"
    },
    {
        id: "sent_b1_2",
        english_sentence: "He decided to travel around the world after graduating.",
        turkish_translation: "Mezun olduktan sonra dünyayı dolaşmaya karar verdi.",
        difficulty_level: "B1"
    },
    {
        id: "sent_b1_3",
        english_sentence: "If it rains tomorrow, we will postpone our outdoor concert.",
        turkish_translation: "Yarın yağmur yağarsa açık hava konserimizi erteleyeceğiz.",
        difficulty_level: "B1"
    },
    {
        id: "sent_b1_4",
        english_sentence: "Could you please explain this grammar rule one more time?",
        turkish_translation: "Bu dilbilgisi kuralını lütfen bir kez daha açıklayabilir misiniz?",
        difficulty_level: "B1"
    },
    {
        id: "sent_b1_5",
        english_sentence: "Although the traffic was heavy, we managed to arrive on time.",
        turkish_translation: "Trafik yoğun olmasına rağmen zamanında varmayı başardık.",
        difficulty_level: "B1"
    },
    {
        id: "sent_b1_6",
        english_sentence: "Regular exercise not only improves health but also reduces stress.",
        turkish_translation: "Düzenli egzersiz sadece sağlığı iyileştirmekle kalmaz, aynı zamanda stresi azaltır.",
        difficulty_level: "B1"
    },
    {
        id: "sent_b1_7",
        english_sentence: "She has worked as a software developer for more than three years.",
        turkish_translation: "Üç yıldan fazla süredir yazılım geliştirici olarak çalışıyor.",
        difficulty_level: "B1"
    },
    {
        id: "sent_b1_8",
        english_sentence: "Unless we leave right now, we are going to miss the flight.",
        turkish_translation: "Hemen şimdi çıkmadıkça uçağı kaçıracağız.",
        difficulty_level: "B1"
    },
    {
        id: "sent_b1_9",
        english_sentence: "I would rather read a printed book than stare at a screen.",
        turkish_translation: "Bir ekrana bakmaktansa basılı bir kitap okumayı tercih ederim.",
        difficulty_level: "B1"
    },
    {
        id: "sent_b1_10",
        english_sentence: "Despite feeling nervous at first, he gave a confident presentation.",
        turkish_translation: "Başta gergin hissetmesine rağmen kendinden emin bir sunum yaptı.",
        difficulty_level: "B1"
    },
    {
        id: "sent_b1_11",
        english_sentence: "Customers expect fast service and honest communication from companies.",
        turkish_translation: "Müşteriler şirketlerden hızlı hizmet ve dürüst iletişim bekler.",
        difficulty_level: "B1"
    },
    {
        id: "sent_b1_12",
        english_sentence: "It is important to compare prices before making a major purchase.",
        turkish_translation: "Büyük bir satın alma yapmadan önce fiyatları karşılaştırmak önemlidir.",
        difficulty_level: "B1"
    },
    {
        id: "sent_b1_13",
        english_sentence: "We are looking for a reliable solution that everyone can agree on.",
        turkish_translation: "Herkesin üzerinde uzlaşabileceği güvenilir bir çözüm arıyoruz.",
        difficulty_level: "B1"
    },
    {
        id: "sent_b1_14",
        english_sentence: "Many people prefer working remotely because it saves travel time.",
        turkish_translation: "Birçok insan yol süresinden tasarruf sağladığı için uzaktan çalışmayı tercih ediyor.",
        difficulty_level: "B1"
    },
    {
        id: "sent_b1_15",
        english_sentence: "If I had more free time, I would learn how to play the piano.",
        turkish_translation: "Daha fazla boş vaktim olsaydı piyano çalmayı öğrenirdim.",
        difficulty_level: "B1"
    },
    {
        id: "sent_b1_16",
        english_sentence: "The documentary focuses on how climate change affects wildlife.",
        turkish_translation: "Belgesel, iklim değişikliğinin yaban hayatını nasıl etkilediğine odaklanıyor.",
        difficulty_level: "B1"
    },
    {
        id: "sent_b1_17",
        english_sentence: "Please make sure all documents are signed before Friday afternoon.",
        turkish_translation: "Lütfen cuma öğleden sonraya kadar tüm belgelerin imzalandığından emin olun.",
        difficulty_level: "B1"
    },
    {
        id: "sent_b1_18",
        english_sentence: "Making mistakes is a natural part of mastering a foreign language.",
        turkish_translation: "Hata yapmak yabancı bir dilde ustalaşmanın doğal bir parçasıdır.",
        difficulty_level: "B1"
    },
    {
        id: "sent_b1_19",
        english_sentence: "She apologized for interrupting the conversation and listened carefully.",
        turkish_translation: "Sohbeti böldüğü için özür diledi ve dikkatlice dinledi.",
        difficulty_level: "B1"
    },
    {
        id: "sent_b1_20",
        english_sentence: "Once you get used to daily practice, your vocabulary grows quickly.",
        turkish_translation: "Günlük pratiğe alıştığınızda kelime dağarcığınız hızla gelişir.",
        difficulty_level: "B1"
    },

    // =====================================================================
    // --- B2 LEVEL (20 İleri-Orta İş, Teknoloji ve Tartışma Cümlesi) ---
    // =====================================================================
    {
        id: "sent_b2_1",
        english_sentence: "Effective teamwork requires mutual trust and clear responsibilities.",
        turkish_translation: "Etkili ekip çalışması karşılıklı güven ve net sorumluluklar gerektirir.",
        difficulty_level: "B2"
    },
    {
        id: "sent_b2_2",
        english_sentence: "Had we known about the delay earlier, we would have taken another route.",
        turkish_translation: "Gecikmeyi daha erken bilseydik başka bir güzergâh kullanırdık.",
        difficulty_level: "B2"
    },
    {
        id: "sent_b2_3",
        english_sentence: "The committee rejected the proposal due to budget constraints.",
        turkish_translation: "Komite, bütçe kısıtlamaları nedeniyle teklifi reddetti.",
        difficulty_level: "B2"
    },
    {
        id: "sent_b2_4",
        english_sentence: "Artificial intelligence is transforming the way modern businesses operate.",
        turkish_translation: "Yapay zekâ, modern işletmelerin çalışma biçimini dönüştürüyor.",
        difficulty_level: "B2"
    },
    {
        id: "sent_b2_5",
        english_sentence: "Researchers discovered a significant link between sleep quality and memory.",
        turkish_translation: "Araştırmacılar uyku kalitesi ile hafıza arasında önemli bir bağlantı keşfetti.",
        difficulty_level: "B2"
    },
    {
        id: "sent_b2_6",
        english_sentence: "Regardless of the obstacles, she remained determined to achieve her goal.",
        turkish_translation: "Engellere bakılmaksızın hedefine ulaşmakta kararlı kaldı.",
        difficulty_level: "B2"
    },
    {
        id: "sent_b2_7",
        english_sentence: "Consumers are becoming increasingly aware of environmental sustainability.",
        turkish_translation: "Tüketiciler çevresel sürdürülebilirlik konusunda giderek daha bilinçli hale geliyor.",
        difficulty_level: "B2"
    },
    {
        id: "sent_b2_8",
        english_sentence: "We need to evaluate both the short-term costs and long-term benefits.",
        turkish_translation: "Hem kısa vadeli maliyetleri hem de uzun vadeli faydaları değerlendirmemiz gerekiyor.",
        difficulty_level: "B2"
    },
    {
        id: "sent_b2_9",
        english_sentence: "His explanation was so convincing that nobody questioned the decision.",
        turkish_translation: "Açıklaması o kadar ikna ediciydi ki kimse kararı sorgulamadı.",
        difficulty_level: "B2"
    },
    {
        id: "sent_b2_10",
        english_sentence: "Maintaining a healthy balance between work and personal life is essential.",
        turkish_translation: "İş ve özel yaşam arasında sağlıklı bir denge kurmak hayati önem taşır.",
        difficulty_level: "B2"
    },
    {
        id: "sent_b2_11",
        english_sentence: "The new regulations aim to protect user privacy across digital platforms.",
        turkish_translation: "Yeni düzenlemeler dijital platformlarda kullanıcı gizliliğini korumayı amaçlıyor.",
        difficulty_level: "B2"
    },
    {
        id: "sent_b2_12",
        english_sentence: "Not only did the project finish ahead of schedule, but it also saved money.",
        turkish_translation: "Proje planlanan süreden önce bitmekle kalmadı, aynı zamanda tasarruf da sağladı.",
        difficulty_level: "B2"
    },
    {
        id: "sent_b2_13",
        english_sentence: "People tend to remember words better when they encounter them in context.",
        turkish_translation: "İnsanlar kelimelerle bağlam içinde karşılaştıklarında onları daha iyi hatırlama eğilimindedir.",
        difficulty_level: "B2"
    },
    {
        id: "sent_b2_14",
        english_sentence: "The survey revealed a sharp decline in traditional newspaper readership.",
        turkish_translation: "Anket, geleneksel gazete okuyucu sayısında keskin bir düşüş ortaya koydu.",
        difficulty_level: "B2"
    },
    {
        id: "sent_b2_15",
        english_sentence: "Before jumping to conclusions, you ought to verify all the facts.",
        turkish_translation: "Peşin hüküm vermeden önce tüm gerçekleri doğrulamalısın.",
        difficulty_level: "B2"
    },
    {
        id: "sent_b2_16",
        english_sentence: "Investing in renewable energy will substantially reduce carbon emissions.",
        turkish_translation: "Yenilenebilir enerjiye yatırım yapmak karbon emisyonlarını önemli ölçüde azaltacaktır.",
        difficulty_level: "B2"
    },
    {
        id: "sent_b2_17",
        english_sentence: "She handled the unexpected crisis with remarkable calm and professionalism.",
        turkish_translation: "Beklenmedik krizi olağanüstü bir soğukkanlılık ve profesyonellikle yönetti.",
        difficulty_level: "B2"
    },
    {
        id: "sent_b2_18",
        english_sentence: "Exposure to diverse cultures broadens our perspective on global issues.",
        turkish_translation: "Farklı kültürlerle tanışmak küresel sorunlara bakış açımızı genişletir.",
        difficulty_level: "B2"
    },
    {
        id: "sent_b2_19",
        english_sentence: "It takes consistent effort to turn theoretical knowledge into practical skill.",
        turkish_translation: "Teorik bilgiyi pratik beceriye dönüştürmek istikrarlı bir çaba gerektirir.",
        difficulty_level: "B2"
    },
    {
        id: "sent_b2_20",
        english_sentence: "Provided that everyone cooperates, we can overcome this challenge easily.",
        turkish_translation: "Herkes iş birliği yaptığı takdirde bu zorluğun üstesinden kolayca gelebiliriz.",
        difficulty_level: "B2"
    },

    // =====================================================================
    // --- C1 LEVEL (20 Akademik, Analitik ve İleri Düzey Cümle) ---
    // =====================================================================
    {
        id: "sent_c1_1",
        english_sentence: "Critical thinking enables individuals to distinguish reliable evidence from bias.",
        turkish_translation: "Eleştirel düşünme, bireylerin güvenilir kanıtları önyargıdan ayırt etmesini sağlar.",
        difficulty_level: "C1"
    },
    {
        id: "sent_c1_2",
        english_sentence: "Scarcely had the lecture begun when an unexpected power outage occurred.",
        turkish_translation: "Konferans henüz başlamıştı ki beklenmedik bir elektrik kesintisi meydana geldi.",
        difficulty_level: "C1"
    },
    {
        id: "sent_c1_3",
        english_sentence: "Long-term economic stability depends heavily on transparent institutions.",
        turkish_translation: "Uzun vadeli ekonomik istikrar büyük ölçüde şeffaf kurumlara bağlıdır.",
        difficulty_level: "C1"
    },
    {
        id: "sent_c1_4",
        english_sentence: "While technological innovation boosts productivity, it raises complex ethical questions.",
        turkish_translation: "Teknolojik yenilik üretkenliği artırırken karmaşık etik soruları da beraberinde getiriyor.",
        difficulty_level: "C1"
    },
    {
        id: "sent_c1_5",
        english_sentence: "The study highlights a strong correlation between curiosity and academic achievement.",
        turkish_translation: "Araştırma, merak ile akademik başarı arasındaki güçlü ilişkiyi vurguluyor.",
        difficulty_level: "C1"
    },
    {
        id: "sent_c1_6",
        english_sentence: "Fluency in a second language stems from active production rather than passive memorization.",
        turkish_translation: "İkinci bir dilde akıcılık, pasif ezberden ziyade aktif üretimden kaynaklanır.",
        difficulty_level: "C1"
    },
    {
        id: "sent_c1_7",
        english_sentence: "Were the government to subsidize public transport, urban congestion would decline.",
        turkish_translation: "Hükümet toplu taşımayı destekleseydi kentsel trafik yoğunluğu azalırdı.",
        difficulty_level: "C1"
    },
    {
        id: "sent_c1_8",
        english_sentence: "Despite initial scepticism, the reform yielded measurable improvements within a year.",
        turkish_translation: "Başlangıçtaki şüpheciliğe rağmen reform bir yıl içinde ölçülebilir iyileşmeler sağladı.",
        difficulty_level: "C1"
    },
    {
        id: "sent_c1_9",
        english_sentence: "Ambiguous wording in a contract often leads to unnecessary legal disputes.",
        turkish_translation: "Bir sözleşmedeki muğlak ifadeler çoğu zaman gereksiz hukuki anlaşmazlıklara yol açar.",
        difficulty_level: "C1"
    },
    {
        id: "sent_c1_10",
        english_sentence: "Sustained attention has become increasingly scarce in an era of constant notifications.",
        turkish_translation: "Sürekli bildirimlerin olduğu bir çağda kesintisiz dikkat giderek nadir hale geldi.",
        difficulty_level: "C1"
    },
    {
        id: "sent_c1_11",
        english_sentence: "Only by addressing the root cause can we prevent the problem from recurring.",
        turkish_translation: "Sorunun tekrarlanmasını yalnızca temel nedeni ele alarak önleyebiliriz.",
        difficulty_level: "C1"
    },
    {
        id: "sent_c1_12",
        english_sentence: "Scientific consensus evolves gradually as independent researchers replicate findings.",
        turkish_translation: "Bağımsız araştırmacılar bulguları doğruladıkça bilimsel uzlaşı kademeli olarak gelişir.",
        difficulty_level: "C1"
    },
    {
        id: "sent_c1_13",
        english_sentence: "Her ability to articulate complex concepts clearly earned widespread respect.",
        turkish_translation: "Karmaşık kavramları net biçimde ifade edebilme yeteneği geniş çapta saygı kazandı.",
        difficulty_level: "C1"
    },
    {
        id: "sent_c1_14",
        english_sentence: "Overlooking subtle cultural nuances can easily cause misunderstandings in negotiations.",
        turkish_translation: "İnce kültürel nüansları gözden kaçırmak müzakerelerde kolayca yanlış anlaşılmalara yol açabilir.",
        difficulty_level: "C1"
    },
    {
        id: "sent_c1_15",
        english_sentence: "Never before have ordinary citizens had such immediate access to global knowledge.",
        turkish_translation: "Sıradan vatandaşlar küresel bilgiye daha önce hiç bu kadar anında erişememişti.",
        difficulty_level: "C1"
    },
    {
        id: "sent_c1_16",
        english_sentence: "Constructive feedback fosters growth, whereas harsh criticism undermines confidence.",
        turkish_translation: "Yapıcı geri bildirim gelişimi desteklerken, yıkıcı eleştiri özgüveni zedeler.",
        difficulty_level: "C1"
    },
    {
        id: "sent_c1_17",
        english_sentence: "The author draws a compelling parallel between historical empires and modern corporations.",
        turkish_translation: "Yazar, tarihî imparatorluklar ile modern şirketler arasında çarpıcı bir paralellik kuruyor.",
        difficulty_level: "C1"
    },
    {
        id: "sent_c1_18",
        english_sentence: "Adapting swiftly to unforeseen circumstances is a hallmark of resilient leadership.",
        turkish_translation: "Öngörülemeyen koşullara hızla uyum sağlamak dirençli liderliğin ayırt edici özelliğidir.",
        difficulty_level: "C1"
    },
    {
        id: "sent_c1_19",
        english_sentence: "Far from simplifying our lives, excessive choice frequently triggers decision fatigue.",
        turkish_translation: "Aşırı seçenek hayatımızı kolaylaştırmak şöyle dursun, sıklıkla karar yorgunluğunu tetikler.",
        difficulty_level: "C1"
    },
    {
        id: "sent_c1_20",
        english_sentence: "Mastery of any discipline ultimately rests upon deliberate and consistent practice.",
        turkish_translation: "Herhangi bir alanda ustalık nihayetinde bilinçli ve istikrarlı pratiğe dayanır.",
        difficulty_level: "C1"
    }
];

// Global Window & ES Module Export Compatibility
if (typeof window !== 'undefined') {
    window.mockSentences = mockSentences;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { mockSentences };
}
