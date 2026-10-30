// =========================================================================
// --- SPEED MATCH ARCADE CONTROLLER (HIZLI EŞLEŞTİRME) ---
// =========================================================================

const speedMatchState = {
    pool: [],
    poolIndex: 0,
    activePairs: [], // 5 pairs currently on board
    cards: [], // 10 card items: { id, pairId, text, lang }
    firstSelected: null,
    score: 0,
    combo: 1,
    highestCombo: 1,
    matchedCount: 0,
    roundMatchedCount: 0, // 0 to 5 in current wave
    timeLeft: 60,
    timerInterval: null,
    isPlaying: false
};

/**
 * Dizi elemanlarını karıştırır (Fisher-Yates)
 */
function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

/**
 * wordDatabase içerisindeki tüm kelimeleri temizleyerek eşleştirme havuzu oluşturur
 */
function extractSpeedMatchPool() {
    const rawPool = [];
    const seen = new Set();

    if (typeof wordDatabase !== 'undefined') {
        for (const catKey in wordDatabase) {
            const sections = wordDatabase[catKey];
            for (const secKey in sections) {
                const list = sections[secKey];
                list.forEach(item => {
                    if (!item || !item.question || !item.correct_answer) return;
                    const match = item.question.match(/'([^'']+)'/);
                    const en = (match ? match[1] : item.question).trim();
                    const tr = item.correct_answer.trim();

                    if (en.length > 0 && en.length <= 22 && tr.length > 0 && tr.length <= 26) {
                        const key = `${en.toLowerCase()}:::${tr.toLowerCase()}`;
                        if (!seen.has(key)) {
                            seen.add(key);
                            rawPool.push({ en, tr });
                        }
                    }
                });
            }
        }
    }

    return shuffleArray(rawPool);
}

/**
 * Hızlı Eşleştirme Modunu Başlatır
 */
function openSpeedMatchMode() {
    playSound('click');
    switchView("active", "speedMatchView");

    // Havuzu hazırla
    speedMatchState.pool = extractSpeedMatchPool();
    speedMatchState.poolIndex = 0;

    startSpeedMatchGame();
}

/**
 * Yeni Oyun Başlatır
 */
function startSpeedMatchGame() {
    // Reset state
    clearInterval(speedMatchState.timerInterval);
    speedMatchState.score = 0;
    speedMatchState.combo = 1;
    speedMatchState.highestCombo = 1;
    speedMatchState.matchedCount = 0;
    speedMatchState.roundMatchedCount = 0;
    speedMatchState.timeLeft = 60;
    speedMatchState.isPlaying = true;
    speedMatchState.firstSelected = null;

    // Modal gizle
    const modal = document.getElementById("speedMatchModal");
    if (modal) modal.style.display = "none";

    // İlk 5 çift kelimeyi yükle ve 10 kartı oluştur
    loadNextWordSet();

    // 60 Saniyelik Sayaç Başlat
    speedMatchState.timerInterval = setInterval(() => {
        speedMatchState.timeLeft--;
        updateSpeedMatchUI();

        if (speedMatchState.timeLeft <= 0) {
            endSpeedMatchGame();
        }
    }, 1000);
}

/**
 * Havuzdan sıradaki kelime çiftini çeker
 */
function getNextWordPair() {
    if (speedMatchState.pool.length === 0) return null;
    if (speedMatchState.poolIndex >= speedMatchState.pool.length) {
        speedMatchState.poolIndex = 0; // Başa dön
        shuffleArray(speedMatchState.pool);
    }
    const item = speedMatchState.pool[speedMatchState.poolIndex++];
    return {
        pairId: 'pair_' + Math.random().toString(36).substring(2, 9),
        en: item.en,
        tr: item.tr
    };
}

/**
 * 5 yeni kelime çifti seçer ve ekrana basar
 */
function loadNextWordSet() {
    speedMatchState.roundMatchedCount = 0;
    speedMatchState.firstSelected = null;
    speedMatchState.activePairs = [];

    // Havuzdan 5 yeni çift kelime seç
    for (let i = 0; i < 5; i++) {
        const pair = getNextWordPair();
        if (pair) speedMatchState.activePairs.push(pair);
    }

    // Kartları oluştur (Sol İngilizce, Sağ Türkçe)
    buildAndRenderCards();
    updateSpeedMatchUI();
}

/**
 * 5 İngilizce (Sol) ve 5 Türkçe (Sağ) kartı DOM'a çizer (Toplam 10 Kart)
 */
