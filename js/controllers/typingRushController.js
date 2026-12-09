// =========================================================================
// --- TYPING RUSH ARCADE CONTROLLER (DÜŞEN KELİMELER - İNGİLİZCE YAZMA MODU) ---
// =========================================================================

// Zorluk Kademeleri ve Hız/Aralık Yapılandırması:
const TYPING_RUSH_DIFFICULTY = {
    1: { name: "3-4 Harf (Çok Kolay)", shortName: "Çok Kolay", baseSpeed: 0.65, spawnIntervalMs: 3000 },
    2: { name: "5 Harf (Kolay)", shortName: "Kolay", baseSpeed: 0.85, spawnIntervalMs: 2600 },
    3: { name: "6-7 Harf (Orta)", shortName: "Orta", baseSpeed: 1.05, spawnIntervalMs: 2200 },
    4: { name: "8-9 Harf (İleri)", shortName: "İleri", baseSpeed: 1.25, spawnIntervalMs: 1850 },
    5: { name: "10+ Harf (Usta)", shortName: "Usta", baseSpeed: 1.45, spawnIntervalMs: 1550 }
};

const typingRushState = {
    tiers: { 1: [], 2: [], 3: [], 4: [], 5: [] },
    tierIndices: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    fallingWords: [], // Active falling words on stage
    lives: 3,
    score: 0,
    wordsDestroyed: 0,
    wordsLost: 0,
    level: 1,
    baseSpeed: 0.65, // Başlangıçta sakin ve rahat
    spawnIntervalMs: 3000, // Başlangıçta 3 saniyede bir
    spawnTimer: null,
    animFrameId: null,
    lastFrameTime: 0,
    isPlaying: false,
    memoryMode: false,
    currentStageHeight: 480
};

/**
 * 3000 Kelimelik Oxford CEFR veritabanını kelime uzunluğuna ve yazım zorluğuna göre 5 kademeye (Tier) ayırır:
 * Tier 1: 3-4 Harfli kelimeler (Çok Kolay - 3 harfliler en başta gelir: cat, dog, sun, car, run, eye, etc.)
 * Tier 2: 5 Harfli kelimeler (Kolay: apple, table, green, water, house, etc.)
 * Tier 3: 6-7 Harfli kelimeler (Orta: animal, doctor, friend, summer, family, etc.)
 * Tier 4: 8-9 Harfli kelimeler (İleri: building, hospital, language, question, etc.)
 * Tier 5: 10+ Harfli kelimeler (Usta: difference, technology, celebration, understand, etc.)
 */
