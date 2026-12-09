// =========================================================================
// --- TRAP BLITZ ARCADE CONTROLLER (🔥 TUZAK AVCISI: DOĞRU MU, TUZAK MI?) ---
// =========================================================================
// Tek elle kaydırma (Swipe) veya 2 butonla oynanan 45 saniyelik refleks oyunu:
// Sahte Dostlar + TR Edat/Kalıp Tuzakları + Akıllı Kelime Eşleşmeleri

const TRAP_BLITZ_CURATED = [
    { kind: "Kalıp", prompt: "I am agree with you.", sub: "Sence bu cümle doğru mu?", isTrue: false, note: "Doğrusu: \"I agree with you\" (agree fiil, 'am' gelmez).", mistakeEn: "I agree with you", mistakeTr: "Sana katılıyorum ('am' kullanılmaz)" },
    { kind: "Edat", prompt: "Our plans depend ON the weather.", sub: "Edat kullanımı doğru mu?", isTrue: true, note: "Doğru! 'depend on' kalıbı her zaman 'on' alır." },
    { kind: "Edat", prompt: "She is married WITH a doctor.", sub: "Edat kullanımı doğru mu?", isTrue: false, note: "Doğrusu: \"married TO a doctor\" ('with' değil 'to').", mistakeEn: "married to", mistakeTr: "biriyle evli ('with' değil 'to')" },
    { kind: "Kalıp", prompt: "I have to MAKE my homework.", sub: "Fiil seçimi doğru mu?", isTrue: false, note: "Doğrusu: \"DO my homework\" (ödev için 'do' kullanılır).", mistakeEn: "do homework", mistakeTr: "ödev yapmak ('make' değil 'do')" },
    { kind: "Edat", prompt: "She is very good AT math.", sub: "Edat kullanımı doğru mu?", isTrue: true, note: "Doğru! Bir konuda iyi olmak: 'good AT'." },
    { kind: "Edat", prompt: "I am listening music right now.", sub: "Cümle yapısı doğru mu?", isTrue: false, note: "Doğrusu: \"listening TO music\" ('listen' sonrası 'to' şart).", mistakeEn: "listen to music", mistakeTr: "müzik dinlemek ('to' gerekir)" },
    { kind: "Edat", prompt: "We have a meeting ON Monday.", sub: "Zaman edatı doğru mu?", isTrue: true, note: "Doğru! Günler her zaman 'ON' edatı alır." },
    { kind: "Kalıp", prompt: "He explained ME the grammar rule.", sub: "Cümle yapısı doğru mu?", isTrue: false, note: "Doğrusu: \"explained the rule TO me\".", mistakeEn: "explain something to someone", mistakeTr: "birine bir şeyi açıklamak ('to' gerekir)" },
    { kind: "Kalıp", prompt: "I look forward TO seeing you.", sub: "Kalıp doğru mu?", isTrue: true, note: "Doğru! 'look forward to' sonrası fiil '-ing' alır." },
    { kind: "Dilbilgisi", prompt: "Everyone ARE ready for the trip.", sub: "Özne-fiil uyumu doğru mu?", isTrue: false, note: "Doğrusu: \"Everyone IS ready\" (everyone tekil fiil alır).", mistakeEn: "Everyone is ready", mistakeTr: "Herkes hazır ('is' kullanılır)" },
    { kind: "Zaman", prompt: "I have lived here SINCE 2021.", sub: "'since' kullanımı doğru mu?", isTrue: true, note: "Doğru! Başlangıç tarihi için 'since', süre için 'for' kullanılır." },
    { kind: "Edat", prompt: "I am going TO home now.", sub: "Yönelme kullanımı doğru mu?", isTrue: false, note: "Doğrusu: \"going home\" ('home' önüne 'to' gelmez).", mistakeEn: "go home", mistakeTr: "eve gitmek ('to' kullanılmaz)" },
    { kind: "Kalıp", prompt: "Thank you for INVITING me.", sub: "Fiil formu doğru mu?", isTrue: true, note: "Doğru! Edatlardan (for, in, at, of) sonra fiil '-ing' alır." },
    { kind: "Dilbilgisi", prompt: "She gave me some useful ADVICES.", sub: "Çoğul kullanımı doğru mu?", isTrue: false, note: "Doğrusu: \"some advice\" ('advice' sayılamaz, -s almaz).", mistakeEn: "some advice", mistakeTr: "tavsiye (sayılamaz, 'advices' olmaz)" },
    { kind: "Edat", prompt: "It depends TO the traffic.", sub: "Edat kullanımı doğru mu?", isTrue: false, note: "Doğrusu: \"depends ON the traffic\".", mistakeEn: "depend on", mistakeTr: "-e bağlı olmak ('on' alır)" },
    { kind: "Edat", prompt: "I am interested IN photography.", sub: "Edat kullanımı doğru mu?", isTrue: true, note: "Doğru! İlgi duymak: 'interested IN'." },
    { kind: "Edat", prompt: "He is afraid FROM big dogs.", sub: "Edat kullanımı doğru mu?", isTrue: false, note: "Doğrusu: \"afraid OF dogs\" ('from' Türkçe düşünme tuzağı!).", mistakeEn: "afraid of", mistakeTr: "-den korkmak ('from' değil 'of')" },
    { kind: "Kalıp", prompt: "Could you TAKE a photo of us?", sub: "Fiil seçimi doğru mu?", isTrue: true, note: "Doğru! Fotoğraf çekmek: 'take a photo'." },
    { kind: "Kalıp", prompt: "Everyone can MAKE a mistake.", sub: "Fiil seçimi doğru mu?", isTrue: true, note: "Doğru! Hata yapmak: 'make a mistake'." },
    { kind: "Edat", prompt: "We arrived TO Istanbul at noon.", sub: "Edat kullanımı doğru mu?", isTrue: false, note: "Doğrusu: \"arrived IN Istanbul\" (şehirler 'in', mekanlar 'at').", mistakeEn: "arrive in / at", mistakeTr: "varmak ('to' değil 'in/at')" },
    { kind: "Kalıp", prompt: "I have 24 years old.", sub: "Yaş söyleme kalıbı doğru mu?", isTrue: false, note: "Doğrusu: \"I AM 24 years old\" ('have' değil 'am').", mistakeEn: "I am ... years old", mistakeTr: "... yaşındayım ('have' değil 'am')" },
    { kind: "Kalıp", prompt: "He suggested GOING to the cinema.", sub: "Fiil formu doğru mu?", isTrue: true, note: "Doğru! 'suggest' sonrası fiil '-ing' alır." },
    { kind: "Dilbilgisi", prompt: "I must TO finish this today.", sub: "Modal kullanımı doğru mu?", isTrue: false, note: "Doğrusu: \"I must finish\" (must/can/should sonrası 'to' gelmez).", mistakeEn: "must finish", mistakeTr: "bitirmeliyim ('must' sonrası 'to' gelmez)" },
    { kind: "Edat", prompt: "We discussed ABOUT the project.", sub: "Edat kullanımı doğru mu?", isTrue: false, note: "Doğrusu: \"discussed the project\" ('discuss' 'about' almaz).", mistakeEn: "discuss something", mistakeTr: "bir şeyi tartışmak ('about' almaz)" },
    { kind: "Edat", prompt: "I prefer green tea TO coffee.", sub: "Karşılaştırma kalıbı doğru mu?", isTrue: true, note: "Doğru! Tercih karşılaştırması: 'prefer A TO B'." },
    { kind: "Edat", prompt: "She is waiting FOR the bus.", sub: "Edat kullanımı doğru mu?", isTrue: true, note: "Doğru! Birini/bir şeyi beklemek: 'wait FOR'." },
    { kind: "Dilbilgisi", prompt: "I didn't WENT to work yesterday.", sub: "Geçmiş zaman yapısı doğru mu?", isTrue: false, note: "Doğrusu: \"I didn't GO\" ('didn't' sonrası fiil yalın olur).", mistakeEn: "didn't go", mistakeTr: "gitmedim ('didn't' sonrası yalın fiil)" },
    { kind: "Kalıp", prompt: "Could you DO me a favor?", sub: "Fiil seçimi doğru mu?", isTrue: true, note: "Doğru! İyilik yapmak: 'do a favor'." },
    { kind: "Edat", prompt: "I am bored FROM this movie.", sub: "Edat kullanımı doğru mu?", isTrue: false, note: "Doğrusu: \"bored WITH / OF this movie\".", mistakeEn: "bored with", mistakeTr: "-den sıkılmak ('from' değil 'with')" },
    { kind: "Kalıp", prompt: "Let's MAKE a decision quickly.", sub: "Fiil seçimi doğru mu?", isTrue: true, note: "Doğru! Karar vermek: 'make a decision'." }
];

