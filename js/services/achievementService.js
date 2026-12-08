// =========================================================================
// --- ACHIEVEMENTS & TROPHIES ENGINE (BAŞARI ROZETLERİ SİSTEMİ) -----------
// =========================================================================

class AchievementService {
    static STORAGE_KEY = 'lingofox_achievements_v1';

    static DEFINITIONS = [
        {
            id: 'first_quiz',
            title: 'İlk Adım',
            desc: 'İlk kelime testini veya pratiğini tamamla',
            icon: '🌱',
            xp: 25,
            target: 1,
            category: 'learning'
        },
        {
            id: 'streak_3',
            title: 'Ateşli Seri',
            desc: '3 günlük pratik serisine ulaş',
            icon: '🔥',
            xp: 35,
            target: 3,
            category: 'streak'
        },
        {
            id: 'streak_7',
            title: 'Haftalık Şampiyon',
            desc: '7 günlük kesintisiz pratik serisi yap',
            icon: '⚡',
            xp: 80,
            target: 7,
            category: 'streak'
        },
        {
            id: 'night_owl',
            title: 'Gece Kuşu',
            desc: 'Saat 22:00\'den sonra pratik yaparak günü taçlandır',
            icon: '🦉',
            xp: 30,
            target: 1,
            category: 'special'
        },
        {
            id: 'early_bird',
            title: 'Erken Kalkan',
            desc: 'Sabah 06:00 - 09:00 arasında kelime çalış',
            icon: '☀️',
            xp: 30,
            target: 1,
            category: 'special'
        },
        {
            id: 'speed_typer',
            title: 'Hızlı Parmaklar',
            desc: 'Düşen Kelimeler\'de 15 kelimeyi başarıyla patlat',
            icon: '⌨️',
            xp: 40,
            target: 15,
            category: 'arcade'
        },
        {
            id: 'arcade_champ',
            title: 'Arcade Ustası',
            desc: 'Herhangi bir arcade modunda 500+ skor elde et',
            icon: '🕹️',
            xp: 50,
            target: 500,
            category: 'arcade'
        },
        {
            id: 'word_explorer',
            title: 'Kelime Kaşifi',
            desc: 'Toplam 50 farklı İngilizce kelimeyi tamamla',
            icon: '📖',
            xp: 50,
            target: 50,
            category: 'learning'
        },
        {
            id: 'vocab_master',
            title: 'Kelime Üstadı',
            desc: 'Toplam 250 kelimeyi kalıcı olarak öğren',
            icon: '👑',
            xp: 120,
            target: 250,
            category: 'learning'
        },
        {
            id: 'golden_voice',
            title: 'Altın Mikrofon',
            desc: 'Dikte veya Telaffuz modunda %90+ başarı puanı al',
            icon: '🎙️',
            xp: 45,
            target: 90,
            category: 'learning'
        },
        {
            id: 'quest_hero',
            title: 'Görev Şampiyonu',
            desc: 'Günün tüm hedeflerini (3/3) tamamla',
            icon: '🎯',
            xp: 50,
            target: 3,
            category: 'special'
        },
        {
            id: 'mistake_cleaner',
            title: 'Hata Temizleyici',
            desc: 'Hata Defteri\'ndeki 3 kelimeyi tekrar pratik yap',
            icon: '🧹',
            xp: 35,
            target: 3,
            category: 'learning'
        },
        {
            id: 'fox_friend',
            title: 'Tilki Dostu',
            desc: 'LingoFox maskotunu sev ve gardıroptan aksesuar giydir',
            icon: '🦊',
            xp: 25,
            target: 1,
            category: 'special'
        }
    ];

    /**
     * Depolanmış başarı verilerini getirir
     */
    static getData() {
        try {
            const raw = localStorage.getItem(this.STORAGE_KEY);
            if (raw) {
                return JSON.parse(raw);
            }
        } catch (e) {
            console.warn("Achievement parse error:", e);
        }

        const initial = {
            unlocked: {},
            progress: {}
        };
        this.saveData(initial);
        return initial;
    }