function prepareTieredPools() {
    const tiers = { 1: [], 2: [], 3: [], 4: [], 5: [] };
    const tier1_3chars = [];
    const tier1_4chars = [];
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
                sections[secKey].forEach(item => {
                    if (item && item.word && item.meaning) rawList.push(item);
                });
            }
        }
    }

    // Akıllı Arcade Havuzu: Öğrenilen/zorlanılan kelimeler ve aktif CEFR seviyesi öne alınır
    if (typeof SRSService !== 'undefined' && typeof SRSService.getSmartArcadePool === 'function') {
        const smart = SRSService.getSmartArcadePool(rawList);
        if (smart && Array.isArray(smart.combined) && smart.combined.length > 0) {
            rawList = smart.combined;
        }
    }

    const priorityEnSet = new Set();
    if (typeof SRSService !== 'undefined' && typeof SRSService.getSmartArcadePool === 'function') {
        const smartP = SRSService.getSmartArcadePool(rawList);
        (smartP.priority || []).forEach(p => {
            const cw = String(p.word || '').replace(/\([^)]*\)/g, '').split(/[,/]/)[0].trim().toLowerCase();
            if (cw) priorityEnSet.add(cw);
        });
    }

    rawList.forEach(item => {
        if (!item || !item.word || !item.meaning) return;
        // Sadece temiz tek kelimelik İngilizce kelimeleri al (boşluk veya özel sembol içermeyen)
        const cleanWord = item.word.replace(/\([^)]*\)/g, '').split(/[,/]/)[0].trim();
        if (!/^[a-zA-Z]+$/.test(cleanWord)) return;

        const en = cleanWord.toLowerCase();
        if (en.length < 3 || en.length > 20) return;
        if (seen.has(en)) return;
        seen.add(en);

        // Türkçe anlamı temiz ve kısa hazırla
        const tr = item.meaning.replace(/\([^)]*\)/g, '').split(/[,/]/)[0].trim();
        const wordObj = { en, tr };

        const len = en.length;
        if (len === 3) {
            wordObj.tier = 1;
            tier1_3chars.push(wordObj);
        } else if (len === 4) {
            wordObj.tier = 1;
            tier1_4chars.push(wordObj);
        } else if (len === 5) {
            wordObj.tier = 2;
            tiers[2].push(wordObj);
        } else if (len >= 6 && len <= 7) {
            wordObj.tier = 3;
            tiers[3].push(wordObj);
        } else if (len >= 8 && len <= 9) {
            wordObj.tier = 4;
            tiers[4].push(wordObj);
        } else if (len >= 10) {
            wordObj.tier = 5;
            tiers[5].push(wordObj);
        }
    });

    const shuffle = (arr) => {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    };

    const prioritizeAndShuffle = (arr) => {
        const prio = [];
        const norm = [];
        arr.forEach(item => {
            if (priorityEnSet.has(item.en)) prio.push(item);
            else norm.push(item);
        });
        shuffle(prio);
        shuffle(norm);
        return [...prio, ...norm];
    };

    // Tier 1 için: Öğrenilen/zorlanılan kelimeler en önde, sonra 3 harfliler ve 4 harfliler
    tiers[1] = [...prioritizeAndShuffle(tier1_3chars), ...prioritizeAndShuffle(tier1_4chars)];
    tiers[2] = prioritizeAndShuffle(tiers[2]);
    tiers[3] = prioritizeAndShuffle(tiers[3]);
    tiers[4] = prioritizeAndShuffle(tiers[4]);
    tiers[5] = prioritizeAndShuffle(tiers[5]);

    typingRushState.tiers = tiers;
    typingRushState.tierIndices = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
}

/**
 * Mevcut seviyeye göre uygun kademeden kelime seçer (Kolaydan Zora Kademeli)
 */
function getNextWordForCurrentLevel() {
    const lvl = typingRushState.level;
    let chosenTier = 1;

    // Seviyeye göre zorluk kademesi (Kolaydan zora yumuşak ve dengeli geçiş)
    const roll = Math.random();
    if (lvl === 1) {
        chosenTier = 1; // 1. Seviye: %100 3-4 harfli kolay kelimeler
    } else if (lvl === 2) {
        chosenTier = roll < 0.80 ? 2 : 1; // 2. Seviye: %80 5 harfli, %20 3-4 harfli
    } else if (lvl === 3) {
        chosenTier = roll < 0.75 ? 3 : (roll < 0.95 ? 2 : 1); // 3. Seviye: %75 6-7 harfli, %20 5 harfli, %5 3-4 harfli
    } else if (lvl === 4) {
        chosenTier = roll < 0.75 ? 4 : (roll < 0.95 ? 3 : 2); // 4. Seviye: %75 8-9 harfli, %20 6-7 harfli, %5 5 harfli
    } else {
        // Seviye 5 ve üzeri
        chosenTier = roll < 0.75 ? 5 : (roll < 0.95 ? 4 : 3); // 5. Seviye: %75 10+ harfli, %20 8-9 harfli, %5 6-7 harfli
    }

    let pool = typingRushState.tiers[chosenTier];
    if (!pool || pool.length === 0) {
        for (let t = 1; t <= 5; t++) {
            if (typingRushState.tiers[t] && typingRushState.tiers[t].length > 0) {
                chosenTier = t;
                pool = typingRushState.tiers[t];
                break;
            }
        }
    }

    if (!pool || pool.length === 0) return null;

    let idx = typingRushState.tierIndices[chosenTier];
    if (idx >= pool.length) {
        // Havuz bittiğinde yeniden karıştır
        for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        idx = 0;
    }

    const item = pool[idx];
    typingRushState.tierIndices[chosenTier] = idx + 1;
    return item;
}

/**
 * Typing Rush Modunu Başlatır
 */