const trapBlitzState = {
    deck: [],
    index: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    correct: 0,
    wrong: 0,
    timeLeft: 45,
    timerId: null,
    isPlaying: false,
    isPausedForFeedback: false,
    currentCard: null,
    keyHandler: null
};

function buildTrapBlitzDeck() {
    const cards = [];

    // 1. Kürasyonlu Edat / Kalıp / TR-Düşünme Tuzakları
    TRAP_BLITZ_CURATED.forEach(item => cards.push({ ...item }));

    // 2. L1CoachService Sahte Dostlar (hem tuzak hem doğru versiyonları)
    if (typeof L1CoachService !== "undefined" && L1CoachService.FALSE_FRIENDS) {
        const entries = Object.entries(L1CoachService.FALSE_FRIENDS);
        entries.forEach(([word, info], idx) => {
            const makeTrap = idx % 2 === 0;
            if (makeTrap) {
                cards.push({
                    kind: "Sahte Dost",
                    prompt: `${word}  =  ${info.trap}`,
                    sub: "Bu çeviri doğru mu, yoksa tuzak mı?",
                    isTrue: false,
                    note: `Tuzak! '${word}' = "${info.real}". ${info.tip}`,
                    mistakeEn: word,
                    mistakeTr: info.real
                });
            } else {
                cards.push({
                    kind: "Sahte Dost",
                    prompt: `${word}  =  ${info.real}`,
                    sub: "Bu çeviri doğru mu, yoksa tuzak mı?",
                    isTrue: true,
                    note: `Doğru! '${word}' = "${info.real}" (≠ ${info.trap}).`
                });
            }
        });
    }

    // 3. Akıllı Kelime Eşleşmeleri (SRS + vocabularyList)
    let rawList = (typeof window !== "undefined" && Array.isArray(window.vocabularyList)) ? window.vocabularyList : [];
    if (typeof SRSService !== "undefined" && typeof SRSService.getSmartArcadePool === "function" && rawList.length > 0) {
        rawList = SRSService.getSmartArcadePool(rawList).combined;
    }

    const cleanSample = rawList
        .filter(w => w && w.word && w.meaning && w.word.length <= 16)
        .slice(0, 120);

    for (let i = 0; i < Math.min(36, cleanSample.length); i++) {
        const item = cleanSample[i];
        const en = item.word.replace(/\([^)]*\)/g, "").split(",")[0].trim();
        const tr = item.meaning.replace(/\([^)]*\)/g, "").split(/[,/]/)[0].trim();
        if (!en || !tr) continue;

        if (i % 2 === 0) {
            cards.push({
                kind: `Kelime • ${item.level || "A1"}`,
                prompt: `${en}  =  ${tr}`,
                sub: "Kelime ve Türkçe anlamı doğru eşleşmiş mi?",
                isTrue: true,
                note: `Doğru! '${en}' = "${tr}".`
            });
        } else {
            const decoy = cleanSample[(i + 7) % cleanSample.length];
            const decoyTr = decoy.meaning.replace(/\([^)]*\)/g, "").split(/[,/]/)[0].trim();
            if (decoyTr && decoyTr.toLowerCase() !== tr.toLowerCase()) {
                cards.push({
                    kind: `Kelime • ${item.level || "A1"}`,
                    prompt: `${en}  =  ${decoyTr}`,
                    sub: "Kelime ve Türkçe anlamı doğru eşleşmiş mi?",
                    isTrue: false,
                    note: `Tuzak! '${en}' kelimesinin doğrusu: "${tr}".`,
                    mistakeEn: en,
                    mistakeTr: tr
                });
            }
        }
    }

    // Fisher-Yates karıştırma
    for (let i = cards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    return cards;
}