function buildAndRenderCards() {
    // 5 İngilizce ve 5 Türkçe kartı ayrı ayrı listele
    const enCards = speedMatchState.activePairs.map(pair => ({
        id: 'card_en_' + Math.random().toString(36).substring(2, 9),
        pairId: pair.pairId,
        text: pair.en,
        lang: 'en'
    }));

    const trCards = speedMatchState.activePairs.map(pair => ({
        id: 'card_tr_' + Math.random().toString(36).substring(2, 9),
        pairId: pair.pairId,
        text: pair.tr,
        lang: 'tr'
    }));

    // Her iki sütunu bağımsız karıştır (Doğrudan karşılıklı gelmesinler)
    shuffleArray(enCards);
    shuffleArray(trCards);

    // Eğer şans eseri tüm satırlar doğrudan karşılıklı geldiyse ilk iki Türkçe kartın yerini değiştir
    if (enCards.length > 1 && trCards.length > 1) {
        let allParallel = true;
        for (let i = 0; i < enCards.length; i++) {
            if (enCards[i].pairId !== trCards[i].pairId) {
                allParallel = false;
                break;
            }
        }
        if (allParallel) {
            [trCards[0], trCards[1]] = [trCards[1], trCards[0]];
        }
    }

    // 2 sütunlu ızgara için sıra: [Sol EN 1, Sağ TR 1, Sol EN 2, Sağ TR 2, ...]
    const cardItems = [];
    for (let i = 0; i < 5; i++) {
        if (enCards[i]) cardItems.push(enCards[i]);
        if (trCards[i]) cardItems.push(trCards[i]);
    }

    speedMatchState.cards = cardItems;

    const gridEl = document.getElementById("speedMatchGrid");
    if (!gridEl) return;
    gridEl.innerHTML = "";

    cardItems.forEach(card => {
        const btn = document.createElement("div");
        btn.id = card.id;
        btn.className = `match-card spawn-in lang-${card.lang}`;
        btn.innerHTML = `
            <div class="match-card-word">${card.text}</div>
            <div class="match-card-lang-tag">${card.lang === 'en' ? 'English' : 'Türkçe'}</div>
        `;
        btn.onclick = () => onCardClicked(card);
        gridEl.appendChild(btn);
    });
}

/**
 * Karta Tıklandığında Tetiklenir
 */
function onCardClicked(card) {
    if (!speedMatchState.isPlaying) return;

    const cardEl = document.getElementById(card.id);
    if (!cardEl || cardEl.classList.contains("matched") || cardEl.classList.contains("wrong")) return;

    // Aynı karta tekrar tıklanırsa seçimi kaldır
    if (speedMatchState.firstSelected && speedMatchState.firstSelected.card.id === card.id) {
        cardEl.classList.remove("selected");
        speedMatchState.firstSelected = null;
        return;
    }

    // 1. Kart Seçimi
    if (!speedMatchState.firstSelected) {
        playSound('click');
        cardEl.classList.add("selected");
        speedMatchState.firstSelected = { card, element: cardEl };
        return;
    }

    // Kullanıcı aynı sütundan (aynı dilden) başka bir karta bastıysa: seçimi ceza vermeden yeni karta aktar
    if (speedMatchState.firstSelected.card.lang === card.lang) {
        playSound('click');
        speedMatchState.firstSelected.element.classList.remove("selected");
        cardEl.classList.add("selected");
        speedMatchState.firstSelected = { card, element: cardEl };
        return;
    }

    // 2. Kart Seçimi (Karşı dilden kart seçildi -> Eşleştirme Kontrolü)
    const first = speedMatchState.firstSelected;
    cardEl.classList.add("selected");

    // DOĞRU EŞLEŞME
    if (first.card.pairId === card.pairId) {
        playSound('correct');
        first.element.classList.remove("selected");
        cardEl.classList.remove("selected");

        first.element.classList.add("matched");
        cardEl.classList.add("matched");

        // Skor & Kombo
        const earned = 100 * speedMatchState.combo;
        speedMatchState.score += earned;
        speedMatchState.matchedCount++;
        speedMatchState.roundMatchedCount++;
        speedMatchState.combo++;
        if (speedMatchState.combo > speedMatchState.highestCombo) {
            speedMatchState.highestCombo = speedMatchState.combo;
        }

        speedMatchState.firstSelected = null;
        updateSpeedMatchUI(true);

        // Bu turdaki 5 çiftin hepsi bilindi mi?
        if (speedMatchState.roundMatchedCount >= 5) {
            // Tur tamamlandı: +3s bonus süre ekle
            speedMatchState.timeLeft = Math.min(speedMatchState.timeLeft + 3, 99);
            updateSpeedMatchUI();

            // 450ms sonra yeni 5'er kelimelik seti yükle
            setTimeout(() => {
                if (speedMatchState.isPlaying) {
                    loadNextWordSet();
                }
            }, 450);
        }
    } 
    // YANLIŞ EŞLEŞME
    else {
        playSound('incorrect');
        first.element.classList.add("wrong");
        cardEl.classList.add("wrong");

        // Kombo sıfırlanır
        speedMatchState.combo = 1;
        updateSpeedMatchUI();

        setTimeout(() => {
            first.element.classList.remove("selected", "wrong");
            cardEl.classList.remove("selected", "wrong");
        }, 450);

        speedMatchState.firstSelected = null;
    }
}

