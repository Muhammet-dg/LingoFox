// =========================================================================
// --- FOXMAN ARCADE CONTROLLER (ADAM ASMACA & HARF TAHMİNİ) ---
// =========================================================================

const foxManState = {
    pool: [],
    poolIndex: 0,
    currentWord: null, // { en, tr }
    guessedLetters: new Set(),
    lives: 6,
    maxLives: 6,
    score: 0,
    round: 1,
    isPlaying: false
};

/**
 * 3000 Kelimelik Oxford CEFR veritabanından kolaydan zora (A1 -> A2 -> B1 -> B2 -> C1)
 * sıralanmış, tek kelimelik temiz FoxMan havuzu oluşturur.
 */
function extractFoxManPool() {
    const rawTiers = {
        A1_short: [],
        A1_rest: [],
        A2: [],
        B1: [],
        B2: [],
        C1: []
    };
    const seen = new Set();

    let rawList = [];
    if (typeof window !== 'undefined' && Array.isArray(window.vocabularyList) && window.vocabularyList.length > 0) {
        rawList = window.vocabularyList;
    } else if (typeof vocabularyList !== 'undefined' && Array.isArray(vocabularyList) && vocabularyList.length > 0) {
        rawList = vocabularyList;
    } else if (typeof wordDatabase !== 'undefined') {
        for (const catKey in wordDatabase) {
            const sections = wordDatabase[catKey];
            for (const secKey in sections) {
                const list = sections[secKey];
                list.forEach(item => {
                    if (item && item.word && item.meaning) rawList.push(item);
                });
            }
        }
    }

    const smartInfo = (typeof SRSService !== 'undefined' && typeof SRSService.getSmartArcadePool === 'function')
        ? SRSService.getSmartArcadePool(rawList)
        : null;
    const priorityWordSet = new Set(
        smartInfo ? smartInfo.priority.map(x => String(x.word || '').replace(/\([^)]*\)/g, '').split(',')[0].trim().toLowerCase()) : []
    );
    const priorityEntries = [];

    rawList.forEach(item => {
        if (!item || !item.word || !item.meaning) return;
        const en = item.word.replace(/\([^)]*\)/g, '').split(',')[0].trim();
        const tr = item.meaning.replace(/\([^)]*\)/g, '').split(/[,/]/)[0].trim();
        const level = (item.level || 'A1').toUpperCase();

        // FoxMan için tek kelimelik, sadece İngilizce harfler (A-Z), 3-10 harf arası
        if (/^[a-zA-Z]{3,10}$/.test(en) && tr.length > 0 && tr.length <= 25) {
            const key = en.toLowerCase();
            if (!seen.has(key)) {
                seen.add(key);
                const wordEntry = {
                    en: en.toUpperCase(),
                    tr: tr,
                    level: level,
                    length: en.length
                };

                if (priorityWordSet.has(key)) {
                    priorityEntries.push(wordEntry);
                } else if (level === 'A1') {
                    if (en.length <= 5) rawTiers.A1_short.push(wordEntry);
                    else rawTiers.A1_rest.push(wordEntry);
                } else if (level === 'A2') {
                    rawTiers.A2.push(wordEntry);
                } else if (level === 'B1') {
                    rawTiers.B1.push(wordEntry);
                } else if (level === 'B2') {
                    rawTiers.B2.push(wordEntry);
                } else if (level === 'C1') {
                    rawTiers.C1.push(wordEntry);
                } else {
                    rawTiers.A2.push(wordEntry);
                }
            }
        }
    });

    // Her seviyeyi kendi içinde karıştır
    const shuffle = (arr) => {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    };

    shuffle(priorityEntries);
    shuffle(rawTiers.A1_short);
    shuffle(rawTiers.A1_rest);
    shuffle(rawTiers.A2);
    shuffle(rawTiers.B1);
    shuffle(rawTiers.B2);
    shuffle(rawTiers.C1);

    // Öncelik: Kullanıcının öğrendiği/zorlandığı kelimeler -> Kolaydan Zora CEFR
    return [
        ...priorityEntries,
        ...rawTiers.A1_short,
        ...rawTiers.A1_rest,
        ...rawTiers.A2,
        ...rawTiers.B1,
        ...rawTiers.B2,
        ...rawTiers.C1
    ];
}