function openTypingRushMode() {
    playSound('click');
    switchView("active", "typingRushView");
    document.body.classList.add('in-arcade-mode');

    // Kademeli havuzu hazırla
    prepareTieredPools();

    // Sahne tıklama odak dinleyicisini bağla
    setupTypingRushFocusHandlers();

    // Mobil sanal klavye ve visualViewport dinleyicisini başlat
    setupVisualViewportListener();

    startTypingRushGame();
}

/**
 * Yeni Oyun Başlatır
 */
function startTypingRushGame() {
    // Reset state
    clearTimeout(typingRushState.spawnTimer);
    if (typingRushState.animFrameId) {
        cancelAnimationFrame(typingRushState.animFrameId);
    }

    const stage = document.getElementById("typingStage");
    const currentHeight = stage ? stage.clientHeight : 480;

    const config = TYPING_RUSH_DIFFICULTY[1];
    typingRushState.lives = 3;
    typingRushState.score = 0;
    typingRushState.wordsDestroyed = 0;
    typingRushState.wordsLost = 0;
    typingRushState.level = 1;
    typingRushState.baseSpeed = config.baseSpeed;
    typingRushState.spawnIntervalMs = config.spawnIntervalMs;
    typingRushState.isPlaying = true;
    typingRushState.fallingWords = [];
    typingRushState.currentStageHeight = currentHeight;

    // Stage'i temizle
    if (stage) {
        const oldWords = stage.querySelectorAll(".falling-word, .floating-score, .typing-levelup-banner");
        oldWords.forEach(w => w.remove());
        stage.classList.remove("penalty-flash");
        const laser = document.getElementById("laserBaseline");
        if (laser) laser.classList.remove("laser-flash");
    }

    // Modalı gizle
    const modal = document.getElementById("typingRushModal");
    if (modal) modal.style.display = "none";

    // Input Odaklan (preventScroll ile sayfa kaymasını engelle)
    const inputEl = document.getElementById("typingRushInput");
    if (inputEl) {
        inputEl.value = "";
        setTimeout(() => inputEl.focus({ preventScroll: true }), 300);
    }

    // UI Güncelle
    updateTypingRushUI();

    // Oyun Döngüsünü Başlat
    typingRushState.lastFrameTime = performance.now();
    typingRushState.animFrameId = requestAnimationFrame(typingRushGameLoop);

    // İlk kelimeyi 600ms sonra oluştur, ardından döngüye gir
    scheduleNextWordSpawn(600);
}

/**
 * Belirli aralıklarla yeni kelime oluşturur
 */
function scheduleNextWordSpawn(delayMs) {
    if (!typingRushState.isPlaying) return;

    typingRushState.spawnTimer = setTimeout(() => {
        if (!typingRushState.isPlaying) return;
        spawnFallingWord();
        // Bir sonraki kelimenin gelişini planla (seviyeye göre ayarlanır)
        scheduleNextWordSpawn(typingRushState.spawnIntervalMs);
    }, delayMs);
}

/**
 * Stage üzerine yeni bir düşen İngilizce kelime ekler
 */
