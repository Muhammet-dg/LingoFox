// =========================================================================
// --- SRS "UNUTMA KALKANI" (FSRS) + ADAPTİF SEVİYE BELİRLEME SINAVI ---
// =========================================================================

class SRSService {
    static STORAGE_KEY = "lingofox_srs_v1";
    static INTERVALS = [1, 4, 10, 25, 60]; // Gün cinsinden FSRS-benzeri aralıklar

    static getAll() {
        try {
            return JSON.parse(localStorage.getItem(this.STORAGE_KEY) || "{}");
        } catch (e) {
            return {};
        }
    }

    static saveAll(map) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(map || {}));
        } catch (e) {}
    }

    /**
     * Bir kelimenin tekrar sonucunu kaydeder ve bir sonraki unutma tarihini hesaplar.
     */
    static recordReview(wordId, isCorrect, nowMs = Date.now()) {
        if (!wordId) return null;
        const map = this.getAll();
        const key = String(wordId);
        const prev = map[key] || { step: -1, intervalDays: 0, lapses: 0, streak: 0 };

        let nextStep, intervalDays, lapses, streak;
        if (isCorrect) {
            nextStep = Math.min((prev.step ?? -1) + 1, this.INTERVALS.length - 1);
            intervalDays = this.INTERVALS[nextStep];
            lapses = prev.lapses || 0;
            streak = (prev.streak || 0) + 1;
        } else {
            nextStep = 0;
            intervalDays = 0; // Hatalı kelime hemen tekrar kuyruğuna düşer
            lapses = (prev.lapses || 0) + 1;
            streak = 0;
        }

        const nextReviewAt = new Date(nowMs + intervalDays * 24 * 60 * 60 * 1000).toISOString();
        const record = {
            step: nextStep,
            intervalDays,
            lapses,
            streak,
            lastReviewedAt: new Date(nowMs).toISOString(),
            nextReviewAt
        };
        map[key] = record;
        this.saveAll(map);
        return record;
    }

    static _buildWordLookup() {
        const lookup = Object.create(null);
        const db = (typeof window !== "undefined" && window.wordDatabase) ? window.wordDatabase : null;
        if (!db) return lookup;
        for (const cat of Object.keys(db)) {
            const sections = db[cat];
            for (const sec of Object.keys(sections)) {
                const list = sections[sec];
                for (let i = 0; i < list.length; i++) {
                    const q = list[i];
                    if (q && q.id != null) lookup[String(q.id)] = q;
                }
            }
        }
        return lookup;
    }

    /**
     * Zamanı gelmiş (unutulmak üzere olan) kelimeleri öncelik sırasıyla döndürür.
     */
    static getDueWords(nowMs = Date.now()) {
        const map = this.getAll();
        const lookup = this._buildWordLookup();
        const due = [];

        for (const [id, rec] of Object.entries(map)) {
            if (!rec || !rec.nextReviewAt) continue;
            const dueMs = new Date(rec.nextReviewAt).getTime();
            if (isNaN(dueMs) || dueMs <= nowMs) {
                const wordObj = lookup[id];
                if (wordObj) {
                    due.push({ wordObj, dueMs: dueMs || 0, lapses: rec.lapses || 0 });
                }
            }
        }

        // En çok hata yapılan ve en eski tekrar zamanı olanlar en başta
        due.sort((a, b) => (b.lapses - a.lapses) || (a.dueMs - b.dueMs));
        return due.map(x => x.wordObj);
    }

    static getStats(nowMs = Date.now()) {
        const map = this.getAll();
        const entries = Object.values(map);
        let dueCount = 0;
        let masteredCount = 0;
        let earliestFutureMs = Infinity;

        for (const rec of entries) {
            if (!rec || !rec.nextReviewAt) continue;
            const ms = new Date(rec.nextReviewAt).getTime();
            if (ms <= nowMs) dueCount++;
            else if (ms < earliestFutureMs) earliestFutureMs = ms;
            if ((rec.step || 0) >= 2) masteredCount++;
        }

        return {
            trackedCount: entries.length,
            dueCount,
            masteredCount,
            earliestFutureMs: earliestFutureMs === Infinity ? null : earliestFutureMs
        };
    }

    static startReview() {
        const due = this.getDueWords();
        if (due.length === 0) {
            if (typeof NotificationService !== "undefined" && NotificationService.showToast) {
                NotificationService.showToast("Harika! Bugün tekrar edilecek kelime kalmadı.", "🛡️");
            }
            return;
        }
        if (typeof startSRSReviewSession === "function") {
            startSRSReviewSession(due);
        }
    }

    /**
     * Ana ekranın üstündeki "Unutma Kalkanı" kartını günceller.
     */
    static renderDashboardBanner() {
        const banner = document.getElementById("srsShieldBanner");
        if (!banner) return;

        const stats = this.getStats();
        if (stats.dueCount > 0) {
            const estMin = Math.max(1, Math.ceil(Math.min(stats.dueCount, 15) * 0.25));
            banner.style.display = "flex";
            banner.className = "srs-shield-banner has-due";
            banner.innerHTML = `
                <div class="srs-shield-left">
                    <span class="srs-shield-icon">🛡️</span>
                    <div class="srs-shield-text">
                        <div class="srs-shield-title">Unutma Kalkanı • ${stats.dueCount} Kelime Bekliyor</div>
                        <div class="srs-shield-sub">Bugün unutmak üzere olduğun <strong>${stats.dueCount} kelime</strong> var (~${estMin} dk)</div>
                    </div>
                </div>
                <button type="button" class="srs-shield-btn" onclick="SRSService.startReview()">Tekrarı Başlat →</button>
            `;
        } else if (stats.trackedCount > 0) {
            let nextText = "Yakında";
            if (stats.earliestFutureMs) {
                const hrs = Math.max(1, Math.round((stats.earliestFutureMs - Date.now()) / (1000 * 60 * 60)));
                nextText = hrs < 24 ? `${hrs} saat sonra` : `${Math.round(hrs / 24)} gün sonra`;
            }
            banner.style.display = "flex";
            banner.className = "srs-shield-banner all-clear";
            banner.innerHTML = `
                <div class="srs-shield-left">
                    <span class="srs-shield-icon">🛡️</span>
                    <div class="srs-shield-text">
                        <div class="srs-shield-title">Hafızan Güvende!</div>
                        <div class="srs-shield-sub">${stats.trackedCount} kelime izleniyor • Sonraki tekrar: <strong>${nextText}</strong></div>
                    </div>
                </div>
                <span class="srs-clear-pill">✓ Güncel</span>
            `;
        } else {
            banner.style.display = "none";
        }
    }

    /**
     * Kullanıcının ulaştığı en yüksek CEFR seviyesini belirler (Placement + Stage ilerlemesine göre)
     */
    static getUserTargetLevelIndex() {
        const levels = ["a1", "a2", "b1", "b2", "c1"];
        let highest = 0;

        try {
            const placement = JSON.parse(localStorage.getItem(PlacementTestService.STORAGE_KEY) || "null");
            if (placement && placement.placedLevel) {
                const idx = levels.indexOf(placement.placedLevel.toLowerCase());
                if (idx > highest) highest = idx;
            }
        } catch (e) {}

        if (typeof LevelProgressService !== "undefined" && typeof LevelProgressService.getAllStages === "function") {
            const stages = LevelProgressService.getAllStages();
            for (const [key, val] of Object.entries(stages)) {
                if (val && val.passed) {
                    const cat = key.split("_")[0];
                    const idx = levels.indexOf(cat);
                    if (idx > highest) highest = idx;
                }
            }
        }
        return highest;
    }

    /**
     * Arcade oyunları (Speed Match, Typing Rush, FoxMan) için kişiselleştirilmiş kelime havuzu üretir:
     * 1) Kullanıcının zorlandığı (SRS lapses / MistakeService) ve öğrendiği kelimeler
     * 2) Kullanıcının aktif CEFR seviyesindeki kelimeler
     * 3) Geri kalan kelimeler kolaydan zora (A1 -> C1)
     */
    static getSmartArcadePool(rawList) {
        if (!Array.isArray(rawList) || rawList.length === 0) return [];

        const srsMap = this.getAll();
        const learnedMap = (typeof LevelProgressService !== "undefined" && LevelProgressService.getAllWords)
            ? LevelProgressService.getAllWords()
            : {};
        const mistakeWords = new Set();
        if (typeof MistakeService !== "undefined" && typeof MistakeService.getAll === "function") {
            try {
                MistakeService.getAll().forEach(m => {
                    if (m && m.word) mistakeWords.add(String(m.word).toLowerCase().trim());
                });
            } catch (e) {}
        }

        const levelOrder = ["A1", "A2", "B1", "B2", "C1"];
        const userMaxIdx = this.getUserTargetLevelIndex();

        const priority = []; // Öğrenilen + hata yapılan + SRS takipli kelimeler
        const inLevel = [];  // Kullanıcının seviyesine uygun kelimeler
        const rest = [];     // Daha ileri seviyeler

        for (let i = 0; i < rawList.length; i++) {
            const item = rawList[i];
            if (!item || !item.word || !item.meaning) continue;
            const idStr = String(item.id || "");
            const wordLow = String(item.word).toLowerCase().trim();
            const lvl = (item.level || "A1").toUpperCase();
            const lvlIdx = Math.max(0, levelOrder.indexOf(lvl));

            const isTracked = Boolean(srsMap[idStr] || learnedMap[idStr] || mistakeWords.has(wordLow));
            if (isTracked) {
                priority.push(item);
            } else if (lvlIdx <= userMaxIdx) {
                inLevel.push(item);
            } else {
                rest.push(item);
            }
        }

        return {
            priority,
            inLevel,
            rest,
            combined: [...priority, ...inLevel, ...rest]
        };
    }
}

