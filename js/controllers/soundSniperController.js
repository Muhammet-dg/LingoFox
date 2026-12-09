// =========================================================================
// --- SOUND SNIPER ARCADE CONTROLLER (🎧 SES AVCISI: YAZISIZ KULAK REFLEKSİ) ---
// =========================================================================
// Ekranda İngilizce yazı olmadan kulağa göre hedef vurma oyunu:
// Dalga 1-5: Anlam Avı (İngilizce ses -> Türkçe anlam)
// Dalga 6+: İkiz Ses Düellosu (quiet/quite/quit, walk/work, three/tree...)

const SOUND_SNIPER_MINIMAL_PAIRS = [
    { group: ["quiet", "quite", "quit", "quick"], meanings: { quiet: "sessiz", quite: "oldukça", quit: "bırakmak", quick: "hızlı" } },
    { group: ["three", "tree", "free", "through"], meanings: { three: "üç", tree: "ağaç", free: "özgür / ücretsiz", through: "içinden" } },
    { group: ["through", "though", "thought", "tough"], meanings: { through: "içinden", though: "-e rağmen", thought: "düşünce", tough: "zorlu, sert" } },
    { group: ["walk", "work", "woke", "wall"], meanings: { walk: "yürümek", work: "çalışmak", woke: "uyandı", wall: "duvar" } },
    { group: ["live", "leave", "life", "leaf"], meanings: { live: "yaşamak", leave: "ayrılmak", life: "hayat", leaf: "yaprak" } },
    { group: ["ship", "sheep", "shop", "shape"], meanings: { ship: "gemi", sheep: "koyun", shop: "dükkân", shape: "şekil" } },
    { group: ["want", "went", "wind", "win"], meanings: { want: "istemek", went: "gitti", wind: "rüzgâr", win: "kazanmak" } },
    { group: ["desert", "dessert", "deserve", "design"], meanings: { desert: "çöl", dessert: "tatlı", deserve: "hak etmek", design: "tasarım" } },
    { group: ["affect", "effect", "effort", "afford"], meanings: { affect: "etkilemek", effect: "etki", effort: "çaba", afford: "maddi gücü yetmek" } },
    { group: ["loose", "lose", "lost", "close"], meanings: { loose: "gevşek, bol", lose: "kaybetmek", lost: "kayıp", close: "yakın / kapatmak" } },
    { group: ["advice", "advise", "device", "divide"], meanings: { advice: "tavsiye (isim)", advise: "tavsiye etmek (fiil)", device: "cihaz", divide: "bölmek" } },
    { group: ["breath", "breathe", "bread", "break"], meanings: { breath: "nefes (isim)", breathe: "nefes almak (fiil)", bread: "ekmek", break: "kırmak / mola" } },
    { group: ["adapt", "adopt", "adult", "addict"], meanings: { adapt: "uyum sağlamak", adopt: "benimsemek / evlat edinmek", adult: "yetişkin", addict: "bağımlı" } },
    { group: ["bought", "brought", "bright", "broad"], meanings: { bought: "satın aldı", brought: "getirdi", bright: "parlak", broad: "geniş" } },
    { group: ["cheap", "chip", "cheek", "check"], meanings: { cheap: "ucuz", chip: "çip / cips", cheek: "yanak", check: "kontrol etmek" } },
    { group: ["feel", "fill", "fall", "full"], meanings: { feel: "hissetmek", fill: "doldurmak", fall: "düşmek", full: "dolu" } },
    { group: ["heat", "hit", "hat", "heart"], meanings: { heat: "ısı, sıcaklık", hit: "vurmak", hat: "şapka", heart: "kalp" } },
    { group: ["sleep", "slip", "slope", "slap"], meanings: { sleep: "uyumak", slip: "kaymak", slope: "eğim, yamaç", slap: "tokatlamak" } },
    { group: ["seat", "sit", "set", "sight"], meanings: { seat: "koltuk", sit: "oturmak", set: "ayarlamak / takım", sight: "görüş, manzara" } },
    { group: ["pool", "pull", "pill", "pole"], meanings: { pool: "havuz", pull: "çekmek", pill: "hap", pole: "direk / kutup" } },
    { group: ["price", "prize", "pride", "prime"], meanings: { price: "fiyat", prize: "ödül", pride: "gurur", prime: "başlıca, asal" } },
    { group: ["glass", "grass", "class", "glance"], meanings: { glass: "cam / bardak", grass: "çimen", class: "sınıf", glance: "göz atmak" } },
    { group: ["light", "right", "night", "flight"], meanings: { light: "ışık / hafif", right: "doğru / sağ", night: "gece", flight: "uçuş" } },
    { group: ["west", "vest", "best", "rest"], meanings: { west: "batı", vest: "yelek", best: "en iyi", rest: "dinlenmek" } },
    { group: ["wine", "vine", "fine", "line"], meanings: { wine: "şarap", vine: "asma", fine: "iyi / para cezası", line: "çizgi / sıra" } },
    { group: ["think", "sink", "thank", "thick"], meanings: { think: "düşünmek", sink: "batmak / lavabo", thank: "teşekkür etmek", thick: "kalın" } },
    { group: ["bad", "bed", "bat", "bet"], meanings: { bad: "kötü", bed: "yatak", bat: "yarasa / sopa", bet: "bahis" } },
    { group: ["pan", "pen", "pin", "pain"], meanings: { pan: "tava", pen: "kalem", pin: "iğne", pain: "ağrı, acı" } },
    { group: ["later", "latter", "letter", "ladder"], meanings: { later: "daha sonra", latter: "ikincisi, sonuncusu", letter: "mektup / harf", ladder: "merdiven" } },
    { group: ["coast", "cost", "cast", "coat"], meanings: { coast: "kıyı, sahil", cost: "maliyet", cast: "oyuncu kadrosu", coat: "palto, mont" } },
    { group: ["word", "world", "work", "ward"], meanings: { word: "kelime", world: "dünya", work: "iş, çalışmak", ward: "koğuş" } }
];