/**
 * FoxMan Modunu Başlatır
 */
function openFoxManMode() {
    if (typeof playSound === 'function') playSound('click');
    switchView("active", "foxManView");

    foxManState.pool = extractFoxManPool();
    foxManState.poolIndex = 0;
    foxManState.score = 0;
    foxManState.round = 1;

    startFoxManRound();
    initFoxManKeyboardListener();
}

/**
 * Yeni Bir FoxMan Turu Başlatır
 */
function startFoxManRound() {
    if (foxManState.pool.length === 0) {
        foxManState.pool = extractFoxManPool();
    }

    if (foxManState.poolIndex >= foxManState.pool.length) {
        foxManState.poolIndex = 0;
    }

    foxManState.currentWord = foxManState.pool[foxManState.poolIndex++];
    foxManState.guessedLetters = new Set();
    foxManState.lives = foxManState.maxLives;
    foxManState.isPlaying = true;

    // Modalları gizle
    const modal = document.getElementById("foxManModal");
    if (modal) modal.style.display = "none";

    renderFoxManUI();
    renderFoxManKeyboard();
    initHangmanStage();
}

/**
 * UI Bileşenlerini (Canlar, Kelime Çizgileri, İpucu) Çizer
 */
function renderFoxManUI() {
    const word = foxManState.currentWord;
    if (!word) return;

    // Skor ve Tur
    const scoreEl = document.getElementById("foxManScore");
    if (scoreEl) scoreEl.innerText = `🏆 ${foxManState.score}`;

    const roundEl = document.getElementById("foxManRound");
    if (roundEl) {
        const lvlBadge = word.level ? ` • ${word.level}` : '';
        roundEl.innerText = `Tur ${foxManState.round}${lvlBadge}`;
    }

    // Canlar (Kalpler)
    renderFoxManLives();

    // Türkçe İpucu
    const clueEl = document.getElementById("foxManClue");
    if (clueEl) {
        clueEl.innerHTML = `💡 <strong>Türkçe İpucu:</strong> ${word.tr}`;
    }

    // Kelime Çizgileri (_ _ _ _)
    renderFoxManWordSlots();
}

/**
 * Canları (Kalpleri) Günceller
 */
function renderFoxManLives() {
    const livesEl = document.getElementById("foxManLives");
    if (livesEl) {
        let heartsHtml = '';
        for (let i = 0; i < foxManState.maxLives; i++) {
            if (i < foxManState.lives) {
                heartsHtml += '<span class="foxman-heart alive">❤️</span>';
            } else {
                heartsHtml += '<span class="foxman-heart dead">🖤</span>';
            }
        }
        livesEl.innerHTML = heartsHtml;
    }
}

/**
 * Kelime Harf Yuvalarını (_ _ _ _) DOM'da Anında Günceller
 */
function renderFoxManWordSlots() {
    const word = foxManState.currentWord;
    const slotsEl = document.getElementById("foxManWordSlots");
    if (!word || !slotsEl) return;

    slotsEl.innerHTML = '';
    const letters = word.en.split('');
    letters.forEach((char) => {
        const slot = document.createElement("div");
        slot.className = "foxman-letter-slot";

        if (foxManState.guessedLetters.has(char)) {
            slot.innerText = char;
            slot.classList.add("revealed");
        } else {
            slot.innerText = "";
        }
        slotsEl.appendChild(slot);
    });
}

/**
 * Çubuk Adam (Stickman) Sahnesini Sıfırdan Başlatır (Tüm uzuvlar sağlam)
 */