function spawnFallingWord() {
    if (!typingRushState.isPlaying) return;
    const stage = document.getElementById("typingStage");
    if (!stage) return;

    const item = getNextWordForCurrentLevel();
    if (!item) return;

    // Yatay eksende güvenli aralık (%22 ile %78 arası) ve üst üste binmeyi önleyen konum seçimi
    let randomXPercent = Math.floor(Math.random() * 56) + 22;
    const recentWords = typingRushState.fallingWords.filter(w => w.y < 90 && typeof w.xPercent === 'number');
    for (let attempt = 0; attempt < 8; attempt++) {
        const candidate = Math.floor(Math.random() * 56) + 22;
        const tooClose = recentWords.some(w => Math.abs(w.xPercent - candidate) < 26);
        if (!tooClose) {
            randomXPercent = candidate;
            break;
        }
    }

    // DOM Elementi oluştur: Hafıza Modunda sadece Türkçe + ilk harf maskesi, normalde EN + TR
    const wordEl = document.createElement("div");
    wordEl.className = `falling-word tier-${item.tier || 1}${typingRushState.memoryMode ? ' is-memory-card' : ''}`;
    if (typingRushState.memoryMode) {
        const masked = item.en.charAt(0).toUpperCase() + " " + "_ ".repeat(Math.max(1, item.en.length - 1)).trim();
        wordEl.innerHTML = `<span class="fw-text">${item.tr}</span><span class="fw-hint fw-mask-hint">${masked}</span>`;
    } else {
        wordEl.innerHTML = `<span class="fw-text">${item.en.toUpperCase()}</span><span class="fw-hint">${item.tr}</span>`;
    }
    wordEl.style.left = `${randomXPercent}%`;
    wordEl.style.transform = `translate3d(-50%, 8px, 0)`;

    stage.appendChild(wordEl);

    // Uzun kelimelerin sağ/sol sahne kenarından taşmasını önlemek için gerçek genişliğe göre sınırla
    const stageW = stage.clientWidth || 340;
    const pillW = wordEl.offsetWidth || 120;
    const safeHalfPct = Math.min(46, Math.ceil(((pillW / 2) + 10) / stageW * 100));
    randomXPercent = Math.max(safeHalfPct, Math.min(100 - safeHalfPct, randomXPercent));
    wordEl.style.left = `${randomXPercent}%`;

    // Hıza hafif rastlantısallık kat
    const randomSpeedVariation = (Math.random() * 0.16) - 0.08;
    const wordSpeed = Math.max(0.5, typingRushState.baseSpeed + randomSpeedVariation);

    typingRushState.fallingWords.push({
        id: 'fw_' + Math.random().toString(36).substring(2, 9),
        en: item.en,
        tr: item.tr,
        tier: item.tier || 1,
        xPercent: randomXPercent,
        y: 8,
        speed: wordSpeed,
        element: wordEl
    });
}

/**
 * 60 FPS requestAnimationFrame Fizik ve Çarpışma Döngüsü
 */
function typingRushGameLoop(currentTime) {
    if (!typingRushState.isPlaying) return;

    const deltaTime = currentTime - typingRushState.lastFrameTime;
    typingRushState.lastFrameTime = currentTime;

    // 16.66ms standardına göre zaman faktörü
    const timeFactor = Math.min(deltaTime / 16.66, 2.5);

    const stage = document.getElementById("typingStage");
    const liveStageHeight = (stage && stage.clientHeight > 60) ? stage.clientHeight : (typingRushState.currentStageHeight || 480);

    // Mobil sanal klavye açıldığında/kapandığında kelimelerin aniden lazer çizgisine çarpmasını önle:
    if (typingRushState.currentStageHeight && Math.abs(typingRushState.currentStageHeight - liveStageHeight) > 10) {
        rescaleFallingWords(liveStageHeight);
    }
    const stageHeight = typingRushState.currentStageHeight || liveStageHeight;

    // Klavye açıkken ekran boyutu daraldığında, düşüş hızını sahne yüksekliğine oranla ayarla
    const heightScale = Math.max(0.60, Math.min(1.15, stageHeight / 480));
    const dangerLimit = stageHeight - 44; // Taban lazer tehlike çizgisi

    const remainingWords = [];

    for (let i = 0; i < typingRushState.fallingWords.length; i++) {
        const item = typingRushState.fallingWords[i];

        // Aşağı doğru hareket ettir (GPU translate3d ile 60 FPS akıcılık)
        item.y += item.speed * timeFactor * heightScale;
        item.element.style.transform = `translate3d(-50%, ${item.y}px, 0)`;

        // TABANA ÇARPMA KONTROLÜ (PENALTY)
        if (item.y >= dangerLimit) {
            handleWordTouchGround(item);
        } else {
            remainingWords.push(item);
        }
    }

    typingRushState.fallingWords = remainingWords;

    // Canlar bittiyse oyunu durdur
    if (typingRushState.lives <= 0) {
        endTypingRushGame();
        return;
    }

    typingRushState.animFrameId = requestAnimationFrame(typingRushGameLoop);
}

/**
 * Lazer taban çizgisini anlık beyaz/kırmızı parıldatır
 */
function triggerLaserFlash() {
    const laser = document.getElementById("laserBaseline");
    if (laser) {
        laser.classList.remove("laser-flash");
        void laser.offsetWidth; // Force reflow
        laser.classList.add("laser-flash");
        setTimeout(() => laser.classList.remove("laser-flash"), 260);
    }
}