const soundSniperState = {
    mode: "mixed", // 'mixed' | 'meaning' | 'twins'
    wave: 1,
    lives: 3,
    score: 0,
    combo: 0,
    bestCombo: 0,
    hits: 0,
    isPlaying: false,
    answered: false,
    currentQ: null,
    roundTimerId: null,
    roundDeadline: 0,
    roundDurationMs: 8000,
    vocabPool: [],
    vocabIdx: 0
};

function prepareSoundSniperPool() {
    let raw = (typeof window !== "undefined" && Array.isArray(window.vocabularyList)) ? [...window.vocabularyList] : [];
    if (typeof SRSService !== "undefined" && typeof SRSService.getSmartArcadePool === "function" && raw.length > 0) {
        const smart = SRSService.getSmartArcadePool(raw);
        const shuffle = (arr) => {
            const c = [...arr];
            for (let i = c.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [c[i], c[j]] = [c[j], c[i]];
            }
            return c;
        };
        raw = [...shuffle(smart.priority), ...shuffle(smart.inLevel), ...shuffle(smart.rest)];
    }
    return raw.filter(w => w && w.word && w.meaning && /^[a-zA-Z\s'-]{2,18}$/.test(w.word.replace(/\([^)]*\)/g, "").split(",")[0].trim()));
}

function openSoundSniperMode() {
    if (typeof playSound === "function") playSound("click");
    switchView("active", "soundSniperView");
    startSoundSniperGame();
}

function setSoundSniperMode(mode) {
    soundSniperState.mode = mode || "mixed";
    ["mixed", "meaning", "twins"].forEach(m => {
        const btn = document.getElementById(`ssMode_${m}`);
        if (btn) btn.classList.toggle("active", soundSniperState.mode === m);
    });
    startSoundSniperGame();
}

function startSoundSniperGame() {
    clearInterval(soundSniperState.roundTimerId);
    soundSniperState.wave = 1;
    soundSniperState.lives = 3;
    soundSniperState.score = 0;
    soundSniperState.combo = 0;
    soundSniperState.bestCombo = 0;
    soundSniperState.hits = 0;
    soundSniperState.isPlaying = true;
    soundSniperState.answered = false;
    soundSniperState.vocabPool = prepareSoundSniperPool();
    soundSniperState.vocabIdx = 0;

    const modal = document.getElementById("soundSniperModal");
    if (modal) modal.style.display = "none";

    updateSoundSniperHUD();
    nextSoundSniperWave();
}

function getSoundSniperSpeechRate() {
    if (soundSniperState.wave <= 3) return 0.92;
    if (soundSniperState.wave <= 8) return 1.0;
    return 1.12;
}

function updateSoundSniperHUD() {
    const scoreEl = document.getElementById("ssScore");
    const waveEl = document.getElementById("ssWave");
    const livesEl = document.getElementById("ssLives");
    const speedEl = document.getElementById("ssSpeedBadge");

    if (scoreEl) scoreEl.innerText = soundSniperState.score;
    if (waveEl) waveEl.innerText = `Dalga ${soundSniperState.wave}`;
    if (livesEl) {
        livesEl.innerText = "❤️".repeat(Math.max(0, soundSniperState.lives)) + "🖤".repeat(Math.max(0, 3 - soundSniperState.lives));
    }
    if (speedEl) {
        const rate = getSoundSniperSpeechRate();
        speedEl.innerText = rate > 1.0 ? `⚡ ${rate}x Native` : `🎧 ${rate}x`;
    }
}

function buildSoundSniperQuestion() {
    const useTwins = soundSniperState.mode === "twins" ||
        (soundSniperState.mode === "mixed" && soundSniperState.wave >= 6 && soundSniperState.wave % 2 === 0);

    if (useTwins) {
        const pair = SOUND_SNIPER_MINIMAL_PAIRS[Math.floor(Math.random() * SOUND_SNIPER_MINIMAL_PAIRS.length)];
        const targetEn = pair.group[Math.floor(Math.random() * pair.group.length)];
        const opts = [...pair.group].sort(() => Math.random() - 0.5);
        return {
            isTwins: true,
            spokenEn: targetEn,
            correctLabel: targetEn,
            meaningTr: pair.meanings[targetEn] || "",
            options: opts,
            badge: "👯 İkiz Ses Düellosu"
        };
    }

    // Anlam Avı: İngilizce ses -> 4 Türkçe anlam
    if (soundSniperState.vocabIdx >= soundSniperState.vocabPool.length) {
        soundSniperState.vocabIdx = 0;
    }
    const item = soundSniperState.vocabPool[soundSniperState.vocabIdx++];
    if (!item) return null;

    const cleanEn = item.word.replace(/\([^)]*\)/g, "").split(",")[0].trim();
    const cleanTr = item.meaning.replace(/\([^)]*\)/g, "").split(/[,/]/)[0].trim();

    const distractors = [];
    const used = new Set([cleanTr.toLowerCase()]);
    const poolLen = soundSniperState.vocabPool.length;
    for (let tries = 0; tries < 50 && distractors.length < 3; tries++) {
        const cand = soundSniperState.vocabPool[Math.floor(Math.random() * poolLen)];
        if (!cand || cand.id === item.id) continue;
        const cTr = cand.meaning.replace(/\([^)]*\)/g, "").split(/[,/]/)[0].trim();
        if (!cTr || used.has(cTr.toLowerCase())) continue;
        used.add(cTr.toLowerCase());
        distractors.push(cTr);
    }

    const opts = [cleanTr, ...distractors].sort(() => Math.random() - 0.5);
    return {
        isTwins: false,
        spokenEn: cleanEn,
        correctLabel: cleanTr,
        meaningTr: cleanTr,
        options: opts,
        badge: `🎧 Anlam Avı • ${item.level || "A1"}`
    };
}