function initHangmanStage() {
    const mascotContainer = document.getElementById("foxManMascot");
    if (!mascotContainer) return;

    mascotContainer.innerHTML = `
        <svg viewBox="0 0 220 180" class="stickman-stage" id="stickmanStage" xmlns="http://www.w3.org/2000/svg">
            <!-- Zemin Çizgisi -->
            <line id="smGround" x1="45" y1="162" x2="175" y2="162" class="stickman-ground"/>

            <!-- Kıvılcım / Kopma Efekt Grubu -->
            <g id="smSparks" style="pointer-events: none;"></g>

            <!-- Çubuk Adam (Stickman) Figürü -->
            <g id="stickmanFigure" class="stickman-figure">
                <!-- 1. KAFA (Head) -->
                <g id="smHead" class="sm-part sm-head">
                    <circle cx="110" cy="40" r="16" class="sm-head-circle"/>
                    <!-- Yüz İfadesi (Gözler ve Ağız) -->
                    <g id="smFace">
                        <circle id="smEyeL" cx="104" cy="38" r="2" class="sm-eye"/>
                        <circle id="smEyeR" cx="116" cy="38" r="2" class="sm-eye"/>
                        <path id="smMouth" d="M 104 46 Q 110 51 116 46" class="sm-mouth"/>
                    </g>
                    <!-- Ter Damlası (Panik modunda belirir) -->
                    <path id="smSweat" d="M 124 28 C 124 25 127 23 127 23 C 127 23 130 25 130 28 C 130 30 128 32 127 32 C 125 32 124 30 124 28 Z" class="sm-sweat" style="display: none;"/>
                </g>

                <!-- 2. GÖVDE (Body) -->
                <g id="smBody" class="sm-part sm-body">
                    <line x1="110" y1="56" x2="110" y2="110" class="sm-limb"/>
                </g>

                <!-- 3. SOL KOL (Left Arm) -->
                <g id="smArmLeft" class="sm-part sm-arm-left">
                    <line x1="110" y1="72" x2="80" y2="96" class="sm-limb"/>
                    <circle cx="79" cy="97" r="2.5" class="sm-joint"/>
                </g>

                <!-- 4. SAĞ KOL (Right Arm) -->
                <g id="smArmRight" class="sm-part sm-arm-right">
                    <line x1="110" y1="72" x2="140" y2="96" class="sm-limb"/>
                    <circle cx="141" cy="97" r="2.5" class="sm-joint"/>
                </g>

                <!-- 5. SOL BACAK (Left Leg) -->
                <g id="smLegLeft" class="sm-part sm-leg-left">
                    <line x1="110" y1="110" x2="88" y2="155" class="sm-limb"/>
                    <circle cx="87" cy="156" r="2.5" class="sm-joint"/>
                </g>

                <!-- 6. SAĞ BACAK (Right Leg) -->
                <g id="smLegRight" class="sm-part sm-leg-right">
                    <line x1="110" y1="110" x2="132" y2="155" class="sm-limb"/>
                    <circle cx="133" cy="156" r="2.5" class="sm-joint"/>
                </g>
            </g>
        </svg>
    `;
}

/**
 * Yanlış Tahminde Çubuk Adamın Uzvunu Koparma Animasyonu
 * 1. Hata: Sağ Bacak kopar
 * 2. Hata: Sol Bacak kopar
 * 3. Hata: Sağ Kol kopar
 * 4. Hata: Sol Kol kopar
 * 5. Hata: Gövde kopar -> SADECE KAFASI KALIR
 * 6. Hata: Canlar biter -> Kafa yere düşer (Game Over)
 */
