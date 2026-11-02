// =========================================================================
// --- DAILY QUESTS & CHALLENGES SERVICE ---
// =========================================================================

class QuestService {
    static XP_STORAGE_KEY = 'lingofox_user_xp';

    /**
     * Yerel saat dilimine göre YYYY-MM-DD döner
     */
    static getTodayDateKey() {
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, '0');
        const d = String(now.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    static getStorageKey() {
        return `daily_quests_${this.getTodayDateKey()}`;
    }

    /**
     * Bugünün görevlerini getirir, yoksa yeni gün için başlatır
     */
    static getQuests() {
        const key = this.getStorageKey();
        try {
            const raw = localStorage.getItem(key);
            if (raw) {
                return JSON.parse(raw);
            }
        } catch (e) {
            console.warn("Quest parse error:", e);
        }

        // Yeni günün 3 mini hedefi
        const defaultQuests = [
            {
                id: 'quest_quiz',
                type: 'quiz',
                title: 'Kelime Avcısı',
                description: '10 kelime testi sorusu çöz',
                icon: '📝',
                target: 10,
                current: 0,
                completed: false,
                xp: 15
            },
            {
                id: 'quest_voice',
                type: 'voice',
                title: 'Sesli & Pratik',
                description: '2 Dikte, Telaffuz veya Cümle Yapbozu tamamla',
                icon: '🎙️',
                target: 2,
                current: 0,
                completed: false,
                xp: 15
            },
            {
                id: 'quest_arcade',
                type: 'arcade',
                title: 'Arcade Ustası',
                description: 'Herhangi bir Arcade oyununda 1 tur tamamla',
                icon: '🎮',
                target: 1,
                current: 0,
                completed: false,
                xp: 20
            }
        ];

        const initialData = {
            date: this.getTodayDateKey(),
            quests: defaultQuests,
            bonusClaimed: false
        };

        this.saveQuests(initialData);
        return initialData;
    }

    static saveQuests(data) {
        try {
            localStorage.setItem(this.getStorageKey(), JSON.stringify(data));
        } catch (e) {
            console.warn("Quest save error:", e);
        }
    }

    /**
     * Görev ilerlemesini kaydeder
     * @param {'quiz' | 'voice' | 'arcade'} type 
     * @param {number} amount 
     */
    static recordProgress(type, amount = 1) {
        const data = this.getQuests();
        let changed = false;
        let newlyCompletedQuest = null;

        data.quests.forEach(q => {
            if (q.type === type && !q.completed) {
                q.current = Math.min(q.target, q.current + amount);
                changed = true;

                if (q.current >= q.target) {
                    q.completed = true;
                    newlyCompletedQuest = q;
                    this.addXP(q.xp);
                }
            }
        });

        // Tüm görevler tamamlandı mı?
        const allCompleted = data.quests.every(q => q.completed);
        if (allCompleted && !data.bonusClaimed) {
            data.bonusClaimed = true;
            this.addXP(50); // Günlük toplam +50 XP büyük ödül
            this.showDailyRewardToast("+50 XP Büyük Günlük Bonus!");
        } else if (newlyCompletedQuest) {
            this.showDailyRewardToast(`🎯 "${newlyCompletedQuest.title}" Tamamlandı! (+${newlyCompletedQuest.xp} XP)`);
        }

        if (changed) {
            this.saveQuests(data);
            this.renderWidget();

            if (typeof AchievementService !== 'undefined') {
                AchievementService.checkAchievements('quest_progress');
            }
        }
    }

    /**
     * Kullanıcı XP'sini harcar
     */
    static spendXP(amount) {
        try {
            const current = this.getUserXP();
            const updated = Math.max(0, current - amount);
            localStorage.setItem(this.XP_STORAGE_KEY, String(updated));
            this.updateXPUI();
            return true;
        } catch (e) {
            console.warn("XP spend error:", e);
            return false;
        }
    }

    /**
     * Kullanıcı XP'sini artırır
     */
    static addXP(amount) {
        try {
            const current = parseInt(localStorage.getItem(this.XP_STORAGE_KEY) || '0', 10);
            const updated = current + amount;
            localStorage.setItem(this.XP_STORAGE_KEY, String(updated));
            this.updateXPUI();
        } catch (e) {
            console.warn("XP save error:", e);
        }
    }

    static getUserXP() {
        return parseInt(localStorage.getItem(this.XP_STORAGE_KEY) || '0', 10);
    }

    static updateXPUI() {
        const xpBadges = document.querySelectorAll('.user-xp-display');
        const xp = this.getUserXP();
        xpBadges.forEach(el => {
            el.innerText = `${xp} XP`;
        });
    }

    /**
     * Görev tamamlama bildirimi gösterir
     */
    static showDailyRewardToast(message) {
        if (typeof playSound === 'function') {
            playSound('correct');
        }

        const toast = document.createElement('div');
        toast.className = 'quest-toast-popup';
        toast.innerHTML = `
            <div class="quest-toast-icon">✨</div>
            <div class="quest-toast-msg">${message}</div>
        `;
        if (!document || !document.body) return;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('visible');
        }, 50);