/**
 * Kelime tabana çarptığında can azaltır, lazeri parlatır ve eğitici kart oluşturur
 */
function handleWordTouchGround(item) {
    playSound('incorrect');
    typingRushState.lives--;
    typingRushState.wordsLost++;

    // 1. Lazer çizgisi parıldasın
    triggerLaserFlash();

    // 2. Sahne kırmızı flaş efekti yapsın
    const stage = document.getElementById("typingStage");
    if (stage) {
        stage.classList.remove("penalty-flash");
        void stage.offsetWidth; // Force reflow
        stage.classList.add("penalty-flash");
    }

    // 3. EĞİTİCİ GERİ BİLDİRİM:
    const cleanTr = (item.tr || "").split(/[/,]/)[0].trim();
    const displayTr = cleanTr || item.tr;

    item.element.classList.remove("tier-1", "tier-2", "tier-3", "tier-4", "tier-5", "fw-targeted", "ground-hit");
    item.element.classList.add("mistake-ghost");
    item.element.innerHTML = `<span class="ghost-en">${item.en.toUpperCase()}</span><span class="ghost-arrow">➔</span><span class="ghost-tr">${displayTr}</span>`;

    // 1.2 saniye boyunca yukarı süzülüp şeffaflaştıktan sonra DOM'dan temizlenir
    setTimeout(() => {
        if (item.element && item.element.parentNode) {
            item.element.remove();
        }
    }, 1200);

    updateTypingRushUI();
}

/**
 * Sahneye tıklandığında metin kutusunun odaklanmasını korur
 */
function setupTypingRushFocusHandlers() {
    const stage = document.getElementById("typingStage");
    const inputEl = document.getElementById("typingRushInput");
    if (stage && inputEl && !stage.dataset.focusBound) {
        stage.dataset.focusBound = "true";
        stage.addEventListener("click", (e) => {
            if (typingRushState.isPlaying) {
                e.preventDefault();
                inputEl.focus({ preventScroll: true });
            }
        });
    }
}

/**
 * Mobil cihazlarda sanal klavye açıldığında sahne ve düşen kelimeleri orantısal olarak yeniden konumlandırır
 */
function rescaleFallingWords(newHeight) {
    const oldHeight = typingRushState.currentStageHeight || 480;
    if (oldHeight <= 0 || newHeight <= 0) return;

    const ratio = newHeight / oldHeight;

    typingRushState.fallingWords.forEach(item => {
        item.y = Math.max(0, item.y * ratio);
        item.element.style.transform = `translate3d(-50%, ${item.y}px, 0)`;
    });

    typingRushState.currentStageHeight = newHeight;
}

/**
 * VisualViewport API ile Mobil Klavyeyi Dinler
 */
function syncTypingRushViewport() {
    if (typeof window === 'undefined') return;
    const vv = window.visualViewport;
    const vvh = vv ? Math.round(vv.height) : window.innerHeight;
    const vvTop = vv ? Math.round(vv.offsetTop) : 0;

    document.documentElement.style.setProperty('--tr-vvh', `${vvh}px`);
    document.documentElement.style.setProperty('--tr-vv-top', `${vvTop}px`);

    const view = document.getElementById("typingRushView");
    if (!view || !view.classList.contains("active")) return;

    const isKeyboardOpen = (vv && vv.height < window.innerHeight * 0.82) || (window.innerWidth <= 767 && window.innerHeight <= 560);
    view.classList.toggle("keyboard-open", isKeyboardOpen);
    document.body.classList.toggle("keyboard-open", isKeyboardOpen);

    // Sahneyi anında yeni görünür yüksekliğe göre uyarla
    requestAnimationFrame(() => {
        const stage = document.getElementById("typingStage");
        if (stage && typingRushState.isPlaying) {
            rescaleFallingWords(stage.clientHeight);
        }
    });

    // Klavye açıldığında sayfanın kontrolsüz kaymasını sıfırla
    if (window.scrollY !== 0) {
        window.scrollTo(0, 0);
    }
}

