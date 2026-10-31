// =========================================================================
// --- TYPING RUSH ARCADE CONTROLLER (DÜŞEN KELİMELER) ---
// =========================================================================

// Zorluk Kademeleri ve Hız/Aralık Yapılandırması:
const TYPING_RUSH_DIFFICULTY = {
    1: { name: "A1 Başlangıç", baseSpeed: 0.65, spawnIntervalMs: 3000 },
    2: { name: "A2 Kolay", baseSpeed: 0.85, spawnIntervalMs: 2600 },
    3: { name: "B1 Orta", baseSpeed: 1.05, spawnIntervalMs: 2200 },
    4: { name: "B2 İleri", baseSpeed: 1.25, spawnIntervalMs: 1850 },
    5: { name: "C1 Usta", baseSpeed: 1.45, spawnIntervalMs: 1550 }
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
    currentStageHeight: 480
};

/**
 * Türkçe Karakterleri ve Noktalamaları Esneterek Normalize Eder
 */
function normalizeTurkish(str) {
    if (!str) return "";
    return str
        .replace(/İ/g, "i")
        .replace(/I/g, "i")
        .replace(/ı/g, "i")
        .toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/ğ/g, "g")
        .replace(/ü/g, "u")
        .replace(/ş/g, "s")
        .replace(/ö/g, "o")
        .replace(/ç/g, "c")
        .replace(/['".,!?:;\-_()]/g, "")
        .trim();
}

/**
 * Kullanıcı girdisi ile kelimenin Türkçe karşılıklarını karşılaştırır
 */
function isTurkishTranslationMatch(userInput, targetTurkish) {
    const normInput = normalizeTurkish(userInput);
    if (!normInput) return false;

    // Parantez içindeki açıklamaları temizle (örn: "Gitmek (bir yere)")
    const cleanTarget = targetTurkish.replace(/\([^)]*\)/g, "").trim();
    const rawParts = cleanTarget.split(/[/,]/).map(v => v.trim()).filter(Boolean);
    const variations = rawParts.map(v => normalizeTurkish(v));

    // Tam eşleşme veya alternatiflerden birinin eşleşmesi
    if (variations.includes(normInput)) return true;

    // Tam orijinal çevirinin normalize haliyle eşleşmesi
    if (normalizeTurkish(targetTurkish) === normInput) return true;

    // Fiil kökü esnekliği: "gitmek" için "git", "yapmak" için "yap" da kabul edilir
    for (const v of variations) {
        if (v.endsWith("mek") && v.slice(0, -3) === normInput) return true;
        if (v.endsWith("mak") && v.slice(0, -3) === normInput) return true;
    }

    return false;
}

/**
 * 3000 Kelimelik Oxford CEFR veritabanını 5 zorluk kademesine (Tier) ayırır:
 * Tier 1: A1 Seviyesi (Başlangıç - Kısa ve kolay kelimeler)
 * Tier 2: A2 Seviyesi (Kolay)
 * Tier 3: B1 Seviyesi (Orta)
 * Tier 4: B2 Seviyesi (İleri)
 * Tier 5: C1 Seviyesi (Usta / Zor)
 */
function prepareTieredPools() {
    const tiers = { 1: [], 2: [], 3: [], 4: [], 5: [] };
    const a1Short = [];
    const a1Rest = [];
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

    rawList.forEach(item => {
        if (!item || !item.word || !item.meaning) return;
        const en = item.word.replace(/\([^)]*\)/g, '').split(',')[0].trim();
        const tr = item.meaning.replace(/\([^)]*\)/g, '').trim();
        const level = (item.level || 'A1').toUpperCase();

        if (!en || !tr || en.length < 2 || en.length > 20) return;
        const key = en.toLowerCase();
        if (seen.has(key)) return;
        seen.add(key);

        if (level === 'A1') {
            if (en.length <= 5) a1Short.push({ en, tr, tier: 1 });
            else a1Rest.push({ en, tr, tier: 1 });
        } else if (level === 'A2') {
            tiers[2].push({ en, tr, tier: 2 });
        } else if (level === 'B1') {
            tiers[3].push({ en, tr, tier: 3 });
        } else if (level === 'B2') {
            tiers[4].push({ en, tr, tier: 4 });
        } else if (level === 'C1') {
            tiers[5].push({ en, tr, tier: 5 });
        } else {
            tiers[2].push({ en, tr, tier: 2 });
        }
    });

    const shuffle = (arr) => {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    };

    // Tier 1 için: Önce kısa 3-5 harfli A1 kelimeleri, ardından diğer A1 kelimeleri gelsin
    shuffle(a1Short);
    shuffle(a1Rest);
    tiers[1] = [...a1Short, ...a1Rest];

    shuffle(tiers[2]);
    shuffle(tiers[3]);
    shuffle(tiers[4]);
    shuffle(tiers[5]);

    typingRushState.tiers = tiers;
    typingRushState.tierIndices = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
}