        setTimeout(() => {
            toast.classList.remove('visible');
            setTimeout(() => toast.remove(), 400);
        }, 3200);
    }

    /**
     * Dashboard'daki Günlük Görevler widget'ını DOM'a çizer
     */
    static renderWidget() {
        const container = document.getElementById('dailyQuestsWidget');
        if (!container) return;

        const data = this.getQuests();
        const completedCount = data.quests.filter(q => q.completed).length;
        const totalCount = data.quests.length;
        const allDone = completedCount === totalCount;

        let itemsHtml = '';
        data.quests.forEach(q => {
            const percent = Math.min(100, Math.round((q.current / q.target) * 100));
            itemsHtml += `
                <div class="quest-item ${q.completed ? 'is-completed' : ''}">
                    <div class="quest-item-icon">${q.icon}</div>
                    <div class="quest-item-info">
                        <div class="quest-item-top">
                            <span class="quest-item-title">${q.title}</span>
                            <span class="quest-item-count">${q.current} / ${q.target}</span>
                        </div>
                        <div class="quest-item-desc">${q.description}</div>
                        <div class="quest-progress-track">
                            <div class="quest-progress-bar" style="width: ${percent}%;"></div>
                        </div>
                    </div>
                    <div class="quest-item-status">
                        ${q.completed 
                            ? `<span class="quest-badge-done">✓ Tamam</span>` 
                            : `<span class="quest-badge-xp">+${q.xp} XP</span>`
                        }
                    </div>
                </div>
            `;
        });

        container.innerHTML = `
            <div class="quests-card-header">
                <div class="quests-header-left">
                    <span class="quests-icon-flame">🎯</span>
                    <div>
                        <h3 class="quests-title">Günlük Görevler</h3>
                        <span class="quests-subtitle">${allDone ? 'Bugünün tüm hedefleri tamamlandı!' : 'Bugün 3 hedefi tamamla, +50 XP bonus kazan!'}</span>
                    </div>
                </div>
                <div class="quests-badge-pill ${allDone ? 'all-done' : ''}">
                    ${allDone ? '🏆 3/3 Tamamlandı' : `⏳ ${completedCount}/${totalCount}`}
                </div>
            </div>
            <div class="quests-list">
                ${itemsHtml}
            </div>
            ${allDone ? `
                <div class="quests-bonus-banner">
                    <span class="quests-bonus-icon">🎉</span>
                    <span>Tebrikler! Günlük büyük hedef tamamlandı ve <strong>+50 XP</strong> tanımlandı!</span>
                </div>
            ` : ''}
        `;

        this.updateBadge();
    }

    /**
     * Üst bardaki Günlük Görevler butonunun rozetini günceller
     */
    static updateBadge() {
        const badge = document.getElementById('questBadgeCount');
        if (!badge) return;

        const data = this.getQuests();
        const completedCount = data.quests.filter(q => q.completed).length;
        const totalCount = data.quests.length;

        if (completedCount >= totalCount) {
            badge.innerText = '✓';
            badge.classList.add('all-done');
            badge.setAttribute('title', 'Tüm Günlük Görevler Tamamlandı! (3/3)');
        } else {
            badge.innerText = `${completedCount}/${totalCount}`;
            badge.classList.remove('all-done');
            badge.setAttribute('title', `${completedCount}/${totalCount} Görev Tamamlandı`);
        }
    }

    /**
     * Günlük Görevler Modalını Açar
     */
    static openModal() {
        if (typeof playSound === 'function') playSound('click');
        const modal = document.getElementById('questsModal');
        if (modal) {
            modal.style.display = 'flex';
            this.renderWidget();
        }
    }

    /**
     * Günlük Görevler Modalını Kapatır
     */
    static closeModal() {
        if (typeof playSound === 'function') playSound('click');
        const modal = document.getElementById('questsModal');
        if (modal) {
            modal.style.display = 'none';
        }
    }
}

// Global window nesnesine bağla
if (typeof window !== 'undefined') {
    window.QuestService = QuestService;
    window.openQuestsModal = () => QuestService.openModal();
    window.closeQuestsModal = () => QuestService.closeModal();
}