function setupVisualViewportListener() {
    syncTypingRushViewport();
    if (typeof window !== 'undefined' && !window.__trViewportBound) {
        window.__trViewportBound = true;
        if (window.visualViewport) {
            window.visualViewport.addEventListener('resize', syncTypingRushViewport);
            window.visualViewport.addEventListener('scroll', syncTypingRushViewport);
        }
        window.addEventListener('resize', syncTypingRushViewport);
    }
}

/**
 * Kullanıcı Girişini Dinler (İngilizce Anlık ve Enter Eşleşme Kontrolü)
 */
function handleTypingInput(e) {
    if (!typingRushState.isPlaying) return;

    const inputEl = document.getElementById("typingRushInput");
    if (!inputEl) return;

    // Kullanıcının yazdığı İngilizce metin (küçük harfe normalize et)
    const rawVal = inputEl.value;
    const cleanVal = rawVal.trim().toLowerCase();

    // 1. EŞLEŞEN ÖN-EK HEDEF GÖSTERİMİ (Target highlight):
    // Kullanıcının yazdığı harflerle başlayan sahnedeki en alttaki kelimeyi parlat
    let bestTarget = null;
    let lowestTargetY = -999;
    if (cleanVal.length > 0) {
        for (let i = 0; i < typingRushState.fallingWords.length; i++) {
            const fw = typingRushState.fallingWords[i];
            if (fw.en.toLowerCase().startsWith(cleanVal)) {
                if (fw.y > lowestTargetY) {
                    lowestTargetY = fw.y;
                    bestTarget = fw;
                }
            }
        }
    }
    // Tüm kelimelerin targeted class'ını güncelle
    typingRushState.fallingWords.forEach(fw => {
        if (fw === bestTarget) {
            fw.element.classList.add("fw-targeted");
        } else {
            fw.element.classList.remove("fw-targeted");
        }
    });

    // 2. TAM EŞLEŞME KONTROLÜ (İngilizce kelime tamamlandığında):
    if (cleanVal.length >= 2) {
        let matchedIndex = -1;
        let lowestY = -999;

        for (let i = 0; i < typingRushState.fallingWords.length; i++) {
            const fw = typingRushState.fallingWords[i];
            if (fw.en.toLowerCase() === cleanVal) {
                if (fw.y > lowestY) {
                    lowestY = fw.y;
                    matchedIndex = i;
                }
            }
        }

        // Doğru Eşleşme Bulundu!
        if (matchedIndex !== -1) {
            const matchedItem = typingRushState.fallingWords[matchedIndex];
            destroyWord(matchedItem);

            // Diziden çıkar
            typingRushState.fallingWords.splice(matchedIndex, 1);

            // Inputu temizle ve hedefleri sıfırla
            inputEl.value = "";
            typingRushState.fallingWords.forEach(fw => fw.element.classList.remove("fw-targeted"));
            return;
        }
    }
}

/**
 * Enter/Space tuşuna basıldığında eşleşme yoksa hata titremesi verir (çift tetiklemeyi önler)
 */
function handleTypingKeyDown(e) {
    if (!typingRushState.isPlaying) return;
    if (e.key !== "Enter" && e.key !== " ") return;

    const inputEl = document.getElementById("typingRushInput");
    if (!inputEl) return;

    if (e.key === " ") {
        e.preventDefault(); // Boşluk karakterinin inputta kalmasını önle
    }

    const cleanVal = inputEl.value.trim().toLowerCase();
    if (cleanVal.length === 0) return;

    // Eşleşen bir kelime varsa input akışına bırak / anında kontrol et
    const hasExactMatch = typingRushState.fallingWords.some(fw => fw.en.toLowerCase() === cleanVal);
    if (hasExactMatch) {
        handleTypingInput(e);
        return;
    }

    // Hatalı yazımda input titremesi (feedback)
    inputEl.classList.remove("input-shake-error");
    void inputEl.offsetWidth; // Reflow
    inputEl.classList.add("input-shake-error");
    setTimeout(() => inputEl.classList.remove("input-shake-error"), 300);
}

/**
 * Kelime doğru yazıldığında patlar, puan verir ve yok olur
 */