function applyHangmanMistake(mistakeNum) {
    if (mistakeNum < 1 || mistakeNum > 6) return;

    // Figürü hafifçe sars
    const figure = document.getElementById("stickmanFigure");
    if (figure) {
        figure.classList.remove("hit-shake");
        void figure.offsetWidth;
        figure.classList.add("hit-shake");
    }

    const face = document.getElementById("smFace");

    // 1. HATA: Sağ Bacak Kopar
    if (mistakeNum === 1) {
        const legR = document.getElementById("smLegRight");
        if (legR) legR.classList.add("limb-break-right-leg");
        spawnJointSparks(110, 110);
        if (face) {
            face.innerHTML = `
                <circle cx="104" cy="38" r="2" class="sm-eye"/>
                <circle cx="116" cy="38" r="2" class="sm-eye"/>
                <path d="M 104 47 Q 110 44 116 47" class="sm-mouth"/>
            `;
        }
    }
    // 2. HATA: Sol Bacak Kopar
    else if (mistakeNum === 2) {
        const legL = document.getElementById("smLegLeft");
        if (legL) legL.classList.add("limb-break-left-leg");
        spawnJointSparks(110, 110);
        if (face) {
            face.innerHTML = `
                <text x="104" y="41" font-size="8" font-weight="900" fill="var(--sm-eye-fill, #0f172a)" text-anchor="middle">&gt;</text>
                <text x="116" y="41" font-size="8" font-weight="900" fill="var(--sm-eye-fill, #0f172a)" text-anchor="middle">&lt;</text>
                <path d="M 105 48 Q 110 45 115 48" class="sm-mouth"/>
            `;
        }
    }
    // 3. HATA: Sağ Kol Kopar
    else if (mistakeNum === 3) {
        const armR = document.getElementById("smArmRight");
        if (armR) armR.classList.add("limb-break-right-arm");
        spawnJointSparks(110, 72);
        if (face) {
            face.innerHTML = `
                <circle cx="104" cy="37" r="2.8" class="sm-eye"/>
                <circle cx="116" cy="37" r="2.8" class="sm-eye"/>
                <path d="M 105 48 Q 110 43 115 48" class="sm-mouth"/>
            `;
        }
    }
    // 4. HATA: Sol Kol Kopar
    else if (mistakeNum === 4) {
        const armL = document.getElementById("smArmLeft");
        if (armL) armL.classList.add("limb-break-left-arm");
        spawnJointSparks(110, 72);
        if (face) {
            face.innerHTML = `
                <circle cx="104" cy="37" r="3" class="sm-eye"/>
                <circle cx="116" cy="37" r="3" class="sm-eye"/>
                <path d="M 104 47 Q 107 49 110 47 Q 113 45 116 47" class="sm-mouth"/>
            `;
        }
    }
    // 5. HATA: Gövde Kopar -> SADECE KAFASI KALIR ("Kafası Kalana Kadar")
    else if (mistakeNum === 5) {
        const body = document.getElementById("smBody");
        if (body) body.classList.add("limb-break-body");
        spawnJointSparks(110, 56);

        // Kafa panik moduna geçer
        const head = document.getElementById("smHead");
        if (head) head.classList.add("head-only-panic");

        const sweat = document.getElementById("smSweat");
        if (sweat) sweat.style.display = "block";

        if (face) {
            face.innerHTML = `
                <circle cx="104" cy="36" r="3.5" class="sm-eye"/>
                <circle cx="116" cy="36" r="3.5" class="sm-eye"/>
                <circle cx="104" cy="36" r="1.5" fill="#ffffff"/>
                <circle cx="116" cy="36" r="1.5" fill="#ffffff"/>
                <path d="M 104 48 Q 107 51 110 48 Q 113 46 116 48" class="sm-mouth"/>
            `;
        }
    }
    // 6. HATA: Canlar Bitti -> Kafa Düşer ve Yuvarlanır
    else if (mistakeNum >= 6) {
        applyHangmanDefeated();
    }
}

/**
 * Uzuv Koptuğunda Çıkan Kıvılcım / Kopma Efekti
 */
