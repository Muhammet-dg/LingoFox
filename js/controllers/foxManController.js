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

                if (level === 'A1') {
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

    shuffle(rawTiers.A1_short);
    shuffle(rawTiers.A1_rest);
    shuffle(rawTiers.A2);
    shuffle(rawTiers.B1);
    shuffle(rawTiers.B2);
    shuffle(rawTiers.C1);

    // Kesin kolaydan zora hiyerarşisi: A1 (Kısa) -> A1 (Standart) -> A2 -> B1 -> B2 -> C1
    return [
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
 * Adam Asmaca (Hangman) Sahnesini Sıfırdan Başlatır
 */
function initHangmanStage() {
    const mascotContainer = document.getElementById("foxManMascot");
    if (!mascotContainer) return;

    mascotContainer.innerHTML = `
        <svg viewBox="0 0 240 185" class="hangman-stage" id="hangmanStage" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="gallowsWoodGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stop-color="#78350f"/>
                    <stop offset="45%" stop-color="#92400e"/>
                    <stop offset="100%" stop-color="#552406"/>
                </linearGradient>
                <linearGradient id="plankWoodGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stop-color="#b45309"/>
                    <stop offset="100%" stop-color="#78350f"/>
                </linearGradient>
                <linearGradient id="foxFurGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#ff7a00"/>
                    <stop offset="100%" stop-color="#ea580c"/>
                </linearGradient>
                <filter id="gallowsShadow" x="-10%" y="-10%" width="130%" height="130%">
                    <feDropShadow dx="0" dy="3" stdDeviation="3" flood-opacity="0.3"/>
                </filter>
            </defs>

            <!-- 1. Zemin Çizgisi -->
            <line x1="15" y1="178" x2="225" y2="178" stroke="var(--border-color, rgba(255,255,255,0.18))" stroke-width="2.5" stroke-linecap="round"/>

            <!-- 2. Darağacı (Gallows) -->
            <g class="gallows-group" filter="url(#gallowsShadow)">
                <line x1="22" y1="176" x2="90" y2="176" stroke="url(#gallowsWoodGrad)" stroke-width="7" stroke-linecap="round"/>
                <line x1="48" y1="176" x2="48" y2="20" stroke="url(#gallowsWoodGrad)" stroke-width="7" stroke-linecap="round"/>
                <line x1="44" y1="20" x2="164" y2="20" stroke="url(#gallowsWoodGrad)" stroke-width="7" stroke-linecap="round"/>
                <line x1="48" y1="52" x2="80" y2="20" stroke="url(#gallowsWoodGrad)" stroke-width="5" stroke-linecap="round"/>
                <line x1="164" y1="16" x2="164" y2="24" stroke="url(#gallowsWoodGrad)" stroke-width="3.5" stroke-linecap="round"/>
            </g>

            <!-- 3. İskele / Can Parçaları (Her yanlışta biri kopup düşer) -->
            <g class="scaffold-group" id="scaffoldGroup">
                <rect id="hmPlank-1" class="scaffold-plank" x="122" y="168" width="10" height="7" rx="1.5" fill="url(#plankWoodGrad)"/>
                <rect id="hmPlank-2" class="scaffold-plank" x="134" y="168" width="10" height="7" rx="1.5" fill="url(#plankWoodGrad)"/>
                <rect id="hmPlank-3" class="scaffold-plank" x="146" y="168" width="10" height="7" rx="1.5" fill="url(#plankWoodGrad)"/>
                <rect id="hmPlank-4" class="scaffold-plank" x="158" y="168" width="10" height="7" rx="1.5" fill="url(#plankWoodGrad)"/>
                <rect id="hmPlank-5" class="scaffold-plank" x="170" y="168" width="10" height="7" rx="1.5" fill="url(#plankWoodGrad)"/>
                <rect id="hmPlank-6" class="scaffold-plank" x="182" y="168" width="10" height="7" rx="1.5" fill="url(#plankWoodGrad)"/>
                <line id="hmStiltLeft" x1="126" y1="175" x2="126" y2="178" stroke="#552406" stroke-width="3" stroke-linecap="round"/>
                <line id="hmStiltRight" x1="188" y1="175" x2="188" y2="178" stroke="#552406" stroke-width="3" stroke-linecap="round"/>
            </g>

            <!-- 4. İp ve İlmik Meclisi (Sallanabilir) -->
            <g class="rope-assembly" id="ropeAssembly">
                <line id="ropeLine" x1="156" y1="20" x2="156" y2="48" stroke="#d97706" stroke-width="2.8" stroke-dasharray="3,1.5" stroke-linecap="round"/>
                <ellipse id="ropeNoose" cx="156" cy="50" rx="4.5" ry="3.5" fill="none" stroke="#d97706" stroke-width="2.5"/>

                <!-- 5. Asılan Adam / Tilki Figürü (Her hatada 1 parça görünür) -->
                <g class="hangman-figure" id="hangmanFigure">
                    <!-- PARÇA 1: KAFA (Fox Head) -->
                    <g id="hmPart-1" class="hm-part hm-head" style="opacity: 0;">
                        <polygon points="146,42 140,26 152,37" fill="#ea580c"/>
                        <polygon points="147,40 143,30 151,37" fill="#fed7aa"/>
                        <polygon points="166,42 172,26 160,37" fill="#ea580c"/>
                        <polygon points="165,40 169,30 161,37" fill="#fed7aa"/>
                        <circle cx="156" cy="51" r="13" fill="url(#foxFurGrad)" stroke="#c2410c" stroke-width="1.5"/>
                        <ellipse cx="149" cy="56" rx="4.5" ry="3" fill="#ffffff" opacity="0.95"/>
                        <ellipse cx="163" cy="56" rx="4.5" ry="3" fill="#ffffff" opacity="0.95"/>
                        <g id="hmEyes">
                            <circle cx="151" cy="49" r="1.8" fill="#0f172a"/>
                            <circle cx="161" cy="49" r="1.8" fill="#0f172a"/>
                        </g>
                        <polygon points="154.5,54.5 157.5,54.5 156,56.5" fill="#0f172a"/>
                    </g>

                    <!-- PARÇA 2: GÖVDE (Torso) -->
                    <g id="hmPart-2" class="hm-part hm-body" style="opacity: 0;">
                        <line x1="156" y1="64" x2="156" y2="104" stroke="#ea580c" stroke-width="6" stroke-linecap="round"/>
                        <line x1="156" y1="68" x2="156" y2="98" stroke="#fed7aa" stroke-width="2" stroke-linecap="round"/>
                    </g>

                    <!-- PARÇA 3: SOL KOL (Left Arm) -->
                    <g id="hmPart-3" class="hm-part hm-arm-left" style="opacity: 0;">
                        <line x1="156" y1="73" x2="136" y2="94" stroke="#ea580c" stroke-width="4.5" stroke-linecap="round"/>
                        <circle cx="135" cy="95" r="2.5" fill="#fed7aa"/>
                    </g>

                    <!-- PARÇA 4: SAĞ KOL (Right Arm) -->
                    <g id="hmPart-4" class="hm-part hm-arm-right" style="opacity: 0;">
                        <line x1="156" y1="73" x2="176" y2="94" stroke="#ea580c" stroke-width="4.5" stroke-linecap="round"/>
                        <circle cx="177" cy="95" r="2.5" fill="#fed7aa"/>
                    </g>

                    <!-- PARÇA 5: SOL BACAK (Left Leg) -->
                    <g id="hmPart-5" class="hm-part hm-leg-left" style="opacity: 0;">
                        <line x1="156" y1="104" x2="142" y2="140" stroke="#ea580c" stroke-width="4.5" stroke-linecap="round"/>
                        <line x1="142" y1="140" x2="135" y2="141" stroke="#7c2d12" stroke-width="4.5" stroke-linecap="round"/>
                    </g>

                    <!-- PARÇA 6: SAĞ BACAK (Right Leg) -->
                    <g id="hmPart-6" class="hm-part hm-leg-right" style="opacity: 0;">
                        <line x1="156" y1="104" x2="170" y2="140" stroke="#ea580c" stroke-width="4.5" stroke-linecap="round"/>
                        <line x1="170" y1="140" x2="177" y2="141" stroke="#7c2d12" stroke-width="4.5" stroke-linecap="round"/>
                    </g>
                </g>
            </g>

            <!-- DÜŞEN TOZ / PARÇACIK EFEKT KONTEYNERİ -->
            <g id="hmDustGroup" style="pointer-events: none;"></g>
        </svg>
    `;
}

/**
 * Yanlış Tahminde Parça Düşürme ve Figür Parçasını Gösterme Animasyonu
 */
function applyHangmanMistake(mistakeNum) {
    if (mistakeNum < 1 || mistakeNum > 6) return;

    // 1. Darağacı İpi Sallanma Animasyonu
    const ropeAssembly = document.getElementById("ropeAssembly");
    if (ropeAssembly) {
        ropeAssembly.classList.remove("rope-sway");
        void ropeAssembly.offsetWidth;
        ropeAssembly.classList.add("rope-sway");
    }

    // 2. Parça Gitme / Düşme Animasyonu (Tahta blok kopup aşağı düşer)
    const plank = document.getElementById(`hmPlank-${mistakeNum}`);
    if (plank) {
        plank.classList.add("plank-dropping");
        spawnPlankDust(122 + (mistakeNum - 1) * 12 + 5, 170);
    }

    // 3. Adam Asmaca Figür Parçası Belirme Animasyonu (Yaylanarak görünür)
    const part = document.getElementById(`hmPart-${mistakeNum}`);
    if (part) {
        part.style.opacity = '1';
        part.classList.remove("hm-pop");
        void part.offsetWidth;
        part.classList.add("hm-pop");
    }

    // 4. Kritik Aşama (5. ve 6. Hata)
    const stage = document.getElementById("hangmanStage");
    if (stage) {
        if (mistakeNum === 5) {
            stage.classList.add("stage-danger");
        } else if (mistakeNum >= 6) {
            stage.classList.remove("stage-danger");
            stage.classList.add("stage-defeated");
        }
    }
}

/**
 * Parça Koptuğunda Çıkan Toz / Kıvılcım Efekti
 */
function spawnPlankDust(x, y) {
    const dustGroup = document.getElementById("hmDustGroup");
    if (!dustGroup) return;

    for (let i = 0; i < 5; i++) {
        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        const dx = (Math.random() - 0.5) * 24;
        const dy = (Math.random() - 0.4) * 16;
        circle.setAttribute("cx", x);
        circle.setAttribute("cy", y);
        circle.setAttribute("r", Math.random() * 2 + 1.2);
        circle.setAttribute("fill", "#d97706");
        circle.setAttribute("class", "dust-particle");
        circle.style.setProperty("--dx", `${dx}px`);
        circle.style.setProperty("--dy", `${dy}px`);
        dustGroup.appendChild(circle);
        setTimeout(() => circle.remove(), 700);
    }
}

/**
 * Canlar Bittiğinde (Yenilgi / Asılma Animasyonu)
 */
function applyHangmanDefeated() {
    const stage = document.getElementById("hangmanStage");
    if (stage) {
        stage.classList.add("state-defeated");
    }

    const stiltLeft = document.getElementById("hmStiltLeft");
    const stiltRight = document.getElementById("hmStiltRight");
    if (stiltLeft) stiltLeft.classList.add("stilt-collapse");
    if (stiltRight) stiltRight.classList.add("stilt-collapse");

    const eyes = document.getElementById("hmEyes");
    if (eyes) {
        eyes.innerHTML = `
            <text x="151" y="52" font-size="7" font-weight="900" fill="#dc2626" text-anchor="middle">✕</text>
            <text x="161" y="52" font-size="7" font-weight="900" fill="#dc2626" text-anchor="middle">✕</text>
        `;
    }
}

/**
 * Kelime Kurtarıldığında (Zafer Animasyonu)
 */
function applyHangmanVictory() {
    const stage = document.getElementById("hangmanStage");
    if (stage) {
        stage.classList.add("state-victory");
    }

    const eyes = document.getElementById("hmEyes");
    if (eyes) {
        eyes.innerHTML = `
            <text x="151" y="52" font-size="7" fill="#10b981" text-anchor="middle">★</text>
            <text x="161" y="52" font-size="7" fill="#10b981" text-anchor="middle">★</text>
        `;
    }

    document.querySelectorAll(".scaffold-plank:not(.plank-dropping)").forEach(plank => {
        plank.classList.add("plank-saved");
    });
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

    // TTS ile kelimeyi telaffuz et
    setTimeout(() => {
        if (typeof pronounceWord === 'function') {
            pronounceWord(foxManState.currentWord.en);
        }
    }, 350);

    // Görev & XP & Streak
    if (typeof QuestService !== 'undefined') {
        QuestService.recordProgress('arcade', 1);
        QuestService.addXP(20);
    }
    if (typeof StreakService !== 'undefined') {
        StreakService.recordActivity('arcade', `FoxMan Zaferi: ${foxManState.currentWord.en}`);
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
                Tilkiyi başarıyla kurtardın! <strong>+${100 + foxManState.lives * 25} Puan</strong> ve <strong>+20 XP</strong> kazandın.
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