function nextSoundSniperWave() {
    if (!soundSniperState.isPlaying) return;
    clearInterval(soundSniperState.roundTimerId);

    const q = buildSoundSniperQuestion();
    if (!q) {
        endSoundSniperGame();
        return;
    }

    soundSniperState.currentQ = q;
    soundSniperState.answered = false;
    soundSniperState.roundDurationMs = Math.max(5500, 8200 - soundSniperState.wave * 180);
    soundSniperState.roundDeadline = Date.now() + soundSniperState.roundDurationMs;

    updateSoundSniperHUD();

    const badgeEl = document.getElementById("ssRoundBadge");
    if (badgeEl) badgeEl.innerText = q.badge;

    const revealEl = document.getElementById("ssRevealBox");
    if (revealEl) {
        revealEl.style.display = "none";
        revealEl.innerText = "";
    }

    const grid = document.getElementById("ssTargetsGrid");
    if (grid) {
        grid.innerHTML = "";
        q.options.forEach((optText) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "ss-target-btn";
            if (q.isTwins) {
                btn.classList.add("notranslate");
                btn.setAttribute("lang", "en");
                btn.setAttribute("translate", "no");
            }
            btn.innerText = optText;
            btn.addEventListener("click", () => handleSoundSniperPick(btn, optText));
            grid.appendChild(btn);
        });
    }

    // Sesi otomatik oku
    soundSniperReplay(getSoundSniperSpeechRate());

    // Geri sayım çubuğu
    const barEl = document.getElementById("ssTimerFill");
    soundSniperState.roundTimerId = setInterval(() => {
        if (!soundSniperState.isPlaying || soundSniperState.answered) return;
        const left = soundSniperState.roundDeadline - Date.now();
        const pct = Math.max(0, (left / soundSniperState.roundDurationMs) * 100);
        if (barEl) barEl.style.width = `${pct}%`;
        if (left <= 0) {
            handleSoundSniperTimeout();
        }
    }, 60);
}