function openTrapBlitzMode() {
    if (typeof playSound === "function") playSound("click");
    switchView("active", "trapBlitzView");
    setupTrapBlitzInteractions();
    startTrapBlitzGame();
}

function setupTrapBlitzInteractions() {
    // Klavye kısayolları (Sol Ok = Tuzak, Sağ Ok = Doğru)
    if (!trapBlitzState.keyHandler && typeof document !== "undefined") {
        trapBlitzState.keyHandler = (e) => {
            if (!trapBlitzState.isPlaying || trapBlitzState.isPausedForFeedback) return;
            const view = document.getElementById("trapBlitzView");
            if (!view || !view.classList.contains("active")) return;
            if (e.key === "ArrowLeft") {
                e.preventDefault();
                answerTrapBlitz(false);
            } else if (e.key === "ArrowRight") {
                e.preventDefault();
                answerTrapBlitz(true);
            }
        };
        document.addEventListener("keydown", trapBlitzState.keyHandler);
    }

    // Mobil Swipe (Sola kaydır = Tuzak, Sağa kaydır = Doğru)
    const cardEl = document.getElementById("trapBlitzCard");
    if (cardEl && !cardEl.dataset.swipeBound) {
        cardEl.dataset.swipeBound = "true";
        let startX = 0;
        let dx = 0;

        cardEl.addEventListener("touchstart", (e) => {
            if (!trapBlitzState.isPlaying || trapBlitzState.isPausedForFeedback) return;
            startX = e.touches[0].clientX;
            dx = 0;
            cardEl.style.transition = "none";
        }, { passive: true });

        cardEl.addEventListener("touchmove", (e) => {
            if (!trapBlitzState.isPlaying || trapBlitzState.isPausedForFeedback) return;
            dx = e.touches[0].clientX - startX;
            const clamped = Math.max(-120, Math.min(120, dx));
            cardEl.style.transform = `translate3d(${clamped}px, 0, 0) rotate(${clamped * 0.06}deg)`;
            cardEl.classList.toggle("swipe-hint-right", clamped > 35);
            cardEl.classList.toggle("swipe-hint-left", clamped < -35);
        }, { passive: true });

        cardEl.addEventListener("touchend", () => {
            cardEl.style.transition = "";
            cardEl.style.transform = "";
            cardEl.classList.remove("swipe-hint-right", "swipe-hint-left");
            if (!trapBlitzState.isPlaying || trapBlitzState.isPausedForFeedback) return;
            if (dx > 55) answerTrapBlitz(true);
            else if (dx < -55) answerTrapBlitz(false);
        });
    }
}

