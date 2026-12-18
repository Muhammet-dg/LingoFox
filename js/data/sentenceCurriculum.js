// =========================================================================
// --- LINGOFOX LEVELED SENTENCE CURRICULUM (A1 -> C1, 20 STAGES, 200 SENTENCES) ---
// Basitten zora doğru 5 CEFR seviyesi x 4 tematik bölüm x 10 doğal cümle
// =========================================================================

const SENTENCE_CURRICULUM = {
    a1: {
        label: "A1",
        title: "Başlangıç",
        desc: "Temel günlük kalıplar ve kısa cümleler",
        stages: [
            {
                id: "a1_s1",
                stage: 1,
                title: "Tanışma & Günlük Kalıplar",
                items: [
                    { en: "Hello, how are you today?", tr: "Merhaba, bugün nasılsın?" },
                    { en: "My name is Sara and I am from Turkey.", tr: "Benim adım Sara ve Türkiyeliyim." },
                    { en: "Nice to meet you.", tr: "Tanıştığımıza memnun oldum." },
                    { en: "I live in a small city.", tr: "Küçük bir şehirde yaşıyorum." },
                    { en: "Do you speak English?", tr: "İngilizce konuşuyor musun?" },
                    { en: "I speak a little English.", tr: "Biraz İngilizce konuşuyorum." },
                    { en: "Thank you very much for your help.", tr: "Yardımın için çok teşekkür ederim." },
                    { en: "Excuse me, can you repeat that?", tr: "Affedersiniz, bunu tekrar edebilir misiniz?" },
                    { en: "I am sorry, I do not understand.", tr: "Üzgünüm, anlamıyorum." },
                    { en: "Have a nice day!", tr: "İyi günler dilerim!" }
                ]
            },
            {
                id: "a1_s2",
                stage: 2,
                title: "Günlük Rutin & Zaman",
                items: [
                    { en: "I wake up at seven every morning.", tr: "Her sabah saat yedide uyanırım." },
                    { en: "She drinks tea with breakfast.", tr: "Kahvaltıda çay içer." },
                    { en: "I go to work by bus.", tr: "İşe otobüsle giderim." },
                    { en: "What time is it right now?", tr: "Şu an saat kaç?" },
                    { en: "We eat dinner at eight o'clock.", tr: "Akşam yemeğini saat sekizde yeriz." },
                    { en: "He reads a book before bed.", tr: "Yatmadan önce kitap okur." },
                    { en: "I study English for twenty minutes a day.", tr: "Günde yirmi dakika İngilizce çalışırım." },
                    { en: "On Sundays, I stay at home and relax.", tr: "Pazar günleri evde kalır ve dinlenirim." },
                    { en: "The shop opens at nine in the morning.", tr: "Dükkan sabah dokuzda açılıyor." },
                    { en: "I usually go to sleep at eleven.", tr: "Genellikle on birde uyurum." }
                ]
            },
            {
                id: "a1_s3",
                stage: 3,
                title: "Alışveriş, Yemek & Kafe",
                items: [
                    { en: "I would like a cup of coffee, please.", tr: "Lütfen bir fincan kahve rica ediyorum." },
                    { en: "How much does this shirt cost?", tr: "Bu gömleğin fiyatı ne kadar?" },
                    { en: "Can I have the bill, please?", tr: "Hesabı alabilir miyim lütfen?" },
                    { en: "This soup is very delicious.", tr: "Bu çorba çok lezzetli." },
                    { en: "Do you have a larger size?", tr: "Daha büyük bir bedeniniz var mı?" },
                    { en: "Can I pay by credit card?", tr: "Kredi kartıyla ödeyebilir miyim?" },
                    { en: "I need to buy bread and milk.", tr: "Ekmek ve süt almam gerekiyor." },
                    { en: "Water without ice, please.", tr: "Buzsuz su lütfen." },
                    { en: "This jacket is too expensive for me.", tr: "Bu ceket benim için fazla pahalı." },
                    { en: "Where can I find fresh fruit?", tr: "Taze meyveyi nerede bulabilirim?" }
                ]
            },
            {
                id: "a1_s4",
                stage: 4,
                title: "Yol Tarifi, Aile & Temel Sorular",
                items: [
                    { en: "Where is the nearest train station?", tr: "En yakın tren istasyonu nerede?" },
                    { en: "Turn left at the next corner.", tr: "Bir sonraki köşeden sola dönün." },
                    { en: "The bank is opposite the park.", tr: "Banka parkın karşısında." },
                    { en: "I have one brother and two sisters.", tr: "Bir erkek ve iki kız kardeşim var." },
                    { en: "My parents live near the sea.", tr: "Ailem denizin yakınında yaşıyor." },
                    { en: "Is it far from here?", tr: "Buradan uzak mı?" },
                    { en: "Go straight ahead for five minutes.", tr: "Beş dakika boyunca dümdüz ilerleyin." },
                    { en: "Who is that man over there?", tr: "Oradaki adam kim?" },
                    { en: "My friend works at a hospital.", tr: "Arkadaşım bir hastanede çalışıyor." },
                    { en: "What is your phone number?", tr: "Telefon numaran nedir?" }
                ]
            }
        ]
    },
    a2: {
        label: "A2",
        title: "Temel",
        desc: "Geçmiş anılar, planlar, seyahat ve günlük durumlar",
        stages: [
            {
                id: "a2_s1",
                stage: 1,
                title: "Geçmiş Zaman & Anılar",
                items: [
                    { en: "I visited my grandparents last weekend.", tr: "Geçen hafta sonu büyükanne ve büyükbabamı ziyaret ettim." },
                    { en: "We watched a great movie last night.", tr: "Dün gece harika bir film izledik." },
                    { en: "She forgot her umbrella on the train.", tr: "Şemsiyesini trende unuttu." },
                    { en: "Did you enjoy your summer holiday?", tr: "Yaz tatilinden keyif aldın mı?" },
                    { en: "I met an old friend at the café.", tr: "Kafede eski bir arkadaşımla karşılaştım." },
                    { en: "He bought a new bicycle two days ago.", tr: "İki gün önce yeni bir bisiklet aldı." },
                    { en: "We were very tired after the long walk.", tr: "Uzun yürüyüşten sonra çok yorgunduk." },
                    { en: "I did not have enough time to finish it.", tr: "Bunu bitirmek için yeterli vaktim yoktu." },
                    { en: "They moved to a bigger house last year.", tr: "Geçen yıl daha büyük bir eve taşındılar." },
                    { en: "Why did you leave the party so early?", tr: "Partiden neden bu kadar erken ayrıldın?" }
                ]
            },
            {
                id: "a2_s2",
                stage: 2,
                title: "Planlar & Gelecek",
                items: [
                    { en: "We are going to travel to Italy next month.", tr: "Gelecek ay İtalya'ya seyahat edeceğiz." },
                    { en: "I will call you as soon as I arrive.", tr: "Varır varmaz seni arayacağım." },
                    { en: "Are you free this Saturday evening?", tr: "Bu cumartesi akşamı müsait misin?" },
                    { en: "I am planning to start a new course soon.", tr: "Yakında yeni bir kursa başlamayı planlıyorum." },
                    { en: "It looks like it is going to rain soon.", tr: "Yakında yağmur yağacak gibi görünüyor." },
                    { en: "Let's meet in front of the cinema at six.", tr: "Saat altıda sinemanın önünde buluşalım." },
                    { en: "I promise I will not be late again.", tr: "Bir daha geç kalmayacağıma söz veriyorum." },
                    { en: "What are you going to do after graduation?", tr: "Mezuniyetten sonra ne yapacaksın?" },
                    { en: "We might visit the museum tomorrow afternoon.", tr: "Yarın öğleden sonra müzeyi ziyaret edebiliriz." },
                    { en: "Don't worry, everything will be fine.", tr: "Endişelenme, her şey yoluna girecek." }
                ]
            },
            {
                id: "a2_s3",
                stage: 3,
                title: "Seyahat, Otel & Ulaşım",
                items: [
                    { en: "My flight was delayed by two hours.", tr: "Uçuşum iki saat gecikti." },
                    { en: "I have a reservation under the name Demir.", tr: "Demir adına bir rezervasyonum var." },
                    { en: "Which platform does the London train leave from?", tr: "Londra treni hangi perondan kalkıyor?" },
                    { en: "Could you recommend a good local restaurant?", tr: "İyi bir yerel restoran önerebilir misiniz?" },
                    { en: "I would like a round-trip ticket to Ankara.", tr: "Ankara'ya gidiş-dönüş bileti almak istiyorum." },
                    { en: "Is breakfast included in the room price?", tr: "Kahvaltı oda fiyatına dahil mi?" },
                    { en: "We missed the last bus and took a taxi.", tr: "Son otobüsü kaçırdık ve taksiye bindik." },
                    { en: "How long does it take to get to the airport?", tr: "Havalimanına ulaşmak ne kadar sürer?" },
                    { en: "Please show your passport at the check-in desk.", tr: "Lütfen check-in masasında pasaportunuzu gösterin." },
                    { en: "My suitcase is heavier than I expected.", tr: "Bavulum beklediğimden daha ağır." }
                ]
            },
            {
                id: "a2_s4",
                stage: 4,
                title: "Sağlık, Hava & Günlük Sorunlar",
                items: [
                    { en: "I have a terrible headache today.", tr: "Bugün çok kötü bir baş ağrım var." },
                    { en: "You should drink more water and get some rest.", tr: "Daha fazla su içmeli ve biraz dinlenmelisin." },
                    { en: "My phone battery died on the way home.", tr: "Eve dönerken telefonumun şarjı bitti." },
                    { en: "The internet connection is very slow today.", tr: "İnternet bağlantısı bugün çok yavaş." },
                    { en: "Take a warm coat because it is freezing outside.", tr: "Kalın bir mont al çünkü dışarısı dondurucu soğuk." },
                    { en: "I need to make an appointment with the dentist.", tr: "Dişçiden randevu almam gerekiyor." },
                    { en: "Sorry, I accidentally sent you the wrong file.", tr: "Üzgünüm, yanlışlıkla sana hatalı dosyayı gönderdim." },
                    { en: "The washing machine stopped working this morning.", tr: "Çamaşır makinesi bu sabah çalışmayı durdurdu." },
                    { en: "It is much warmer today than yesterday.", tr: "Bugün dünden çok daha sıcak." },
                    { en: "Can you help me carry these heavy bags?", tr: "Bu ağır poşetleri taşımama yardım edebilir misin?" }
                ]
            }
        ]
    },
    b1: {
        label: "B1",
        title: "Orta",
        desc: "Deneyimler, koşullar, iş iletişimi ve bağlaçlar",
        stages: [
            {
                id: "b1_s1",
                stage: 1,
                title: "Deneyimler & Present Perfect",
                items: [
                    { en: "Have you ever tried Japanese food?", tr: "Hiç Japon yemeği denedin mi?" },
                    { en: "I have lived in this neighborhood for five years.", tr: "Beş yıldır bu mahallede yaşıyorum." },
                    { en: "She has already finished her weekly report.", tr: "Haftalık raporunu şimdiden bitirdi." },
                    { en: "We haven't decided where to go on vacation yet.", tr: "Tatile nereye gideceğimize henüz karar vermedik." },
                    { en: "This is the most interesting book I have ever read.", tr: "Bu şimdiye kadar okuduğum en ilginç kitap." },
                    { en: "He has been working as a designer since 2021.", tr: "2021'den beri tasarımcı olarak çalışıyor." },
                    { en: "I have just received an email from the manager.", tr: "Müdürden az önce bir e-posta aldım." },
                    { en: "My English has improved a lot over the last few months.", tr: "İngilizcem son birkaç ayda çok gelişti." },
                    { en: "Have you heard from Cem recently?", tr: "Son zamanlarda Cem'den haber aldın mı?" },
                    { en: "I have never seen such a beautiful sunset before.", tr: "Daha önce hiç bu kadar güzel bir gün batımı görmedim." }
                ]
            },
            {
                id: "b1_s2",
                stage: 2,
                title: "Koşul Cümleleri & Tavsiyeler",
                items: [
                    { en: "If it rains tomorrow, we will cancel the picnic.", tr: "Yarın yağmur yağarsa pikniği iptal edeceğiz." },
                    { en: "If I were you, I would accept that job offer.", tr: "Senin yerinde olsaydım o iş teklifini kabul ederdim." },
                    { en: "You won't pass the exam unless you practice regularly.", tr: "Düzenli pratik yapmadıkça sınavı geçemezsin." },
                    { en: "If we leave now, we will avoid the rush hour traffic.", tr: "Şimdi çıkarsak yoğun saat trafiğinden kurtuluruz." },
                    { en: "What would you do if you won a million dollars?", tr: "Bir milyon dolar kazansaydın ne yapardın?" },
                    { en: "You had better back up your files before updating.", tr: "Güncelleme yapmadan önce dosyalarını yedeklesen iyi olur." },
                    { en: "If you need any assistance, please let me know.", tr: "Herhangi bir yardıma ihtiyacın olursa lütfen bana haber ver." },
                    { en: "She would travel more if she had more vacation days.", tr: "Daha fazla izin günü olsaydı daha çok seyahat ederdi." },
                    { en: "As long as you stay focused, you will achieve your goal.", tr: "Odaklandığın sürece hedefine ulaşacaksın." },
                    { en: "If I had a car, I wouldn't have to wait for the bus.", tr: "Arabam olsaydı otobüs beklemek zorunda kalmazdım." }
                ]
            },
            {
                id: "b1_s3",
                stage: 3,
                title: "İş Hayatı & İletişim",
                items: [
                    { en: "Could you send me the updated document by Friday?", tr: "Güncellenmiş belgeyi cuma gününe kadar gönderebilir misin?" },
                    { en: "We need to reschedule tomorrow's meeting to three o'clock.", tr: "Yarınki toplantıyı saat üçe ertelememiz gerekiyor." },
                    { en: "I am looking forward to hearing your feedback.", tr: "Geri bildiriminizi duymayı dört gözle bekliyorum." },
                    { en: "Thank you for getting back to me so quickly.", tr: "Bana bu kadar hızlı dönüş yaptığınız için teşekkürler." },
                    { en: "Let's go over the main points before the presentation.", tr: "Sunumdan önce ana noktaların üzerinden geçelim." },
                    { en: "I am afraid I won't be able to attend the call.", tr: "Korkarım görüşmeye katılamayacağım." },
                    { en: "Our team is currently working on a tight deadline.", tr: "Ekibimiz şu anda sıkı bir teslim tarihi üzerinde çalışıyor." },
                    { en: "Could you clarify what you mean by that?", tr: "Bununla ne demek istediğinizi netleştirebilir misiniz?" },
                    { en: "We should discuss the budget before making a final decision.", tr: "Nihai kararı vermeden önce bütçeyi görüşmeliyiz." },
                    { en: "Please feel free to reach out if you have any questions.", tr: "Herhangi bir sorunuz olursa lütfen çekinmeden ulaşın." }
                ]
            },
            {
                id: "b1_s4",
                stage: 4,
                title: "Fikir Belirtme & Sebep-Sonuç",
                items: [
                    { en: "Although he was exhausted, he finished the assignment.", tr: "Çok bitkin olmasına rağmen ödevi tamamladı." },
                    { en: "In my opinion, learning a language requires daily habit.", tr: "Bence bir dil öğrenmek günlük alışkanlık gerektirir." },
                    { en: "The match was postponed because of the heavy storm.", tr: "Maç şiddetli fırtına nedeniyle ertelendi." },
                    { en: "I completely agree with your point about time management.", tr: "Zaman yönetimi konusundaki görüşüne tamamen katılıyorum." },
                    { en: "She studied very hard so that she could win the scholarship.", tr: "Bursu kazanabilmek için çok sıkı çalıştı." },
                    { en: "On the one hand it is cheaper, but on the other hand it takes longer.", tr: "Bir yandan daha ucuz ama diğer yandan daha uzun sürüyor." },
                    { en: "I didn't realize how difficult the task was until I started.", tr: "Başlayana kadar görevin ne kadar zor olduğunu fark etmemiştim." },
                    { en: "Instead of complaining, let's focus on finding a solution.", tr: "Şikayet etmek yerine bir çözüm bulmaya odaklanalım." },
                    { en: "The restaurant was crowded; however, the service was fast.", tr: "Restoran kalabalıktı; ancak servis hızlıydı." },
                    { en: "That movie wasn't as exciting as everyone claimed.", tr: "O film herkesin iddia ettiği kadar heyecanlı değildi." }
                ]
            }
        ]
    },
    b2: {
        label: "B2",
        title: "İleri Orta",
        desc: "Edilgen yapılar, varsayımlar, tartışma ve modern konular",
        stages: [
            {
                id: "b2_s1",
                stage: 1,
                title: "Edilgen Yapılar & Resmi Dil",
                items: [
                    { en: "The new safety policy will be implemented next quarter.", tr: "Yeni güvenlik politikası gelecek çeyrekte uygulanacak." },
                    { en: "All applications must be submitted before midnight.", tr: "Tüm başvurular gece yarısından önce teslim edilmelidir." },
                    { en: "The historic bridge is currently being restored by experts.", tr: "Tarihi köprü şu anda uzmanlar tarafından restore ediliyor." },
                    { en: "Several flights have been canceled due to poor visibility.", tr: "Düşük görüş mesafesi nedeniyle birkaç uçuş iptal edildi." },
                    { en: "The suspect was arrested shortly after leaving the building.", tr: "Şüpheli binadan ayrıldıktan kısa süre sonra tutuklandı." },
                    { en: "This software is widely used across the healthcare sector.", tr: "Bu yazılım sağlık sektöründe yaygın olarak kullanılıyor." },
                    { en: "The results of the survey are expected to be announced soon.", tr: "Anket sonuçlarının yakında açıklanması bekleniyor." },
                    { en: "A significant amount of energy can be saved through insulation.", tr: "Yalıtım sayesinde önemli miktarda enerji tasarrufu sağlanabilir." },
                    { en: "The contract was signed after weeks of careful negotiation.", tr: "Sözleşme haftalar süren dikkatli müzakerelerin ardından imzalandı." },
                    { en: "Customers are advised to verify their account details.", tr: "Müşterilere hesap bilgilerini doğrulamaları tavsiye edilir." }
                ]
            },
            {
                id: "b2_s2",
                stage: 2,
                title: "Varsayımlar & Pişmanlıklar",
                items: [
                    { en: "If I had known earlier, I would have called you immediately.", tr: "Daha önce bilseydim seni hemen arardım." },
                    { en: "She wishes she had taken the opportunity to study abroad.", tr: "Keşke yurt dışında okuma fırsatını değerlendirseydim diyor." },
                    { en: "We wouldn't have missed the train if we had checked the schedule.", tr: "Saatleri kontrol etseydik treni kaçırmazdık." },
                    { en: "He must have forgotten about the meeting today.", tr: "Bugünkü toplantıyı unutmuş olmalı." },
                    { en: "You shouldn't have spent so much money on that gadget.", tr: "O cihaza bu kadar çok para harcamamalıydın." },
                    { en: "If they had invested earlier, the company would be thriving now.", tr: "Daha erken yatırım yapsalardı şirket şimdi büyüyor olurdu." },
                    { en: "She might have left her keys at the office.", tr: "Anahtarlarını ofiste bırakmış olabilir." },
                    { en: "I wish people wouldn't talk loudly during the movie.", tr: "Keşke insanlar film sırasında yüksek sesle konuşmasa." },
                    { en: "He couldn't have solved the problem without your guidance.", tr: "Senin rehberliğin olmadan bu sorunu çözemezdi." },
                    { en: "Suppose you were offered a promotion in another country, would you go?", tr: "Diyelim ki başka bir ülkede terfi teklif edildi, gider miydin?" }
                ]
            },
            {
                id: "b2_s3",
                stage: 3,
                title: "Tartışma & Gelişmiş Bağlaçlar",
                items: [
                    { en: "Despite the heavy traffic, we managed to arrive on time.", tr: "Yoğun trafiğe rağmen zamanında varmayı başardık." },
                    { en: "Whereas print media is declining, digital platforms are booming.", tr: "Basılı medya gerilerken dijital platformlar hızla büyüyor." },
                    { en: "Not only is the plan affordable, but it is also sustainable.", tr: "Plan sadece uygun fiyatlı değil, aynı zamanda sürdürülebilir." },
                    { en: "Regardless of the outcome, we learned valuable lessons.", tr: "Sonuç ne olursa olsun değerli dersler çıkardık." },
                    { en: "The proposal sounds promising; nevertheless, it carries some risks.", tr: "Teklif umut verici görünüyor; yine de bazı riskler taşıyor." },
                    { en: "Even though the budget was cut, the team maintained high quality.", tr: "Bütçe kesilmesine rağmen ekip yüksek kaliteyi korudu." },
                    { en: "In addition to saving time, automation reduces human error.", tr: "Zaman kazandırmasının yanı sıra otomasyon insan hatasını azaltır." },
                    { en: "Provided that everyone cooperates, we can finish ahead of schedule.", tr: "Herkes iş birliği yaptığı takdirde planlanandan önce bitirebiliriz." },
                    { en: "Rather than rushing into a choice, let's weigh all the options.", tr: "Acele bir karar vermek yerine tüm seçenekleri tartalım." },
                    { en: "The project failed not because of lack of talent, but due to poor planning.", tr: "Proje yetenek eksikliğinden değil, kötü planlamadan dolayı başarısız oldu." }
                ]
            },
            {
                id: "b2_s4",
                stage: 4,
                title: "Teknoloji, Kariyer & Modern Hayat",
                items: [
                    { en: "Remote work has fundamentally reshaped how teams collaborate.", tr: "Uzaktan çalışma ekiplerin iş birliği yapma biçimini kökten değiştirdi." },
                    { en: "Artificial intelligence is transforming industries faster than predicted.", tr: "Yapay zeka sektörleri tahmin edilenden daha hızlı dönüştürüyor." },
                    { en: "Maintaining a healthy work-life balance has become increasingly challenging.", tr: "Sağlıklı bir iş-yaşam dengesi kurmak giderek daha zor hale geldi." },
                    { en: "Users are becoming much more aware of their online privacy.", tr: "Kullanıcılar çevrimiçi gizliliklerinin çok daha fazla farkına varıyor." },
                    { en: "Continuous learning is essential to stay competitive in today's market.", tr: "Günümüz piyasasında rekabetçi kalmak için sürekli öğrenme şarttır." },
                    { en: "Social media algorithms often reinforce existing beliefs.", tr: "Sosyal medya algoritmaları genellikle mevcut inançları pekiştirir." },
                    { en: "Startups must adapt quickly when customer expectations shift.", tr: "Müşteri beklentileri değiştiğinde girişimler hızla uyum sağlamalıdır." },
                    { en: "Excessive screen time can negatively affect sleep quality.", tr: "Aşırı ekran süresi uyku kalitesini olumsuz etkileyebilir." },
                    { en: "Clear communication prevents most misunderstandings at work.", tr: "Net iletişim iş yerindeki yanlış anlamaların çoğunu önler." },
                    { en: "Investing in renewable energy is crucial for long-term stability.", tr: "Yenilenebilir enerjiye yatırım yapmak uzun vadeli istikrar için hayati önem taşır." }
                ]
            }
        ]
    },
    c1: {
        label: "C1",
        title: "İleri",
        desc: "Akademik dil, devrik yapılar, nüans ve doğal akıcılık",
        stages: [
            {
                id: "c1_s1",
                stage: 1,
                title: "Akademik & Analitik İfadeler",
                items: [
                    { en: "The study reveals a compelling correlation between sleep and memory.", tr: "Çalışma uyku ile hafıza arasında güçlü bir ilişki ortaya koyuyor." },
                    { en: "These findings challenge the long-standing assumption in the field.", tr: "Bu bulgular alandaki köklü varsayıma meydan okuyor." },
                    { en: "Further empirical research is required to substantiate this claim.", tr: "Bu iddiayı doğrulamak için daha fazla deneysel araştırma gerekiyor." },
                    { en: "The report attributes the decline primarily to shifting demographics.", tr: "Rapor düşüşü öncelikli olarak değişen demografiye bağlıyor." },
                    { en: "A nuanced approach is necessary when evaluating complex policies.", tr: "Karmaşık politikaları değerlendirirken incelikli bir yaklaşım gerekir." },
                    { en: "The discrepancy between the two datasets warrants closer inspection.", tr: "İki veri seti arasındaki tutarsızlık daha yakından incelenmeyi gerektiriyor." },
                    { en: "Taken out of context, the remark could easily be misconstrued.", tr: "Bağlamından koparıldığında bu söz kolayca yanlış yorumlanabilir." },
                    { en: "The framework provides a coherent basis for future comparison.", tr: "Bu çerçeve gelecekteki karşılaştırmalar için tutarlı bir temel sunuyor." },
                    { en: "Economic growth does not inevitably translate into social well-being.", tr: "Ekonomik büyüme kaçınılmaz olarak toplumsal refaha dönüşmez." },
                    { en: "The authors acknowledge several methodological limitations in their work.", tr: "Yazarlar çalışmalarındaki çeşitli yöntemsel kısıtlamaları kabul ediyor." }
                ]
            },
            {
                id: "c1_s2",
                stage: 2,
                title: "Devrik Yapılar & Vurgulu Cümleler",
                items: [
                    { en: "Not only did she lead the research, but she also secured funding.", tr: "Araştırmaya liderlik etmekle kalmadı, aynı zamanda fon da sağladı." },
                    { en: "Rarely have we witnessed such rapid consensus among rivals.", tr: "Rakipler arasında bu kadar hızlı bir uzlaşıya nadiren tanık olduk." },
                    { en: "Never before had the city experienced a winter this severe.", tr: "Şehir daha önce hiç bu kadar sert bir kış yaşamamıştı." },
                    { en: "Only after reviewing the logs did they uncover the root cause.", tr: "Kayıtları inceledikten sonra ancak temel nedeni ortaya çıkardılar." },
                    { en: "Little did he realize how profoundly that decision would shape his life.", tr: "O kararın hayatını ne kadar derinden etkileyeceğini hiç fark etmemişti." },
                    { en: "Seldom does an opportunity of this magnitude arise twice.", tr: "Bu büyüklükte bir fırsat nadiren iki kez karşına çıkar." },
                    { en: "Under no circumstances should confidential data be shared externally.", tr: "Gizli veriler hiçbir koşulda dışarıyla paylaşılmamalıdır." },
                    { en: "So persuasive was her argument that even skeptics were convinced.", tr: "Argümanı o kadar ikna ediciydi ki şüpheciler bile ikna oldu." },
                    { en: "No sooner had we launched the update than traffic doubled.", tr: "Güncellemeyi yayınlar yayınlamaz trafik iki katına çıktı." },
                    { en: "What truly sets the product apart is its effortless simplicity.", tr: "Ürünü gerçekten farklı kılan şey zahmetsiz sadeliğidir." }
                ]
            },
            {
                id: "c1_s3",
                stage: 3,
                title: "Nüans, İkna & Diplomasi",
                items: [
                    { en: "Had we anticipated the shift, we could have mitigated the impact.", tr: "Değişimi öngörseydik etkisini hafifletebilirdik." },
                    { en: "While I appreciate your perspective, I have reservations about the timeline.", tr: "Bakış açınızı takdir etmekle birlikte zaman çizelgesi konusunda çekincelerim var." },
                    { en: "Were the committee to approve the grant, production could begin in May.", tr: "Komite hibeyi onaylasa üretim mayıs ayında başlayabilir." },
                    { en: "It would be premature to draw conclusions from preliminary figures.", tr: "Ön rakamlardan sonuç çıkarmak erken olur." },
                    { en: "A compromise will only hold if both sides feel genuinely heard.", tr: "Bir uzlaşma ancak her iki taraf da gerçekten dinlendiğini hissederse kalıcı olur." },
                    { en: "Should any unforeseen obstacles emerge, we have a contingency plan.", tr: "Öngörülemeyen engeller ortaya çıkarsa bir acil durum planımız var." },
                    { en: "The proposal is commendable in principle, yet impractical in execution.", tr: "Teklif ilke olarak övgüye değer ancak uygulamada pratik değil." },
                    { en: "We must strike a delicate balance between innovation and regulation.", tr: "Yenilik ile düzenleme arasında hassas bir denge kurmalıyız." },
                    { en: "With all due respect, the current strategy overlooks key stakeholders.", tr: "Tüm saygımla belirtmeliyim ki mevcut strateji kilit paydaşları göz ardı ediyor." },
                    { en: "Transparency is indispensable for rebuilding public trust.", tr: "Kamu güvenini yeniden inşa etmek için şeffaflık vazgeçilmezdir." }
                ]
            },
            {
                id: "c1_s4",
                stage: 4,
                title: "İleri Deyimler & Doğal Akıcılık",
                items: [
                    { en: "It goes without saying that consistency outweighs occasional intensity.", tr: "İstikrarın ara sıra gösterilen yoğunluktan daha önemli olduğu tartışmasızdır." },
                    { en: "She hit the ground running on her very first week at the firm.", tr: "Şirketteki ilk haftasından itibaren hızlı bir başlangıç yaptı." },
                    { en: "Let's not jump the gun before all the facts are on the table.", tr: "Tüm gerçekler masaya konmadan acele karar vermeyelim." },
                    { en: "The new regulation turned out to be a double-edged sword.", tr: "Yeni düzenlemenin iki ucu keskin bir kılıç olduğu ortaya çıktı." },
                    { en: "He managed to read between the lines and sense their hesitation.", tr: "Satır aralarını okuyup tereddütlerini hissetmeyi başardı." },
                    { en: "Cutting corners now will only cost us more in the long run.", tr: "Şimdi işten kaçmak uzun vadede bize daha pahalıya mal olacaktır." },
                    { en: "After months of stalemate, both teams finally saw eye to eye.", tr: "Aylar süren çıkmazın ardından iki ekip nihayet aynı fikirde buluştu." },
                    { en: "The sudden market rebound caught even seasoned analysts off guard.", tr: "Ani piyasa toparlanması deneyimli analistleri bile hazırlıksız yakaladı." },
                    { en: "By and large, the transition went far more smoothly than expected.", tr: "Genel olarak geçiş süreci beklenenden çok daha sorunsuz ilerledi." },
                    { en: "Stepping out of your comfort zone is where real growth begins.", tr: "Konfor alanının dışına çıkmak gerçek gelişimin başladığı yerdir." }
                ]
            }
        ]
    }
};

if (typeof window !== 'undefined') {
    window.SENTENCE_CURRICULUM = SENTENCE_CURRICULUM;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SENTENCE_CURRICULUM };
}