function destroyWord(item) {
    playSound('correct');

    // Telaffuzu seslendir (Opsiyonel mikro-ödül)
    if (typeof pronounceSentence === 'function') {
        pronounceSentence(item.en, 1.2);
    }

    // Skor hesaplama: Kelime harf uzunluğu ve yükseklik riski bonusu (Hafıza Modunda 2x!)
    const letterBonus = Math.max(1, item.en.length) * 15;
    const heightBonus = Math.max(40, Math.round(item.y / 3));
    const basePoints = 80 + letterBonus + heightBonus;
    const earnedPoints = typingRushState.memoryMode ? basePoints * 2 : basePoints;
    typingRushState.score += earnedPoints;
    typingRushState.wordsDestroyed++;

    // Yüzen Puan Efekti
    createFloatingScore(earnedPoints, item.element.style.left, `${item.y}px`);

    // Patlama animasyonu
    item.element.classList.remove("fw-targeted");
    item.element.classList.add("destroyed");
    setTimeout(() => {
        if (item.element && item.element.parentNode) {
            item.element.remove();
        }
    }, 350);

    // Zorluk Seviyesini Kontrol Et & Artır
    const prevLevel = typingRushState.level;
    let newLevel = 1;
    if (typingRushState.score >= 2000) newLevel = 5;
    else if (typingRushState.score >= 1300) newLevel = 4;
    else if (typingRushState.score >= 700) newLevel = 3;
    else if (typingRushState.score >= 250) newLevel = 2;

    if (newLevel > prevLevel) {
        typingRushState.level = newLevel;
        const config = TYPING_RUSH_DIFFICULTY[newLevel] || TYPING_RUSH_DIFFICULTY[5];
        typingRushState.baseSpeed = config.baseSpeed;
        typingRushState.spawnIntervalMs = config.spawnIntervalMs;

        // Seviye atlama bildirimi göster
        showLevelUpBanner(newLevel, config.name);
    }

    updateTypingRushUI();
}

/**
 * Seviye Atlandığında Ekranda Şık Bir Bildirim Gösterir
 */
function showLevelUpBanner(level, levelName) {
    const stage = document.getElementById("typingStage");
    if (!stage) return;

    // Seviye atlama efekti
    playSound('correct');

    const banner = document.createElement("div");
    banner.className = "typing-levelup-banner";
    banner.innerText = `⚡ Seviye ${level}: ${levelName}!`;
    stage.appendChild(banner);

    setTimeout(() => banner.remove(), 1600);
}

/**
 * Patlayan kelimenin üzerinde +150 gibi uçan puan oluşturur
 */
function createFloatingScore(points, left, top) {
    const stage = document.getElementById("typingStage");
    if (!stage) return;

    const floater = document.createElement("div");
    floater.className = "floating-score";
    floater.innerText = `+${points}`;
    floater.style.left = left;
    floater.style.top = top;

    stage.appendChild(floater);
    setTimeout(() => floater.remove(), 600);
}

/**
 * Canlar, Skor ve Seviye UI Güncellemesi
 */
function updateTypingRushUI() {
    const scoreEl = document.getElementById("typingRushScore");
    const levelEl = document.getElementById("typingRushLevel");
    const livesBox = document.getElementById("typingRushLives");

    if (scoreEl) scoreEl.innerText = `🏆 ${typingRushState.score}`;
    if (levelEl) {
        const config = TYPING_RUSH_DIFFICULTY[typingRushState.level] || { name: "Usta", shortName: "Usta" };
        const isMobile = typeof window !== 'undefined' && window.innerWidth <= 767;
        levelEl.innerText = isMobile
            ? `Lv. ${typingRushState.level} • ${config.shortName || config.name}`
            : `Lv. ${typingRushState.level} (${config.name})`;
    }

    if (livesBox) {
        let heartsHTML = "";
        for (let i = 1; i <= 3; i++) {
            if (i <= typingRushState.lives) {
                heartsHTML += `<span class="heart-icon">❤️</span>`;
            } else {
                heartsHTML += `<span class="heart-icon lost">🖤</span>`;
            }
        }
        livesBox.innerHTML = heartsHTML;
    }
}

/**
 * Canlar bittiğinde oyunu sonlandırır
 */