function soundSniperReplay(rateOverride = null) {
    const q = soundSniperState.currentQ;
    if (!q) return;
    const rate = typeof rateOverride === "number" ? rateOverride : getSoundSniperSpeechRate();

    const orb = document.getElementById("ssAudioOrb");
    if (orb) {
        orb.classList.remove("is-pulsing");
        void orb.offsetWidth;
        orb.classList.add("is-pulsing");
    }

    if (typeof pronounceSentence === "function") {
        pronounceSentence(q.spokenEn, rate);
    } else if (typeof pronounceWord === "function") {
        pronounceWord(q.spokenEn);
    }
}

function handleSoundSniperPick(btn, pickedLabel) {
    if (!soundSniperState.isPlaying || soundSniperState.answered || !soundSniperState.currentQ) return;
    soundSniperState.answered = true;
    clearInterval(soundSniperState.roundTimerId);

    const q = soundSniperState.currentQ;
    const isCorrect = pickedLabel.trim().toLowerCase() === q.correctLabel.trim().toLowerCase();

    const allBtns = document.querySelectorAll("#ssTargetsGrid .ss-target-btn");
    allBtns.forEach(b => {
        b.disabled = true;
        if (b.innerText.trim().toLowerCase() === q.correctLabel.trim().toLowerCase()) {
            b.classList.add("is-hit");
        }
    });

    const revealEl = document.getElementById("ssRevealBox");
    if (isCorrect) {
        soundSniperState.hits++;
        soundSniperState.combo++;
        if (soundSniperState.combo > soundSniperState.bestCombo) soundSniperState.bestCombo = soundSniperState.combo;

        const timeBonus = Math.max(0, Math.round((soundSniperState.roundDeadline - Date.now()) / 250));
        const mult = Math.min(4, 1 + Math.floor(soundSniperState.combo / 3));
        soundSniperState.score += (20 + timeBonus) * mult;

        if (typeof playSound === "function") playSound("correct");
        if (revealEl) {
            revealEl.style.display = "block";
            revealEl.className = "ss-reveal-box is-ok";
            revealEl.innerText = `✓ "${q.spokenEn}" = ${q.meaningTr}`;
        }
    } else {
        soundSniperState.lives--;
        soundSniperState.combo = 0;
        btn.classList.add("is-miss");
        if (typeof playSound === "function") playSound("incorrect");
        if (revealEl) {
            revealEl.style.display = "block";
            revealEl.className = "ss-reveal-box is-err";
            revealEl.innerText = `✕ Duyulan kelime: "${q.spokenEn}" (${q.meaningTr})`;
        }
        if (typeof MistakeService !== "undefined") {
            MistakeService.recordMistake(q.spokenEn, q.meaningTr, "arcade");
        }
    }

    updateSoundSniperHUD();

    setTimeout(() => {
        if (!soundSniperState.isPlaying) return;
        if (soundSniperState.lives <= 0) {
            endSoundSniperGame();
        } else {
            soundSniperState.wave++;
            nextSoundSniperWave();
        }
    }, isCorrect ? 850 : 1400);
}