// =========================================================================
// --- ADAPTİF SEVİYE BELİRLEME SINAVI (12 SORULUK PLACEMENT TEST) ---
// =========================================================================
class PlacementTestService {
    static STORAGE_KEY = "lingofox_placement_v1";
    static LEVELS = ["a1", "a2", "b1", "b2", "c1"];
    static TOTAL_QUESTIONS = 12;

    static state = {
        active: false,
        questionNum: 0,
        bandIndex: 1, // A2'den başlar (adaptif olarak A1..C1 arası hareket eder)
        usedIds: new Set(),
        history: [], // [{ level, isCorrect }]
        currentQ: null,
        answered: false
    };

    static getResult() {
        try {
            return JSON.parse(localStorage.getItem(this.STORAGE_KEY) || "null");
        } catch (e) {
            return null;
        }
    }

    static renderDashboardBanner() {
        const banner = document.getElementById("placementTestBanner");
        if (!banner) return;

        const existing = this.getResult();
        let passedStages = 0;
        if (typeof LevelProgressService !== "undefined" && LevelProgressService.getAllStages) {
            passedStages = Object.values(LevelProgressService.getAllStages()).filter(s => s && s.passed).length;
        }

        // Kullanıcı zaten sınavı çözdüyse veya 3+ bölüm geçtiyse ana ekranda yer kaplama (Araçlar menüsünden her zaman açılabilir)
        if (existing || passedStages >= 3) {
            banner.style.display = "none";
            return;
        }

        banner.style.display = "flex";
    }