function endTypingRushGame() {
    typingRushState.isPlaying = false;
    clearTimeout(typingRushState.spawnTimer);
    if (typingRushState.animFrameId) {
        cancelAnimationFrame(typingRushState.animFrameId);
    }

    // En iyi skoru kaydet
    const bestScore = parseInt(localStorage.getItem('lingofox_typing_rush_best') || '0', 10);
    if (typingRushState.score > bestScore) {
        localStorage.setItem('lingofox_typing_rush_best', typingRushState.score);
    }

    // Günlük pratik geçmişine kaydet
    if (typeof window !== 'undefined' && window.StreakService) {
        window.StreakService.recordActivity('arcade', `Düşen Kelimeler (${typingRushState.score} Puan)`);
    }

    if (typeof QuestService !== 'undefined') {
        QuestService.recordProgress('arcade', 1);
    }

    if (typeof AchievementService !== 'undefined') {
        AchievementService.checkAchievements('arcade_game', {
            arcadeScore: typingRushState.score,
            typingRushDestroyed: typingRushState.wordsDestroyed
        });
    }

    // Supabase Loglama (Bağlantı varsa)
    if (typeof window !== 'undefined' && window.dbService && window.dbService.isReady()) {
        window.dbService.logPracticeAttempt({
            sentenceId: 'arcade_typing_rush',
            mode: 'typing_rush',
            userTranscript: `Score: ${typingRushState.score}, Destroyed: ${typingRushState.wordsDestroyed}, Missed: ${typingRushState.wordsLost}, MaxLevel: ${typingRushState.level}`,
            accuracyScore: Math.min(100, Math.round(typingRushState.score / 25)),
            evaluatedDiff: []
        });
    }

    // Modalı Doldur ve Göster
    const finalScoreEl = document.getElementById("trFinalScore");
    const finalDestroyedEl = document.getElementById("trFinalDestroyed");
    const finalLostEl = document.getElementById("trFinalLost");
    if (finalScoreEl) finalScoreEl.innerText = typingRushState.score;
    if (finalDestroyedEl) finalDestroyedEl.innerText = typingRushState.wordsDestroyed;
    if (finalLostEl) finalLostEl.innerText = typingRushState.wordsLost;

    const modal = document.getElementById("typingRushModal");
    if (modal) modal.style.display = "flex";
}

/**
 * Modaldan yeniden başlat
 */
function restartTypingRush() {
    startTypingRushGame();
}

/**
 * Ana Menüye Döner
 */
function exitTypingRushToMenu() {
    document.body.classList.remove('in-arcade-mode');
    const view = document.getElementById("typingRushView");
    if (view) view.classList.remove("keyboard-open");
    typingRushState.isPlaying = false;
    clearTimeout(typingRushState.spawnTimer);
    if (typingRushState.animFrameId) {
        cancelAnimationFrame(typingRushState.animFrameId);
    }
    const modal = document.getElementById("typingRushModal");
    if (modal) modal.style.display = "none";
    backToMainMenu();
}

function toggleTypingRushMemoryMode() {
    typingRushState.memoryMode = !typingRushState.memoryMode;
    const btn = document.getElementById("trMemoryModeBtn");
    if (btn) {
        btn.classList.toggle("active", typingRushState.memoryMode);
        btn.innerText = typingRushState.memoryMode ? "🧠 Hafıza: AÇIK (2x)" : "🧠 Hafıza (2x)";
    }
    if (typeof playSound === "function") playSound("click");
    if (typingRushState.isPlaying) {
        startTypingRushGame();
    }
}

// Global Window Nesnesine Bağla
if (typeof window !== 'undefined') {
    window.typingRushState = typingRushState;
    window.openTypingRushMode = openTypingRushMode;
    window.startTypingRushGame = startTypingRushGame;
    window.toggleTypingRushMemoryMode = toggleTypingRushMemoryMode;
    window.handleTypingInput = handleTypingInput;
    window.handleTypingKeyDown = handleTypingKeyDown;
    window.restartTypingRush = restartTypingRush;
    window.exitTypingRushToMenu = exitTypingRushToMenu;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        TYPING_RUSH_DIFFICULTY,
        typingRushState,
        prepareTieredPools,
        getNextWordForCurrentLevel,
        handleTypingInput,
        handleTypingKeyDown,
        destroyWord,
        startTypingRushGame,
        endTypingRushGame
    };
}