function spawnJointSparks(x, y) {
    const sparksGroup = document.getElementById("smSparks");
    if (!sparksGroup) return;

    for (let i = 0; i < 6; i++) {
        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.random() * 22 + 8;
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist;
        circle.setAttribute("cx", x);
        circle.setAttribute("cy", y);
        circle.setAttribute("r", Math.random() * 2 + 1);
        circle.setAttribute("fill", "#ea580c");
        circle.setAttribute("class", "spark-particle");
        circle.style.setProperty("--dx", `${dx}px`);
        circle.style.setProperty("--dy", `${dy}px`);
        sparksGroup.appendChild(circle);
        setTimeout(() => circle.remove(), 600);
    }
}

/**
 * Canlar Bittiğinde (Kafanın Yere Çakılması & X_X Gözler)
 */
function applyHangmanDefeated() {
    const head = document.getElementById("smHead");
    if (head) {
        head.classList.remove("head-only-panic");
        head.classList.add("head-crash-down");
    }

    const face = document.getElementById("smFace");
    if (face) {
        face.innerHTML = `
            <text x="104" y="41" font-size="8" font-weight="900" fill="#dc2626" text-anchor="middle">✕</text>
            <text x="116" y="41" font-size="8" font-weight="900" fill="#dc2626" text-anchor="middle">✕</text>
            <circle cx="110" cy="48" r="3" fill="none" stroke="#dc2626" stroke-width="1.8"/>
        `;
    }

    spawnJointSparks(110, 160);
}

/**
 * Kelime Kurtarıldığında (Zafer Zıplaması & Yıldız Gözler)
 */
function applyHangmanVictory() {
    const figure = document.getElementById("stickmanFigure");
    if (figure) {
        figure.classList.add("victory-dance");
    }

    const face = document.getElementById("smFace");
    if (face) {
        face.innerHTML = `
            <text x="104" y="41" font-size="8" fill="#10b981" text-anchor="middle">★</text>
            <text x="116" y="41" font-size="8" fill="#10b981" text-anchor="middle">★</text>
            <path d="M 104 46 Q 110 54 116 46" stroke="#10b981" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        `;
    }

    const sweat = document.getElementById("smSweat");
    if (sweat) sweat.style.display = "none";
}

/**
 * Geriye Uyumluluk Maskot Güncelleyici
 */
function updateFoxMascot(state = 'normal') {
    if (state === 'victory') applyHangmanVictory();
    else if (state === 'defeated') applyHangmanDefeated();
    else if (state === 'normal') initHangmanStage();
}

/**
 * 3 Satırlı Sanal Klavyeyi (A-Z) Çizer
 */
function renderFoxManKeyboard() {
    const keyboardEl = document.getElementById("foxManKeyboard");
    if (!keyboardEl) return;

    keyboardEl.innerHTML = '';

    const rows = [
        ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
        ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
        ["Z", "X", "C", "V", "B", "N", "M"]
    ];

    rows.forEach(rowKeys => {
        const rowEl = document.createElement("div");
        rowEl.className = "foxman-kb-row";

        rowKeys.forEach(letter => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "foxman-key";
            btn.id = `foxKey_${letter}`;
            btn.innerText = letter;

            // Önceden tahmin edilmiş mi?
            if (foxManState.guessedLetters.has(letter)) {
                btn.disabled = true;
                if (foxManState.currentWord && foxManState.currentWord.en.includes(letter)) {
                    btn.classList.add("key-correct");
                } else {
                    btn.classList.add("key-wrong");
                }
            }

            // Mobil ve Masaüstü için Gecikmesiz Dokunmatik Dinleyici (Pointerdown + Click debounce)
            let handled = false;
            const onTrigger = (e) => {
                if (btn.disabled || !foxManState.isPlaying) return;
                if (e && e.type === 'pointerdown') {
                    handled = true;
                    // Mobilde 300ms gecikmeyi ve çift tıklamayı engelle
                    if (e.cancelable) e.preventDefault();
                } else if (e && e.type === 'click') {
                    if (handled) {
                        handled = false;
                        return; // Pointerdown zaten işledi
                    }
                }
                guessLetter(letter);
            };

            btn.addEventListener("pointerdown", onTrigger, { passive: false });
            btn.addEventListener("click", onTrigger);
            rowEl.appendChild(btn);
        });

        keyboardEl.appendChild(rowEl);
    });
}