function startTrapBlitzGame() {
    clearInterval(trapBlitzState.timerId);
    trapBlitzState.deck = buildTrapBlitzDeck();
    trapBlitzState.index = 0;
    trapBlitzState.score = 0;
    trapBlitzState.combo = 0;
    trapBlitzState.bestCombo = 0;
    trapBlitzState.correct = 0;
    trapBlitzState.wrong = 0;
    trapBlitzState.timeLeft = 45;
    trapBlitzState.isPlaying = true;
    trapBlitzState.isPausedForFeedback = false;

    const modal = document.getElementById("trapBlitzModal");
    if (modal) modal.style.display = "none";

    const fb = document.getElementById("trapBlitzFeedback");
    if (fb) {
        fb.style.display = "none";
        fb.innerText = "";
    }

    updateTrapBlitzHUD();
    renderNextTrapCard();

    trapBlitzState.timerId = setInterval(() => {
        if (!trapBlitzState.isPlaying || trapBlitzState.isPausedForFeedback) return;
        trapBlitzState.timeLeft--;
        updateTrapBlitzHUD();
        if (trapBlitzState.timeLeft <= 0) {
            endTrapBlitzGame();
        }
    }, 1000);
}

function updateTrapBlitzHUD() {
    const scoreEl = document.getElementById("tbScore");
    const timerEl = document.getElementById("tbTimer");
    const comboEl = document.getElementById("tbCombo");
    if (scoreEl) scoreEl.innerText = trapBlitzState.score;
    if (timerEl) {
        timerEl.innerText = `${Math.max(0, trapBlitzState.timeLeft)}s`;
        timerEl.classList.toggle("is-urgent", trapBlitzState.timeLeft <= 10);
    }
    if (comboEl) {
        const mult = Math.min(4, 1 + Math.floor(trapBlitzState.combo / 4));
        comboEl.innerText = trapBlitzState.combo > 0 ? `🔥 ${trapBlitzState.combo} (${mult}x)` : "1x";
    }
}

