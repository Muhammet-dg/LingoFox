// =========================================================================
// --- PROGRESS SERVICE & GAMIFIED LEVEL LOCK / PERSISTENCE ENGINE ---
// =========================================================================

// --- 1. SENTENCE PRACTICE STORAGE (DICTATION & SPEAKING) ---
class PracticeStorage {
    static KEY = 'lingofox_sentence_progress_v1';

    static getAll() {
        try {
            return JSON.parse(localStorage.getItem(this.KEY) || '{}');
        } catch (e) {
            return {};
        }
    }

    static saveProgress({ sentenceId, mode, accuracyScore, mistakeWords, isCompleted }) {
        const data = this.getAll();
        const progressKey = `${mode}_${sentenceId}`;
        data[progressKey] = {
            sentence_id: sentenceId,
            mode,
            accuracy_score: accuracyScore,
            mistake_words: mistakeWords || [],
            is_completed: isCompleted,
            last_practiced_at: new Date().toISOString()
        };
        localStorage.setItem(this.KEY, JSON.stringify(data));

        if (typeof window !== 'undefined' && window.StreakService) {
            const modeLabel = mode === 'speaking' ? 'Konuşma Pratiği' : (mode === 'dictation' ? 'Dikte Pratiği' : 'Sesli Pratik');
            window.StreakService.recordActivity('voice', `${modeLabel} (%${accuracyScore || 100})`);
        }

        if (typeof window !== 'undefined' && window.dbService && window.dbService.isReady()) {
            window.dbService.syncProgress({ sentenceId, mode, accuracyScore, mistakeWords, isCompleted });
        }
    }

    static getProgress(sentenceId, mode) {
        const data = this.getAll();
        return data[`${mode}_${sentenceId}`] || null;
    }

    static getWeakSentences(allSentences, mode) {
        const data = this.getAll();
        return allSentences.filter(s => {
            const record = data[`${mode}_${s.id}`];
            return record && (!record.is_completed || record.accuracy_score < 80);
        });
    }

    static async syncFromCloud() {
        if (typeof window !== 'undefined' && window.dbService && window.dbService.isReady()) {
            const cloudData = await window.dbService.fetchUserProgress();
            if (cloudData && Array.isArray(cloudData)) {
                const local = this.getAll();
                cloudData.forEach(row => {
                    const key = `${row.mode}_${row.sentence_id}`;
                    if (!local[key] || new Date(row.last_practiced_at) > new Date(local[key].last_practiced_at)) {
                        local[key] = row;
                    }
                });
                localStorage.setItem(this.KEY, JSON.stringify(local));
            }
        }
    }
}

// =========================================================================
// --- 2. GAMIFIED CEFR LEVEL & STAGE PROGRESSION SERVICE ---
// =========================================================================
class LevelProgressService {
    static STAGE_KEY = 'lingofox_stage_progress_v2';
    static WORD_KEY = 'lingofox_word_progress_v2';
    static PASS_THRESHOLD = 80; // %80 başarı kriteri ile sonraki bölümün kilidi açılır
    static pendingUnlockStageKey = null;

    static getAllStages() {
        try {
            return JSON.parse(localStorage.getItem(this.STAGE_KEY) || '{}');
        } catch (e) {
            return {};
        }
    }

    static getAllWords() {
        try {
            return JSON.parse(localStorage.getItem(this.WORD_KEY) || '{}');
        } catch (e) {
            return {};
        }
    }

    static calculateStars(score) {
        if (score >= 95) return 3;
        if (score >= 85) return 2;
        if (score >= this.PASS_THRESHOLD) return 1;
        return 0;
    }

    /**
     * Belirli bir bölümün (örn. 'a1', 1 veya 'a1_stage_1') ilerleme durumunu döndürür
     */
    static getStageData(catKey, stageNumOrKey) {
        const stages = this.getAllStages();
        const cat = String(catKey).toLowerCase();
        const stageKey = typeof stageNumOrKey === 'number'
            ? `${cat}_stage_${stageNumOrKey}`
            : String(stageNumOrKey);
        const stageNum = typeof stageNumOrKey === 'number'
            ? stageNumOrKey
            : parseInt(String(stageNumOrKey).replace(/^.*_stage_/, ''), 10) || 1;

        const saved = stages[stageKey] || {};
        const isLocked = this.isStageLocked(cat, stageNum, stages);

        return {
            key: stageKey,
            level: cat.toUpperCase(),
            stage: stageNum,
            isCompleted: Boolean(saved.isCompleted),
            isLocked: isLocked,
            score: saved.score || 0,
            bestScore: saved.bestScore || 0,
            stars: saved.stars || 0,
            attempts: saved.attempts || 0,
            updatedAt: saved.updatedAt || null
        };
    }

    /**
     * Kilit Mantığı:
     * Bölüm 1 her zaman açıktır (isLocked: false).
     * Bölüm N (N > 1), yalnızca Bölüm N-1 tamamlanmışsa (%80+ başarı) açılır.
     */
    static isStageLocked(catKey, stageNum, stagesCache = null) {
        if (stageNum <= 1) return false;
        const stages = stagesCache || this.getAllStages();
        const prevKey = `${String(catKey).toLowerCase()}_stage_${stageNum - 1}`;
        const prevStage = stages[prevKey];
        return !(prevStage && prevStage.isCompleted === true);
    }