    static open() {
        if (typeof playSound === "function") playSound("click");
        const modal = document.getElementById("placementTestModal");
        if (!modal) return;

        this.state = {
            active: true,
            questionNum: 0,
            bandIndex: 1, // A2 başlangıç
            usedIds: new Set(),
            history: [],
            currentQ: null,
            answered: false
        };

        modal.style.display = "flex";
        this.nextQuestion();
    }

    static close() {
        const modal = document.getElementById("placementTestModal");
        if (modal) modal.style.display = "none";
        this.state.active = false;
    }

    static pickQuestionForBand(bandIdx) {
        const db = (typeof window !== "undefined" && window.wordDatabase) ? window.wordDatabase : {};
        const cat = this.LEVELS[Math.max(0, Math.min(bandIdx, this.LEVELS.length - 1))];
        const catObj = db[cat] || {};
        const all = Object.values(catObj).flat().filter(q => q && q.id && !this.state.usedIds.has(q.id) && Array.isArray(q.options) && q.options.length === 4);
        if (all.length === 0) return null;
        const chosen = all[Math.floor(Math.random() * all.length)];
        this.state.usedIds.add(chosen.id);
        return chosen;
    }

    static nextQuestion() {
        if (this.state.questionNum >= this.TOTAL_QUESTIONS) {
            this.finish();
            return;
        }

        const q = this.pickQuestionForBand(this.state.bandIndex);
        if (!q) {
            this.finish();
            return;
        }

        this.state.currentQ = q;
        this.state.answered = false;
        this.state.questionNum++;

        const body = document.getElementById("placementModalBody");
        if (!body) return;

        const lvlLabel = this.LEVELS[this.state.bandIndex].toUpperCase();
        const opts = [...q.options].sort(() => Math.random() - 0.5);
        const pct = Math.round(((this.state.questionNum - 1) / this.TOTAL_QUESTIONS) * 100);

        body.innerHTML = `
            <div class="placement-top-meta">
                <span class="placement-level-pill">Seviye: ${lvlLabel}</span>
                <span class="placement-counter">Soru ${this.state.questionNum} / ${this.TOTAL_QUESTIONS}</span>
            </div>
            <div class="placement-progress-track">
                <div class="placement-progress-fill" style="width:${pct}%"></div>
            </div>
            <div class="placement-question-card">
                <div class="placement-q-type">${q.type || "KELİME"}</div>
                <div class="placement-q-word notranslate" lang="en" translate="no">${q.word}</div>
                <button type="button" class="placement-speak-btn" onclick="pronounceWord('${String(q.word).replace(/'/g, "\\'")}')">🔊 Dinle</button>
            </div>
            <div class="placement-options-list" id="placementOptionsList">
                ${opts.map((opt, idx) => `
                    <button type="button" class="placement-opt-btn" data-opt-idx="${idx}">
                        <span class="placement-opt-letter">${["A", "B", "C", "D"][idx]}</span>
                        <span class="placement-opt-text">${opt}</span>
                    </button>
                `).join("")}
            </div>
        `;

        const listEl = document.getElementById("placementOptionsList");
        if (listEl) {
            listEl.querySelectorAll(".placement-opt-btn").forEach((btn, idx) => {
                btn.addEventListener("click", () => this.answer(btn, opts[idx]));
            });
        }
    }