/**
 * Mevcut seviyeye göre uygun kademeden kelime seçer
 */
function getNextWordForCurrentLevel() {
    const lvl = typingRushState.level;
    let chosenTier = 1;

    // Seviyeye göre kademe dağılımı (Kolaydan zora yumuşak geçiş)
    const roll = Math.random();
    if (lvl === 1) {
        chosenTier = 1; // 1. Seviye: %100 çok kolay A1 kelimeler
    } else if (lvl === 2) {
        chosenTier = roll < 0.75 ? 2 : 1; // 2. Seviye: %75 Tier 2, %25 Tier 1
    } else if (lvl === 3) {
        chosenTier = roll < 0.70 ? 3 : (roll < 0.90 ? 2 : 1);
    } else if (lvl === 4) {
        chosenTier = roll < 0.70 ? 4 : (roll < 0.90 ? 3 : 2);
    } else {
        // Seviye 5 ve üzeri
        chosenTier = roll < 0.65 ? 5 : (roll < 0.90 ? 4 : 3);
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

    let idx = typingRushState.tierIndices[chosenTier];
    if (idx >= pool.length) {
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
    document.body.classList.add('in-arcade-mode');
    switchView("active", "typingRushView");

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

    // Yatay eksende güvenli aralık (%23 ile %77 arası), ekran kenarlarına taşmayı önler
    const randomXPercent = Math.floor(Math.random() * 54) + 23;

    // DOM Elementi oluştur
    const wordEl = document.createElement("div");
    wordEl.className = `falling-word tier-${item.tier || 1}`;
    wordEl.innerText = item.en;
    wordEl.style.left = `${randomXPercent}%`;
    wordEl.style.transform = `translate3d(-50%, -30px, 0)`;

    stage.appendChild(wordEl);

    // Hıza hafif rastlantısallık kat
    const randomSpeedVariation = (Math.random() * 0.2) - 0.1;
    const wordSpeed = Math.max(0.5, typingRushState.baseSpeed + randomSpeedVariation);

    typingRushState.fallingWords.push({
        id: 'fw_' + Math.random().toString(36).substring(2, 9),
        en: item.en,
        tr: item.tr,
        tier: item.tier || 1,
        y: -30,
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
    const stageHeight = stage ? stage.clientHeight : 480;

    // Mobil sanal klavye açıldığında/kapandığında kelimelerin aniden lazer çizgisine çarpmasını önle:
    if (typingRushState.currentStageHeight && Math.abs(typingRushState.currentStageHeight - stageHeight) > 10) {
        rescaleFallingWords(stageHeight);
    }

    // Klavye açıkken ekran boyutu daraldığında (örn: 220px), düşüş hızını sahne yüksekliğine oranla (heightScale) ayarla
    // Böylece mobil ekranda kelime anında yere düşmez, oyuncuya masaüstü ile eşit tepki süresi (saniye) tanınır!
    const heightScale = Math.max(0.60, Math.min(1.15, stageHeight / 480));
    const dangerLimit = stageHeight - 44; // Taban lazer tehlike çizgisi

    const remainingWords = [];

    for (let i = 0; i < typingRushState.fallingWords.length; i++) {
        const item = typingRushState.fallingWords[i];

        // Aşağı doğru hareket ettir (GPU translate3d ile 60 FPS reflow'suz akıcılık)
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
 * Kelime tabana çarptığında can azaltır, lazeri parlatır ve eğitici Türkçe karşılık kartı oluşturur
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

    // 3. EĞİTİCİ GERİ BİLDİRİM: Kelime anında yok olmaz!
    // Kutu olduğu yerde durup mercan kırmızısına (#ef4444) döner ve içinde kelimenin Türkçe karşılığı belirir (Örn: Beach ➔ Plaj)
    const cleanTr = (item.tr || "").split(/[/,]/)[0].trim();
    const displayTr = cleanTr || item.tr;

    item.element.classList.remove("tier-1", "tier-2", "tier-3", "tier-4", "tier-5", "ground-hit");
    item.element.classList.add("mistake-ghost");
    item.element.innerHTML = `<span class="ghost-en">${item.en}</span><span class="ghost-arrow">➔</span><span class="ghost-tr">${displayTr}</span>`;

    // 1.2 saniye boyunca yukarı süzülüp şeffaflaştıktan sonra DOM'dan temizlenir
    setTimeout(() => {
        if (item.element && item.element.parentNode) {
            item.element.remove();
        }
    }, 1200);

    updateTypingRushUI();
}

/**
 * Sahneye veya oyun alanına tıklandığında metin kutusunun odaklanmasını korur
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
 * Sahne boyutu veya klavye değiştiğinde havadaki kelimelerin Y koordinatını güvenle ölçekler
 */
function rescaleFallingWords(newStageHeight) {
    if (!typingRushState.isPlaying || !newStageHeight) return;
    const oldHeight = typingRushState.currentStageHeight || newStageHeight;

    if (oldHeight > 0 && Math.abs(oldHeight - newStageHeight) > 10) {
        const scaleRatio = newStageHeight / oldHeight;
        const maxSafeY = Math.max(0, newStageHeight - 55);

        for (let i = 0; i < typingRushState.fallingWords.length; i++) {
            const w = typingRushState.fallingWords[i];
            if (w && w.y > 0) {
                w.y = Math.min(maxSafeY, Math.max(0, w.y * scaleRatio));
                if (w.element) {
                    w.element.style.top = `${w.y}px`;
                }
            }
        }
    }
    typingRushState.currentStageHeight = newStageHeight;
}

/**
 * Mobil sanal klavye açıldığında visualViewport üzerinden algılar ve UI'ı optimize eder
 */
function setupVisualViewportListener() {
    if (window.visualViewport && !window._typingRushViewportBound) {
        window._typingRushViewportBound = true;

        const handleViewportChange = () => {
            const view = document.getElementById("typingRushView");
            if (!view || !view.classList.contains("active")) return;

            // Klavye açıldığında visualViewport yüksekliği pencere yüksekliğinin %80'inin altına düşer
            const vpHeight = window.visualViewport.height;
            const isKeyboardOpen = vpHeight < window.innerHeight * 0.80;
            view.classList.toggle("keyboard-open", isKeyboardOpen);
            document.body.classList.toggle("keyboard-open", isKeyboardOpen);

            // Sahneyi anında yeni görünür yüksekliğe göre uyarla
            const stage = document.getElementById("typingStage");
            if (stage && typingRushState.isPlaying) {
                rescaleFallingWords(stage.clientHeight);
            }

            // Klavye açıldığında sayfanın kontrolsüz kaymasını sıfırla
            window.scrollTo(0, 0);
        };

        window.visualViewport.addEventListener('resize', handleViewportChange);
        window.visualViewport.addEventListener('scroll', () => {
            const view = document.getElementById("typingRushView");
            if (view && view.classList.contains("active")) {
                window.scrollTo(0, 0);
            }
        });
    }
}

/**
 * Kullanıcı Girişini Dinler (Enter veya Anlık Kontrol)
 */
function handleTypingInput(e) {
    if (!typingRushState.isPlaying) return;

    const inputEl = document.getElementById("typingRushInput");
    if (!inputEl) return;

    const val = inputEl.value.trim();

    // Enter tuşuna basıldığında veya kelime eşleştiğinde
    if (e.key === "Enter" || e.type === "input") {
        if (!val) return;

        // Sahnedeki en aşağıya yakın (en tehlikeli) eşleşen kelimeyi bul
        let matchedIndex = -1;
        let lowestY = -999;

        for (let i = 0; i < typingRushState.fallingWords.length; i++) {
            const fw = typingRushState.fallingWords[i];
            if (isTurkishTranslationMatch(val, fw.tr)) {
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

            // Inputu temizle
            inputEl.value = "";
        } else if (e.key === "Enter") {
            // Yanlış yazılıp Enter'a basıldıysa input kutusu hafifçe titrer
            inputEl.style.transform = "translateX(5px)";
            setTimeout(() => inputEl.style.transform = "translateX(0)", 150);
        }
    }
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

    // Skor hesaplama: Aşağı indikçe daha yüksek risk = daha çok puan
    const heightBonus = Math.max(50, Math.round(item.y / 3));
    const earnedPoints = 100 + heightBonus;
    typingRushState.score += earnedPoints;
    typingRushState.wordsDestroyed++;

    // Yüzen Puan Efekti
    createFloatingScore(earnedPoints, item.element.style.left, `${item.y}px`);

    // Patlama animasyonu
    item.element.classList.add("destroyed");
    setTimeout(() => item.element.remove(), 350);

    // Zorluk Seviyesini Kontrol Et & Artır
    const prevLevel = typingRushState.level;
    let newLevel = 1;
    if (typingRushState.score >= 2300) newLevel = 5;
    else if (typingRushState.score >= 1500) newLevel = 4;
    else if (typingRushState.score >= 850) newLevel = 3;
    else if (typingRushState.score >= 350) newLevel = 2;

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
        const config = TYPING_RUSH_DIFFICULTY[typingRushState.level] || { name: "Usta" };
        levelEl.innerText = `Lv. ${typingRushState.level} (${config.name})`;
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
    document.getElementById("trFinalScore").innerText = typingRushState.score;
    document.getElementById("trFinalDestroyed").innerText = typingRushState.wordsDestroyed;
    document.getElementById("trFinalLost").innerText = typingRushState.wordsLost;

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

// Global Window Nesnesine Bağla
if (typeof window !== 'undefined') {
    window.typingRushState = typingRushState;
    window.openTypingRushMode = openTypingRushMode;
    window.startTypingRushGame = startTypingRushGame;
    window.handleTypingInput = handleTypingInput;
    window.restartTypingRush = restartTypingRush;
    window.exitTypingRushToMenu = exitTypingRushToMenu;
}