    /**
     * Kullanıcının ilgili seviyedeki (örn. A1) aktif (kilidi açık en son) bölümünü bulur
     */
    static getCurrentActiveStage(catKey) {
        const cat = String(catKey).toLowerCase();
        const metaList = (typeof sectionMetadata !== 'undefined' && sectionMetadata[cat]) ? sectionMetadata[cat] : [];
        const stages = this.getAllStages();

        for (let i = 0; i < metaList.length; i++) {
            const stageNum = metaList[i].stage || (i + 1);
            const key = metaList[i].key;
            const rec = stages[key];
            if (!rec || !rec.isCompleted) {
                return { stage: stageNum, key: key, meta: metaList[i] };
            }
        }
        if (metaList.length > 0) {
            const last = metaList[metaList.length - 1];
            return { stage: last.stage || metaList.length, key: last.key, meta: last };
        }
        return { stage: 1, key: `${cat}_stage_1`, meta: null };
    }

    /**
     * Bölüm tamamlandığında skoru, yıldızları ve kelime bazlı ilerlemeyi kaydeder.
     * Sonraki bölümün kilidi ilk kez açıldıysa bilgilerini döndürür.
     */
    static recordStageCompletion(catKey, stageKey, score, wordResults = []) {
        const cat = String(catKey).toLowerCase();
        const stages = this.getAllStages();
        const wordsMap = this.getAllWords();

        const stageNum = parseInt(String(stageKey).replace(/^.*_stage_/, ''), 10) || 1;
        const nextStageNum = stageNum + 1;
        const nextStageKey = `${cat}_stage_${nextStageNum}`;
        const totalStagesInCat = (typeof sectionMetadata !== 'undefined' && sectionMetadata[cat])
            ? sectionMetadata[cat].length
            : 0;
        const hasNextStage = nextStageNum <= totalStagesInCat;

        const wasNextLocked = hasNextStage ? this.isStageLocked(cat, nextStageNum, stages) : false;

        const prev = stages[stageKey] || {
            isCompleted: false,
            score: 0,
            bestScore: 0,
            stars: 0,
            attempts: 0
        };

        const passedNow = score >= this.PASS_THRESHOLD;
        const isCompleted = Boolean(prev.isCompleted || passedNow);
        const bestScore = Math.max(prev.bestScore || 0, score);
        const earnedStars = this.calculateStars(score);
        const bestStars = Math.max(prev.stars || 0, earnedStars);

        stages[stageKey] = {
            key: stageKey,
            level: cat.toUpperCase(),
            stage: stageNum,
            isCompleted,
            score,
            bestScore,
            stars: bestStars,
            attempts: (prev.attempts || 0) + 1,
            updatedAt: new Date().toISOString()
        };

        localStorage.setItem(this.STAGE_KEY, JSON.stringify(stages));

        // Kelime bazlı isCompleted ve score alanlarını güncelle
        if (Array.isArray(wordResults) && wordResults.length > 0) {
            wordResults.forEach(wr => {
                if (!wr || wr.id == null) return;
                const prevW = wordsMap[wr.id] || { isCompleted: false, score: 0 };
                const wScore = wr.isCorrect ? 100 : 0;
                wordsMap[wr.id] = {
                    id: wr.id,
                    isCompleted: Boolean(prevW.isCompleted || wr.isCorrect),
                    score: Math.max(prevW.score || 0, wScore)
                };
            });
            localStorage.setItem(this.WORD_KEY, JSON.stringify(wordsMap));
        }

        // Bellekteki wordDatabase ve vocabularyList nesnelerini senkronize et
        this.hydrateVocabularyState();

        const isNextUnlockedNow = hasNextStage ? !this.isStageLocked(cat, nextStageNum, stages) : false;
        const unlockedNextStage = Boolean(wasNextLocked && isNextUnlockedNow);

        if (unlockedNextStage) {
            this.pendingUnlockStageKey = nextStageKey;
        }

        // Ana menü istatistiklerini güncelle
        this.updateMainMenuUI();

        return {
            passedNow,
            isCompleted,
            score,
            bestScore,
            earnedStars,
            bestStars,
            stageNum,
            nextStageNum: hasNextStage ? nextStageNum : null,
            nextStageKey: hasNextStage ? nextStageKey : null,
            unlockedNextStage
        };
    }