function renderNextTrapCard() {
    if (trapBlitzState.index >= trapBlitzState.deck.length) {
        trapBlitzState.deck = buildTrapBlitzDeck();
        trapBlitzState.index = 0;
    }

    const card = trapBlitzState.deck[trapBlitzState.index++];
    trapBlitzState.currentCard = card;

    const cardEl = document.getElementById("trapBlitzCard");
    const kindEl = document.getElementById("tbCardKind");
    const promptEl = document.getElementById("tbCardPrompt");
    const subEl = document.getElementById("tbCardSub");

    if (kindEl) kindEl.innerText = card.kind || "Tuzak Avı";
    if (promptEl) promptEl.innerText = card.prompt;
    if (subEl) subEl.innerText = card.sub || "Doğru mu, tuzak mı?";

    if (cardEl) {
        cardEl.classList.remove("card-correct-flash", "card-wrong-flash", "tb-enter");
        void cardEl.offsetWidth;
        cardEl.classList.add("tb-enter");
    }
}

function answerTrapBlitz(userSaysTrue) {
    if (!trapBlitzState.isPlaying || trapBlitzState.isPausedForFeedback || !trapBlitzState.currentCard) return;

    const card = trapBlitzState.currentCard;
    const isRight = (userSaysTrue === card.isTrue);
    const cardEl = document.getElementById("trapBlitzCard");
    const fbEl = document.getElementById("trapBlitzFeedback");

    if (isRight) {
        trapBlitzState.correct++;
        trapBlitzState.combo++;
        if (trapBlitzState.combo > trapBlitzState.bestCombo) trapBlitzState.bestCombo = trapBlitzState.combo;

        const mult = Math.min(4, 1 + Math.floor(trapBlitzState.combo / 4));
        trapBlitzState.score += 15 * mult;

        let bonusText = "";
        if (trapBlitzState.combo % 5 === 0) {
            trapBlitzState.timeLeft = Math.min(60, trapBlitzState.timeLeft + 2);
            bonusText = " • ⏱️ +2sn Bonus!";
        }

        if (typeof playSound === "function") playSound("correct");
        if (cardEl) cardEl.classList.add("card-correct-flash");
        if (fbEl) {
            fbEl.style.display = "block";
            fbEl.className = "tb-feedback is-ok";
            fbEl.innerText = `✓ ${card.note}${bonusText}`;
        }

        updateTrapBlitzHUD();
        trapBlitzState.isPausedForFeedback = true;
        setTimeout(() => {
            trapBlitzState.isPausedForFeedback = false;
            if (trapBlitzState.isPlaying) renderNextTrapCard();
        }, 480);
    } else {
        trapBlitzState.wrong++;
        trapBlitzState.combo = 0;

        if (typeof playSound === "function") playSound("incorrect");
        if (cardEl) cardEl.classList.add("card-wrong-flash");
        if (fbEl) {
            fbEl.style.display = "block";
            fbEl.className = "tb-feedback is-err";
            fbEl.innerText = `✕ ${card.note}`;
        }

        if (card.mistakeEn && typeof MistakeService !== "undefined") {
            MistakeService.recordMistake(card.mistakeEn, card.mistakeTr || card.note, "arcade");
        }

        updateTrapBlitzHUD();
        // Yanlış cevapta zamanı 1.45 sn dondurup öğretici notu okut
        trapBlitzState.isPausedForFeedback = true;
        setTimeout(() => {
            trapBlitzState.isPausedForFeedback = false;
            if (trapBlitzState.isPlaying) renderNextTrapCard();
        }, 1450);
    }
}