/**
 * Harf Tahmin Mantığı
 */
function guessLetter(letter) {
    if (!foxManState.isPlaying || !foxManState.currentWord) return;

    const char = letter.toUpperCase();
    if (foxManState.guessedLetters.has(char)) return; // Zaten basılmış

    foxManState.guessedLetters.add(char);

    const btn = document.getElementById(`foxKey_${char}`);
    if (btn) btn.disabled = true;

    const targetWord = foxManState.currentWord.en;

    // DOĞRU HARF
    if (targetWord.includes(char)) {
        if (typeof playSound === 'function') playSound('correct');
        if (btn) btn.classList.add("key-correct");

        // Kelime harf yuvalarını (_ _ _ _) anında DOM üzerinde güncelle
        renderFoxManWordSlots();

        // Tüm harfler açıldı mı?
        const isAllRevealed = targetWord.split('').every(c => foxManState.guessedLetters.has(c));
        if (isAllRevealed) {
            handleFoxManWin();
        }
    } 
    // YANLIŞ HARF (Her bilinmeyen cevapta bir parça düşer, figür parçası belirir)
    else {
        if (typeof playSound === 'function') playSound('incorrect');
        if (btn) btn.classList.add("key-wrong");

        foxManState.lives--;
        renderFoxManLives();
        const mistakeNum = foxManState.maxLives - foxManState.lives;
        applyHangmanMistake(mistakeNum);

        if (foxManState.lives <= 0) {
            handleFoxManGameOver();
        }
    }
}

/**
 * Kelime Başarıyla Tahmin Edildiğinde
 */
function handleFoxManWin() {
    foxManState.isPlaying = false;
    applyHangmanVictory();

    const earned = 100 + (foxManState.lives * 25);
    foxManState.score += earned;

    // En yüksek FoxMan skorunu yerel hafızaya kaydet
    const bestFoxScore = parseInt(localStorage.getItem('lingofox_foxman_best') || '0', 10);
    if (foxManState.score > bestFoxScore) {
        localStorage.setItem('lingofox_foxman_best', String(foxManState.score));
    }

    // TTS ile kelimeyi telaffuz et
    setTimeout(() => {
        if (typeof pronounceWord === 'function') {
            pronounceWord(foxManState.currentWord.en);
        }
    }, 350);

    // Görev & XP & Streak & Başarılar
    if (typeof QuestService !== 'undefined') {
        QuestService.recordProgress('arcade', 1);
        QuestService.addXP(20);
    }
    if (typeof StreakService !== 'undefined') {
        StreakService.recordActivity('arcade', `FoxMan Zaferi: ${foxManState.currentWord.en}`);
    }
    if (typeof AchievementService !== 'undefined') {
        AchievementService.checkAchievements('arcade_game', {
            arcadeScore: foxManState.score
        });
    }

    setTimeout(() => {
        showFoxManResultModal(true);
    }, 800);
}

/**
 * Canlar Bittiğinde (Game Over)
 */
function handleFoxManGameOver() {
    foxManState.isPlaying = false;
    applyHangmanDefeated();

    // Kalan harfleri kırmızıyla aç
    const slotsEl = document.getElementById("foxManWordSlots");
    if (slotsEl) {
        slotsEl.innerHTML = '';
        foxManState.currentWord.en.split('').forEach(char => {
            const slot = document.createElement("div");
            slot.className = "foxman-letter-slot revealed";
            if (!foxManState.guessedLetters.has(char)) {
                slot.classList.add("unsolved");
            }
            slot.innerText = char;
            slotsEl.appendChild(slot);
        });
    }

    // Hata Defterine kaydet
    if (typeof MistakeService !== 'undefined') {
        MistakeService.recordMistake(foxManState.currentWord.en, foxManState.currentWord.tr, 'foxman');
    }

    setTimeout(() => {
        showFoxManResultModal(false);
    }, 1000);
}