    static answer(btn, selected) {
        if (this.state.answered || !this.state.currentQ) return;
        this.state.answered = true;

        const q = this.state.currentQ;
        const isCorrect = selected === q.correct_answer;
        const currentLvl = this.LEVELS[this.state.bandIndex];
        this.state.history.push({ level: currentLvl, isCorrect });

        const allBtns = document.querySelectorAll("#placementOptionsList .placement-opt-btn");
        allBtns.forEach(b => {
            b.disabled = true;
            const txt = b.querySelector(".placement-opt-text")?.innerText?.trim();
            if (txt === q.correct_answer.trim()) b.classList.add("is-correct");
        });

        if (isCorrect) {
            btn.classList.add("is-correct");
            if (typeof playSound === "function") playSound("correct");
            this.state.bandIndex = Math.min(this.LEVELS.length - 1, this.state.bandIndex + 1);
        } else {
            btn.classList.add("is-incorrect");
            if (typeof playSound === "function") playSound("incorrect");
            this.state.bandIndex = Math.max(0, this.state.bandIndex - 1);
        }

        setTimeout(() => this.nextQuestion(), isCorrect ? 550 : 950);
    }

    static calculatePlacedLevel(history, finalBandIndex) {
        const correctTotal = history.filter(h => h.isCorrect).length;
        const rate = history.length > 0 ? correctTotal / history.length : 0;

        // Son band + toplam doğruluk kombinasyonu
        let idx = finalBandIndex;
        if (rate < 0.35) idx = 0; // A1
        else if (rate >= 0.85 && finalBandIndex >= 3) idx = Math.min(4, finalBandIndex);
        else if (rate < 0.55) idx = Math.min(idx, 1);

        return this.LEVELS[Math.max(0, Math.min(idx, this.LEVELS.length - 1))].toUpperCase();
    }