/**
 * Skor, Süre ve Kombo UI elemanlarını günceller
 */
function updateSpeedMatchUI(isComboBump = false) {
    const timerEl = document.getElementById("speedMatchTimer");
    const scoreEl = document.getElementById("speedMatchScore");
    const comboEl = document.getElementById("speedMatchCombo");
    const roundProgEl = document.getElementById("speedMatchRoundProgress");

    if (timerEl) {
        timerEl.innerText = `⏱ ${speedMatchState.timeLeft}s`;
        if (speedMatchState.timeLeft <= 10) {
            timerEl.classList.add("urgent");
        } else {
            timerEl.classList.remove("urgent");
        }
    }

    if (scoreEl) {
        scoreEl.innerText = `🏆 ${speedMatchState.score}`;
    }

    if (comboEl) {
        comboEl.innerText = `⚡ ${speedMatchState.combo}x`;
        if (isComboBump) {
            comboEl.classList.add("bump");
            setTimeout(() => comboEl.classList.remove("bump"), 250);
        }
    }

    if (roundProgEl) {
        roundProgEl.innerText = `🎯 ${speedMatchState.roundMatchedCount}/5`;
    }
}

/**
 * Süre bittiğinde oyunu sonlandırır ve modalı açar
 */
function endSpeedMatchGame() {
    clearInterval(speedMatchState.timerInterval);
    speedMatchState.isPlaying = false;
    playSound('correct');

    // En yüksek skoru yerel hafızaya kaydet
    const bestScore = parseInt(localStorage.getItem('lingofox_speed_match_best') || '0', 10);
    if (speedMatchState.score > bestScore) {
        localStorage.setItem('lingofox_speed_match_best', speedMatchState.score);
    }

    // Günlük pratik geçmişine kaydet
    if (typeof window !== 'undefined' && window.StreakService) {
        window.StreakService.recordActivity('arcade', `Hızlı Eşleştirme (${speedMatchState.score} Puan)`);
    }

    if (typeof QuestService !== 'undefined') {
        QuestService.recordProgress('arcade', 1);
    }

    // Supabase Loglama (Bağlantı varsa)
    if (typeof window !== 'undefined' && window.dbService && window.dbService.isReady()) {
        window.dbService.logPracticeAttempt({
            sentenceId: 'arcade_speed_match',
            mode: 'speed_match',
            userTranscript: `Score: ${speedMatchState.score}, Matches: ${speedMatchState.matchedCount}, MaxCombo: ${speedMatchState.highestCombo}x`,
            accuracyScore: Math.min(100, Math.round(speedMatchState.score / 20)),
            evaluatedDiff: []
        });
    }

    // Modalı doldur ve göster
    document.getElementById("smFinalScore").innerText = speedMatchState.score;
    document.getElementById("smFinalMatches").innerText = speedMatchState.matchedCount;
    document.getElementById("smFinalCombo").innerText = `${speedMatchState.highestCombo}x`;

    const modal = document.getElementById("speedMatchModal");
    if (modal) modal.style.display = "flex";
}

/**
 * Modaldan oyunu yeniden başlatır
 */
function restartSpeedMatch() {
    startSpeedMatchGame();
}

/**
 * Ana Menüye Döner
 */
function exitSpeedMatchToMenu() {
    clearInterval(speedMatchState.timerInterval);
    speedMatchState.isPlaying = false;
    const modal = document.getElementById("speedMatchModal");
    if (modal) modal.style.display = "none";
    backToMainMenu();
}

// Global Window Nesnesine Bağla
if (typeof window !== 'undefined') {
    window.speedMatchState = speedMatchState;
    window.openSpeedMatchMode = openSpeedMatchMode;
    window.startSpeedMatchGame = startSpeedMatchGame;
    window.restartSpeedMatch = restartSpeedMatch;
    window.exitSpeedMatchToMenu = exitSpeedMatchToMenu;
}