    static saveData(data) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            console.warn("Achievement save error:", e);
        }
    }

    /**
     * Olaylar gerçekleştiğinde başarı kontrollerini tetikler
     */
    static checkAchievements(triggerType = 'all', extra = {}) {
        const data = this.getData();
        let newlyUnlocked = [];

        const now = new Date();
        const currentHour = now.getHours();

        // İlgili güncel metrikleri çek
        const streakData = (typeof StreakService !== 'undefined') ? StreakService.getData() : { streak: 0 };
        const currentStreak = streakData.streak || 0;
        const isRealPracticeEvent = [
            'stage_completed',
            'voice_practice',
            'arcade_game',
            'mistake_cleared',
            'quest_progress'
        ].includes(triggerType);

        let learnedWords = 0;
        if (typeof LevelProgressService !== 'undefined') {
            const global = LevelProgressService.getGlobalStats();
            learnedWords = global.learnedWords || 0;
        }

        this.DEFINITIONS.forEach(def => {
            if (data.unlocked[def.id]) return; // Zaten kazanılmış

            let curVal = data.progress[def.id] || 0;
            let shouldUnlock = false;

            switch (def.id) {
                case 'first_quiz':
                    if (triggerType === 'stage_completed' || triggerType === 'voice_practice' || learnedWords > 0) {
                        curVal = 1;
                        shouldUnlock = true;
                    }
                    break;

                case 'streak_3':
                    curVal = currentStreak;
                    if (currentStreak >= 3) shouldUnlock = true;
                    break;

                case 'streak_7':
                    curVal = currentStreak;
                    if (currentStreak >= 7) shouldUnlock = true;
                    break;

                case 'night_owl':
                    if (isRealPracticeEvent && (currentHour >= 22 || currentHour < 4)) {
                        curVal = 1;
                        shouldUnlock = true;
                    }
                    break;

                case 'early_bird':
                    if (isRealPracticeEvent && currentHour >= 6 && currentHour < 9) {
                        curVal = 1;
                        shouldUnlock = true;
                    }
                    break;

                case 'speed_typer':
                    if (extra.typingRushDestroyed) {
                        curVal = Math.max(curVal, extra.typingRushDestroyed);
                        if (curVal >= 15) shouldUnlock = true;
                    }
                    break;

                case 'arcade_champ':
                    if (extra.arcadeScore) {
                        curVal = Math.max(curVal, extra.arcadeScore);
                        if (curVal >= 500) shouldUnlock = true;
                    }
                    break;

                case 'word_explorer':
                    curVal = learnedWords;
                    if (learnedWords >= 50) shouldUnlock = true;
                    break;

                case 'vocab_master':
                    curVal = learnedWords;
                    if (learnedWords >= 250) shouldUnlock = true;
                    break;

                case 'golden_voice':
                    if (extra.voiceScore && extra.voiceScore >= 90) {
                        curVal = extra.voiceScore;
                        shouldUnlock = true;
                    }
                    break;

                case 'quest_hero':
                    if (typeof QuestService !== 'undefined') {
                        const qData = QuestService.getQuests();
                        const done = qData.quests.filter(q => q.completed).length;
                        curVal = done;
                        if (done >= 3) shouldUnlock = true;
                    }
                    break;

                case 'mistake_cleaner':
                    if (triggerType === 'mistake_cleared') {
                        curVal = (curVal || 0) + 1;
                        if (curVal >= 3) shouldUnlock = true;
                    }
                    break;

                case 'fox_friend':
                    if (triggerType === 'pat_mascot' || triggerType === 'mascot_item') {
                        curVal = 1;
                        shouldUnlock = true;
                    }
                    break;
            }

            data.progress[def.id] = curVal;

            if (shouldUnlock) {
                data.unlocked[def.id] = {
                    unlockedAt: new Date().toISOString(),
                    title: def.title
                };
                newlyUnlocked.push(def);

                // XP Ver
                if (typeof QuestService !== 'undefined') {
                    QuestService.addXP(def.xp);
                }
            }
        });

        if (newlyUnlocked.length > 0) {
            this.saveData(data);
            newlyUnlocked.forEach(ach => this.showCelebration(ach));
            this.updateBadge();
        }
    }

    /**
     * Kupa kazanıldığında şık havai fişek ve bildirim gösterir
     */
    static showCelebration(achievement) {
        if (typeof playSound === 'function') {
            playSound('correct');
        }

        // Confetti efekti
        if (typeof confetti === 'function') {
            confetti({
                particleCount: 50,
                spread: 70,
                origin: { y: 0.25 }
            });
        }

        const toast = document.createElement('div');
        toast.className = 'lingofox-floating-toast';
        toast.innerHTML = `
            <span class="toast-star-icon">${achievement.icon}</span>
            <div>
                <div style="font-size: 0.74rem; color: #fbbf24; font-weight: 800;">YENİ KUPA AÇILDI!</div>
                <div style="font-size: 0.92rem; font-weight: 800;">${achievement.title} (+${achievement.xp} XP)</div>
            </div>
        `;
        document.body.appendChild(toast);

        setTimeout(() => toast.classList.add('visible'), 50);
        setTimeout(() => {
            toast.classList.remove('visible');
            setTimeout(() => toast.remove(), 400);
        }, 3600);
    }

    /**
     * Araçlar menüsündeki rozet sayacını günceller
     */
    static updateBadge() {
        const data = this.getData();
        const unlockedCount = Object.keys(data.unlocked).length;
        const total = this.DEFINITIONS.length;

        const badge = document.getElementById('achievementsBadgeCount');
        if (badge) {
            badge.innerText = `${unlockedCount}/${total}`;
        }
    }

    /**
     * Başarılar Modalı
     */
    static openModal() {
        const modal = document.getElementById('achievementsModal');
        if (!modal) return;
        this.activeFilter = 'all';
        this.renderModalContent();
        modal.classList.add('is-open');
    }

    static closeModal() {
        const modal = document.getElementById('achievementsModal');
        if (modal) modal.classList.remove('is-open');
    }

    static setFilter(filter) {
        this.activeFilter = filter;
        this.renderModalContent();
    }

    static renderModalContent() {
        const container = document.getElementById('achievementsModalContent');
        if (!container) return;

        const data = this.getData();
        const unlockedCount = Object.keys(data.unlocked).length;
        const totalCount = this.DEFINITIONS.length;

        let totalXPEarned = 0;
        this.DEFINITIONS.forEach(def => {
            if (data.unlocked[def.id]) {
                totalXPEarned += def.xp;
            }
        });

        const filter = this.activeFilter || 'all';

        let filtered = this.DEFINITIONS;
        if (filter === 'unlocked') {
            filtered = this.DEFINITIONS.filter(d => Boolean(data.unlocked[d.id]));
        } else if (filter === 'locked') {
            filtered = this.DEFINITIONS.filter(d => !data.unlocked[d.id]);
        }

        let cardsHtml = '';
        filtered.forEach(def => {
            const isUnlocked = Boolean(data.unlocked[def.id]);
            const curVal = data.progress[def.id] || 0;
            const target = def.target || 1;
            const percent = isUnlocked ? 100 : Math.min(100, Math.round((curVal / target) * 100));

            cardsHtml += `
                <div class="ach-card ${isUnlocked ? 'unlocked' : 'locked'}">
                    <div class="ach-card-icon-box">
                        <span>${def.icon}</span>
                    </div>
                    <div class="ach-card-info">
                        <div class="ach-card-title">${def.title}</div>
                        <div class="ach-card-desc">${def.desc}</div>
                        <div class="ach-card-progress-bar">
                            <div class="ach-card-progress-fill" style="width: ${percent}%;"></div>
                        </div>
                        <div class="ach-card-meta">
                            <span class="ach-xp-tag">+${def.xp} XP</span>
                            <span class="ach-status-tag">
                                ${isUnlocked ? '✓ Kazanıldı' : `${curVal}/${target}`}
                            </span>
                        </div>
                    </div>
                </div>
            `;
        });

        container.innerHTML = `
            <div class="achievements-summary-banner">
                <div class="ach-summary-left">
                    <span class="ach-trophy-huge">🏆</span>
                    <div>
                        <div class="ach-summary-title">Kupa Koleksiyonu</div>
                        <div class="ach-summary-count">${unlockedCount} / ${totalCount} Kupa Açıldı</div>
                    </div>
                </div>
                <div class="ach-badge-total-xp">
                    🌟 +${totalXPEarned} XP
                </div>
            </div>

            <div class="closet-tabs-row">
                <button class="closet-tab-btn ${filter === 'all' ? 'active' : ''}" onclick="AchievementService.setFilter('all')">
                    Tümü (${totalCount})
                </button>
                <button class="closet-tab-btn ${filter === 'unlocked' ? 'active' : ''}" onclick="AchievementService.setFilter('unlocked')">
                    Kazanılan (${unlockedCount})
                </button>
                <button class="closet-tab-btn ${filter === 'locked' ? 'active' : ''}" onclick="AchievementService.setFilter('locked')">
                    Kilitli (${totalCount - unlockedCount})
                </button>
            </div>

            <div class="achievements-grid">
                ${cardsHtml}
            </div>
        `;
    }
}

// Global Window Export
if (typeof window !== 'undefined') {
    window.AchievementService = AchievementService;
}