    /**
     * Belirlenen seviyenin altındaki tüm seviyelerin bölümlerini açar
     */
    static unlockPrecedingLevels(placedLevel) {
        const targetIdx = this.LEVELS.indexOf(String(placedLevel).toLowerCase());
        if (targetIdx <= 0) return 0;

        let unlockedCount = 0;
        if (typeof LevelProgressService !== "undefined" && typeof window !== "undefined" && window.sectionMetadata) {
            const stages = LevelProgressService.getAllStages();
            for (let i = 0; i < targetIdx; i++) {
                const cat = this.LEVELS[i];
                const metaList = window.sectionMetadata[cat] || [];
                metaList.forEach(sec => {
                    if (!stages[sec.key] || !stages[sec.key].passed) {
                        stages[sec.key] = {
                            bestScore: 85,
                            stars: 2,
                            passed: true,
                            placedByTest: true,
                            completedAt: new Date().toISOString()
                        };
                        unlockedCount++;
                    }
                });
            }
            localStorage.setItem(LevelProgressService.STAGE_KEY, JSON.stringify(stages));
            LevelProgressService.updateMainMenuUI();
        }
        return unlockedCount;
    }

    static finish() {
        const correctTotal = this.state.history.filter(h => h.isCorrect).length;
        const placedLevel = this.calculatePlacedLevel(this.state.history, this.state.bandIndex);
        const unlockedStages = this.unlockPrecedingLevels(placedLevel);

        const resultObj = {
            placedLevel,
            correct: correctTotal,
            total: this.state.history.length,
            unlockedStages,
            completedAt: new Date().toISOString()
        };
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(resultObj));
        } catch (e) {}

        this.renderDashboardBanner();
        if (typeof playSound === "function") playSound("fanfare");

        const body = document.getElementById("placementModalBody");
        if (!body) return;

        const levelDescs = {
            A1: "Temelden sağlam adımlarla başlamak senin için en verimli yol!",
            A2: "Temel kelimelere hâkimsin. A1 bölümlerin açıldı, A2'den devam edebilirsin!",
            B1: "Harika temel! A1 ve A2 bölümlerin açıldı, doğrudan B1 seviyesinden başlayabilirsin.",
            B2: "Güçlü kelime dağarcığı! A1–B1 bölümlerin açıldı, B2'de kendini geliştirebilirsin.",
            C1: "Üst düzey kelime bilgisi! Tüm alt seviyeler açıldı, C1 akademik seviyeye hazırsın!"
        };

        body.innerHTML = `
            <div class="placement-result-wrap">
                <div class="placement-result-badge">${placedLevel}</div>
                <h3 class="placement-result-title">Önerilen Seviyen: ${placedLevel}</h3>
                <p class="placement-result-desc">${levelDescs[placedLevel] || ""}</p>
                <div class="placement-result-stats">
                    <span>Doğru: <strong>${correctTotal}/${this.state.history.length}</strong></span>
                    ${unlockedStages > 0 ? `<span>🔓 <strong>${unlockedStages}</strong> alt bölüm açıldı</span>` : ""}
                </div>
                <div class="placement-result-actions">
                    <button type="button" class="btn btn-primary" onclick="PlacementTestService.goToPlacedLevel('${placedLevel.toLowerCase()}')">
                        ${placedLevel} Seviyesine Git →
                    </button>
                    <button type="button" class="btn btn-secondary" onclick="PlacementTestService.close()">Kapat</button>
                </div>
            </div>
        `;
    }

    static goToPlacedLevel(catKey) {
        this.close();
        if (typeof selectCategory === "function") {
            selectCategory(catKey, `${catKey.toUpperCase()} Level`);
        }
    }
}

if (typeof window !== "undefined") {
    window.SRSService = SRSService;
    window.PlacementTestService = PlacementTestService;
    window.addEventListener("DOMContentLoaded", () => {
        setTimeout(() => {
            SRSService.renderDashboardBanner();
            PlacementTestService.renderDashboardBanner();
        }, 120);
    });
}
if (typeof module !== "undefined" && module.exports) {
    module.exports = { SRSService, PlacementTestService };
}