function endTrapBlitzGame() {
    trapBlitzState.isPlaying = false;
    trapBlitzState.isPausedForFeedback = false;
    clearInterval(trapBlitzState.timerId);

    const prevBest = parseInt(localStorage.getItem("lingofox_trap_blitz_best") || "0", 10);
    const best = Math.max(prevBest, trapBlitzState.score);
    try { localStorage.setItem("lingofox_trap_blitz_best", String(best)); } catch (e) {}

    const earnedXP = Math.min(45, Math.max(5, Math.round(trapBlitzState.score / 25)));
    if (typeof QuestService !== "undefined") {
        QuestService.addXP(earnedXP);
        QuestService.recordProgress("arcade", 1);
    }
    if (typeof StreakService !== "undefined" && (trapBlitzState.correct + trapBlitzState.wrong) > 0) {
        StreakService.recordActivity("arcade", `Tuzak Avcısı (${trapBlitzState.score} Puan)`);
    }

    const total = trapBlitzState.correct + trapBlitzState.wrong;
    const acc = total > 0 ? Math.round((trapBlitzState.correct / total) * 100) : 0;

    const sEl = document.getElementById("tbFinalScore");
    const cEl = document.getElementById("tbFinalCorrect");
    const bEl = document.getElementById("tbFinalBest");
    if (sEl) sEl.innerText = trapBlitzState.score;
    if (cEl) cEl.innerText = `${trapBlitzState.correct} (%${acc})`;
    if (bEl) bEl.innerText = best;

    const modal = document.getElementById("trapBlitzModal");
    if (modal) modal.style.display = "flex";
    if (typeof playSound === "function") playSound("fanfare");
}

function stopTrapBlitzGame() {
    trapBlitzState.isPlaying = false;
    trapBlitzState.isPausedForFeedback = false;
    clearInterval(trapBlitzState.timerId);
}

function exitTrapBlitzToMenu() {
    stopTrapBlitzGame();
    const modal = document.getElementById("trapBlitzModal");
    if (modal) modal.style.display = "none";
    if (typeof playSound === "function") playSound("click");
    backToMainMenu();
}

if (typeof window !== "undefined") {
    window.trapBlitzState = trapBlitzState;
    window.openTrapBlitzMode = openTrapBlitzMode;
    window.startTrapBlitzGame = startTrapBlitzGame;
    window.answerTrapBlitz = answerTrapBlitz;
    window.stopTrapBlitzGame = stopTrapBlitzGame;
    window.exitTrapBlitzToMenu = exitTrapBlitzToMenu;
}
if (typeof module !== "undefined" && module.exports) {
    module.exports = { TRAP_BLITZ_CURATED, buildTrapBlitzDeck, trapBlitzState };
}
