// =========================================================================
// --- FOXMAN ARCADE CONTROLLER (ADAM ASMACA & HARF TAHMİNİ) ---
// =========================================================================

const foxManState = {
    pool: [],
    poolIndex: 0,
    currentWord: null, // { en, tr }
    guessedLetters: new Set(),
    lives: 5,
    maxLives: 5,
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
    updateFoxMascot('normal');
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
 * Tilki Maskotunun Durumunu Günceller (SVG İfadeleri)
 */
function updateFoxMascot(state = 'normal') {
    const mascotContainer = document.getElementById("foxManMascot");
    if (!mascotContainer) return;

    let mascotSvg = '';

    if (state === 'defeated') {
        // Üzgün / Nakavt Tilki (X_X)
        mascotSvg = `
            <svg viewBox="0 0 120 120" width="100" height="100" class="fox-avatar defeated">
                <circle cx="60" cy="60" r="54" fill="#334155" opacity="0.3"/>
                <!-- Kulaklar -->
                <polygon points="25,45 10,12 50,28" fill="#b91c1c"/>
                <polygon points="95,45 110,12 70,28" fill="#b91c1c"/>
                <!-- Yüz -->
                <polygon points="60,105 20,48 100,48" fill="#ea580c"/>
                <polygon points="60,105 20,48 60,65" fill="#f8fafc"/>
                <polygon points="60,105 100,48 60,65" fill="#f1f5f9"/>
                <!-- X Gözler -->
                <text x="35" y="58" font-size="16" font-weight="900" fill="#dc2626" text-anchor="middle">✕</text>
                <text x="85" y="58" font-size="16" font-weight="900" fill="#dc2626" text-anchor="middle">✕</text>
                <!-- Burun -->
                <polygon points="56,98 64,98 60,104" fill="#0f172a"/>
            </svg>
        `;
    } else if (state === 'hurt') {
        // Canı Yanan / Terleyen Tilki (Ters Kulaklar, Gözyaşı)
        mascotSvg = `
            <svg viewBox="0 0 120 120" width="100" height="100" class="fox-avatar hurt shake-error">
                <circle cx="60" cy="60" r="54" fill="#ef4444" opacity="0.15"/>
                <!-- Kulaklar -->
                <polygon points="25,48 15,18 50,30" fill="#c2410c"/>
                <polygon points="95,48 105,18 70,30" fill="#c2410c"/>
                <!-- Yüz -->
                <polygon points="60,105 20,48 100,48" fill="#f97316"/>
                <polygon points="60,105 20,48 60,65" fill="#ffffff"/>
                <polygon points="60,105 100,48 60,65" fill="#f8fafc"/>
                <!-- Endişeli Gözler & Gözyaşı -->
                <circle cx="38" cy="56" r="4.5" fill="#0f172a"/>
                <circle cx="82" cy="56" r="4.5" fill="#0f172a"/>
                <path d="M88 62 C88 68 83 70 83 66 C83 62 88 58 88 62 Z" fill="#38bdf8"/>
                <!-- Burun -->
                <polygon points="56,98 64,98 60,104" fill="#0f172a"/>
            </svg>
        `;
    } else if (state === 'victory') {
        // Mutlu / Coşkulu Tilki (Yıldız Gözler, Işıltı)
        mascotSvg = `
            <svg viewBox="0 0 120 120" width="100" height="100" class="fox-avatar victory celebrate-pop">
                <circle cx="60" cy="60" r="54" fill="#10b981" opacity="0.2"/>
                <!-- Kulaklar -->
                <polygon points="25,42 12,8 50,25" fill="#ea580c"/>
                <polygon points="95,42 108,8 70,25" fill="#ea580c"/>
                <!-- Yüz -->
                <polygon points="60,105 20,48 100,48" fill="#ff7a00"/>
                <polygon points="60,105 20,48 60,65" fill="#ffffff"/>
                <polygon points="60,105 100,48 60,65" fill="#f8fafc"/>
                <!-- Yıldız Gözler -->
                <text x="38" y="60" font-size="16" fill="#10b981" text-anchor="middle">★</text>
                <text x="82" y="60" font-size="16" fill="#10b981" text-anchor="middle">★</text>
                <!-- Gülen Ağız -->
                <path d="M52 80 Q60 88 68 80" stroke="#0f172a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
                <!-- Burun -->
                <polygon points="56,98 64,98 60,104" fill="#0f172a"/>
            </svg>
        `;
    } else {
        // Normal Gülümseyen Tilki
        mascotSvg = `
            <svg viewBox="0 0 120 120" width="100" height="100" class="fox-avatar normal">
                <circle cx="60" cy="60" r="54" fill="#6366f1" opacity="0.12"/>
                <!-- Kulaklar -->
                <polygon points="25,42 12,10 50,25" fill="#e05300"/>
                <polygon points="95,42 108,10 70,25" fill="#e05300"/>
                <!-- Yüz -->
                <polygon points="60,105 20,48 100,48" fill="#ff7a00"/>
                <polygon points="60,105 20,48 60,65" fill="#ffffff"/>
                <polygon points="60,105 100,48 60,65" fill="#f8fafc"/>
                <!-- Gözler -->
                <ellipse cx="38" cy="55" rx="4.5" ry="6" fill="#0f172a"/>
                <ellipse cx="82" cy="55" rx="4.5" ry="6" fill="#0f172a"/>
                <circle cx="39.5" cy="53" r="1.5" fill="#ffffff"/>
                <circle cx="83.5" cy="53" r="1.5" fill="#ffffff"/>
                <!-- Burun -->
                <polygon points="56,98 64,98 60,104" fill="#0f172a"/>
            </svg>
        `;
    }

    mascotContainer.innerHTML = mascotSvg;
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
    // YANLIŞ HARF
    else {
        if (typeof playSound === 'function') playSound('incorrect');
        if (btn) btn.classList.add("key-wrong");

        foxManState.lives--;
        renderFoxManLives();
        updateFoxMascot('hurt');

        if (foxManState.lives <= 0) {
            handleFoxManGameOver();
        } else {
            setTimeout(() => {
                if (foxManState.isPlaying) updateFoxMascot('normal');
            }, 600);
        }
    }
}

/**
 * Kelime Başarıyla Tahmin Edildiğinde
 */
function handleFoxManWin() {
    foxManState.isPlaying = false;
    updateFoxMascot('victory');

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
    updateFoxMascot('defeated');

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
}