/**
 * Tur Sonucu Modalı
 */
function showFoxManResultModal(isWin) {
    const modal = document.getElementById("foxManModal");
    if (!modal) return;

    const titleEl = document.getElementById("foxManModalTitle");
    const descEl = document.getElementById("foxManModalDesc");
    const actionsEl = document.getElementById("foxManModalActions");

    if (isWin) {
        if (titleEl) titleEl.innerText = "🎉 Muhteşem Zafer!";
        if (descEl) {
            const lvlBadge = foxManState.currentWord.level ? ` [${foxManState.currentWord.level}]` : '';
            descEl.innerHTML = `
                Kelime: <strong>${foxManState.currentWord.en}</strong> (${foxManState.currentWord.tr})${lvlBadge}<br>
                Çubuk adamı başarıyla kurtardın! <strong>+${100 + foxManState.lives * 25} Puan</strong> ve <strong>+20 XP</strong> kazandın.
            `;
        }
        if (actionsEl) {
            actionsEl.innerHTML = `
                <button class="btn btn-secondary" onclick="exitFoxManToMenu()">Ana Menü</button>
                <button class="btn btn-primary" onclick="nextFoxManRound()">Sonraki Kelime ➔</button>
            `;
        }
    } else {
        if (titleEl) titleEl.innerText = "💔 Canların Tükendi!";
        if (descEl) {
            const lvlBadge = foxManState.currentWord.level ? ` [${foxManState.currentWord.level}]` : '';
            descEl.innerHTML = `
                Doğru Kelime: <strong>${foxManState.currentWord.en}</strong> (${foxManState.currentWord.tr})${lvlBadge}<br>
                Bu kelime pekiştirmen için <strong>Hata Defterine</strong> eklendi.
            `;
        }
        if (actionsEl) {
            actionsEl.innerHTML = `
                <button class="btn btn-secondary" onclick="exitFoxManToMenu()">Ana Menü</button>
                <button class="btn btn-primary" onclick="restartFoxManGame()">Tekrar Dene 🔄</button>
            `;
        }
    }

    modal.style.display = "flex";
}

function nextFoxManRound() {
    foxManState.round++;
    startFoxManRound();
}

function restartFoxManGame() {
    foxManState.score = 0;
    foxManState.round = 1;
    foxManState.pool = extractFoxManPool(); // Taze kolaydan zora sıralı havuz oluştur
    foxManState.poolIndex = 0;
    startFoxManRound();
}

function exitFoxManToMenu() {
    foxManState.isPlaying = false;
    const modal = document.getElementById("foxManModal");
    if (modal) modal.style.display = "none";
    backToMainMenu();
}

/**
 * Fiziksel Klavyeden Basılan Harfleri Dinler
 */
let keyboardListenerAttached = false;
function initFoxManKeyboardListener() {
    if (keyboardListenerAttached) return;
    keyboardListenerAttached = true;

    window.addEventListener("keydown", (e) => {
        const foxView = document.getElementById("foxManView");
        if (!foxView || !foxView.classList.contains("active") || !foxManState.isPlaying) {
            return;
        }

        // Sadece tek harf a-z veya A-Z
        if (/^[a-zA-Z]$/.test(e.key)) {
            guessLetter(e.key.toUpperCase());
        }
    });
}

// Global window nesnesine bağla
if (typeof window !== 'undefined') {
    window.foxManState = foxManState;
    window.extractFoxManPool = extractFoxManPool;
    window.openFoxManMode = openFoxManMode;
    window.startFoxManRound = startFoxManRound;
    window.nextFoxManRound = nextFoxManRound;
    window.restartFoxManGame = restartFoxManGame;
    window.exitFoxManToMenu = exitFoxManToMenu;
    window.initHangmanStage = initHangmanStage;
    window.applyHangmanMistake = applyHangmanMistake;
    window.applyHangmanDefeated = applyHangmanDefeated;
    window.applyHangmanVictory = applyHangmanVictory;
}
