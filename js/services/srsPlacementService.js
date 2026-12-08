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
     * Kullanıcının ulaştığı en yüksek CEFR seviyesini belirler (Stage ilerlemesine göre)
     */
    static getUserTargetLevelIndex() {
        const levels = ["a1", "a2", "b1", "b2", "c1"];
        let highest = 0;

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

if (typeof window !== "undefined") {
    window.SRSService = SRSService;
    window.addEventListener("DOMContentLoaded", () => {
        setTimeout(() => {
            SRSService.renderDashboardBanner();
        }, 120);
    });
}
if (typeof module !== "undefined" && module.exports) {
    module.exports = { SRSService };
}