    /**
     * Bellekteki kelime modellerine (id, word, meaning, level, stage, isCompleted, score)
     * localStorage'daki güncel isCompleted ve score değerlerini yazar.
     */
    static hydrateVocabularyState() {
        const wordsMap = this.getAllWords();
        const stagesMap = this.getAllStages();

        if (typeof wordDatabase !== 'undefined') {
            for (const catKey in wordDatabase) {
                const sections = wordDatabase[catKey];
                for (const secKey in sections) {
                    const stRec = stagesMap[secKey];
                    const list = sections[secKey];
                    if (Array.isArray(list)) {
                        list.forEach(w => {
                            const wRec = wordsMap[w.id];
                            if (wRec) {
                                w.isCompleted = Boolean(wRec.isCompleted);
                                w.score = wRec.score || 0;
                            } else if (stRec && stRec.isCompleted) {
                                w.isCompleted = true;
                                w.score = stRec.bestScore || 100;
                            }
                        });
                    }
                }
            }
        }

        if (typeof vocabularyList !== 'undefined' && Array.isArray(vocabularyList)) {
            vocabularyList.forEach(w => {
                const wRec = wordsMap[w.id];
                const secKey = `${String(w.level).toLowerCase()}_stage_${w.stage}`;
                const stRec = stagesMap[secKey];
                if (wRec) {
                    w.isCompleted = Boolean(wRec.isCompleted);
                    w.score = wRec.score || 0;
                } else if (stRec && stRec.isCompleted) {
                    w.isCompleted = true;
                    w.score = stRec.bestScore || 100;
                }
            });
        }
    }

    /**
     * Bir ana seviyenin (A1, A2, B1, B2, C1) toplam ilerleme istatistiklerini hesaplar
     */
    static getCategoryStats(catKey) {
        const cat = String(catKey).toLowerCase();
        const metaList = (typeof sectionMetadata !== 'undefined' && sectionMetadata[cat]) ? sectionMetadata[cat] : [];
        const stages = this.getAllStages();

        let completedStages = 0;
        let totalStars = 0;
        let totalWords = 0;
        let learnedWords = 0;

        metaList.forEach(sec => {
            const wCount = sec.wordCount || ((wordDatabase[cat] && wordDatabase[cat][sec.key]) ? wordDatabase[cat][sec.key].length : 15);
            totalWords += wCount;
            const st = stages[sec.key];
            if (st && st.isCompleted) {
                completedStages++;
                learnedWords += wCount;
            }
            if (st && st.stars) {
                totalStars += st.stars;
            }
        });

        const totalStages = metaList.length;
        const maxStars = totalStages * 3;
        const progressPercent = totalStages > 0 ? Math.round((completedStages / totalStages) * 100) : 0;

        return {
            catKey: cat,
            level: cat.toUpperCase(),
            completedStages,
            totalStages,
            totalWords,
            learnedWords,
            totalStars,
            maxStars,
            progressPercent
        };
    }

    /**
     * Tüm seviyelerin genel toplam istatistiklerini döndürür
     */
    static getGlobalStats() {
        const cats = ['a1', 'a2', 'b1', 'b2', 'c1'];
        let totalStars = 0;
        let maxStars = 0;
        let completedStages = 0;
        let totalStages = 0;
        let totalWords = 0;
        let learnedWords = 0;

        cats.forEach(c => {
            const st = this.getCategoryStats(c);
            totalStars += st.totalStars;
            maxStars += st.maxStars;
            completedStages += st.completedStages;
            totalStages += st.totalStages;
            totalWords += st.totalWords;
            learnedWords += st.learnedWords;
        });

        return {
            totalStars,
            maxStars,
            completedStages,
            totalStages,
            totalWords,
            learnedWords
        };
    }

    /**
     * Ana menüdeki seviye kartlarının ilerleme çubuklarını, yıldızlarını ve kelime sayılarını günceller
     */
    static updateMainMenuUI() {
        if (typeof document === 'undefined') return;
        const cats = ['a1', 'a2', 'b1', 'b2', 'c1'];
        cats.forEach(cat => {
            const btn = document.querySelector(`.category-btn[data-cat="${cat}"]`);
            if (!btn) return;

            const stats = this.getCategoryStats(cat);
            const fillEl = btn.querySelector('.cat-progress-fill');
            const textEl = btn.querySelector('.cat-progress-text');
            const badgeMini = btn.querySelector('.cat-badge-mini');

            if (fillEl) {
                fillEl.style.width = `${Math.max(4, stats.progressPercent)}%`;
            }
            if (textEl) {
                textEl.innerText = `${stats.completedStages}/${stats.totalStages} Bölüm • ${stats.totalWords} Kelime`;
            }
            if (badgeMini) {
                badgeMini.innerHTML = `⭐ ${stats.totalStars}/${stats.maxStars}`;
            }
        });

        // Üst bar veya Hero alanındaki genel yıldız/XP rozetini güncelle
        const globalStats = this.getGlobalStats();
        const heroStarBadge = document.getElementById('heroTotalStarsBadge');
        if (heroStarBadge) {
            heroStarBadge.innerHTML = `⭐ ${globalStats.totalStars} Yıldız • 🏆 ${globalStats.completedStages}/${globalStats.totalStages} Bölüm`;
        }
    }
}

// Global Window & ES Module Export Compatibility
if (typeof window !== 'undefined') {
    window.PracticeStorage = PracticeStorage;
    window.LevelProgressService = LevelProgressService;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PracticeStorage, LevelProgressService };
}