function handleSoundSniperTimeout() {
    if (!soundSniperState.isPlaying || soundSniperState.answered || !soundSniperState.currentQ) return;
    soundSniperState.answered = true;
    clearInterval(soundSniperState.roundTimerId);

    const q = soundSniperState.currentQ;
    soundSniperState.lives--;
    soundSniperState.combo = 0;

    if (typeof playSound === "function") playSound("incorrect");
    document.querySelectorAll("#ssTargetsGrid .ss-target-btn").forEach(b => {
        b.disabled = true;
        if (b.innerText.trim().toLowerCase() === q.correctLabel.trim().toLowerCase()) {
            b.classList.add("is-hit");
        }
    });

    const revealEl = document.getElementById("ssRevealBox");
    if (revealEl) {
        revealEl.style.display = "block";
        revealEl.className = "ss-reveal-box is-err";
        revealEl.innerText = `⏱️ Süre doldu! Kelime: "${q.spokenEn}" (${q.meaningTr})`;
    }
    if (typeof MistakeService !== "undefined") {
        MistakeService.recordMistake(q.spokenEn, q.meaningTr, "arcade");
    }

    updateSoundSniperHUD();

    setTimeout(() => {
        if (!soundSniperState.isPlaying) return;
        if (soundSniperState.lives <= 0) {
            endSoundSniperGame();
        } else {
            soundSniperState.wave++;
            nextSoundSniperWave();
        }
    }, 1350);
}

function endSoundSniperGame() {
    soundSniperState.isPlaying = false;
    clearInterval(soundSniperState.roundTimerId);

    const prevBest = parseInt(localStorage.getItem("lingofox_sound_sniper_best") || "0", 10);
    const best = Math.max(prevBest, soundSniperState.score);
    try { localStorage.setItem("lingofox_sound_sniper_best", String(best)); } catch (e) {}

    const earnedXP = Math.min(50, Math.max(5, Math.round(soundSniperState.score / 30)));
    if (typeof QuestService !== "undefined") {
        QuestService.addXP(earnedXP);
        QuestService.recordProgress("arcade", 1);
    }
    if (typeof StreakService !== "undefined" && soundSniperState.hits > 0) {
        StreakService.recordActivity("arcade", `Ses Avcısı (${soundSniperState.score} Puan)`);
    }

    const sEl = document.getElementById("ssFinalScore");
    const hEl = document.getElementById("ssFinalHits");
    const bEl = document.getElementById("ssFinalBest");
    if (sEl) sEl.innerText = soundSniperState.score;
    if (hEl) hEl.innerText = soundSniperState.hits;
    if (bEl) bEl.innerText = best;

    const modal = document.getElementById("soundSniperModal");
    if (modal) modal.style.display = "flex";
    if (typeof playSound === "function") playSound("fanfare");
}

function stopSoundSniperGame() {
    soundSniperState.isPlaying = false;
    clearInterval(soundSniperState.roundTimerId);
}

function exitSoundSniperToMenu() {
    stopSoundSniperGame();
    const modal = document.getElementById("soundSniperModal");
    if (modal) modal.style.display = "none";
    if (typeof playSound === "function") playSound("click");
    backToMainMenu();
}

if (typeof window !== "undefined") {
    window.soundSniperState = soundSniperState;
    window.openSoundSniperMode = openSoundSniperMode;
    window.setSoundSniperMode = setSoundSniperMode;
    window.startSoundSniperGame = startSoundSniperGame;
    window.soundSniperReplay = soundSniperReplay;
    window.stopSoundSniperGame = stopSoundSniperGame;
    window.exitSoundSniperToMenu = exitSoundSniperToMenu;
}
if (typeof module !== "undefined" && module.exports) {
    module.exports = { SOUND_SNIPER_MINIMAL_PAIRS, soundSniperState };
}
