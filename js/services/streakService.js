// =========================================================================
// --- STREAK & ACTIVITY TRACKING SERVICE ---
// =========================================================================

class StreakService {
    static STORAGE_KEY = 'lingofox_streak_data_v2';
    static LEGACY_STREAK_KEY = 'lingofox_streak';

    /**
     * Yerel saat dilimine göre YYYY-MM-DD formatında tarih döner
     */
    static formatDateKey(date = new Date()) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    /**
     * Depolanmış tüm veri objesini getirir
     */
    static getData() {
        try {
            const raw = localStorage.getItem(this.STORAGE_KEY);
            if (raw) {
                return JSON.parse(raw);
            }
        } catch (e) {
            console.warn("Streak data parse error:", e);
        }

        // İlk kez açılıyorsa başlangıç verilerini hazırla
        return this.initSeedData();
    }

    /**
     * İlk kurulum için başlangıç verilerini sıfırdan hazırlar (sahte seri tohumlamaz)
     */
    static initSeedData() {
        const rawLegacy = localStorage.getItem(this.LEGACY_STREAK_KEY);
        const legacyStreak = rawLegacy !== null ? parseInt(rawLegacy, 10) : 0;
        const history = {};
        const today = new Date();

        // Yalnızca eski sürümde gerçekten kaydedilmiş bir seri varsa koru, yeni kullanıcı 0'dan başlasın
        const validLegacy = Number.isFinite(legacyStreak) && legacyStreak > 0 ? Math.min(legacyStreak, 365) : 0;
        if (validLegacy > 0) {
            for (let i = 0; i < validLegacy; i++) {
                const d = new Date(today);
                d.setDate(today.getDate() - i);
                const key = this.formatDateKey(d);
                history[key] = {
                    count: 1,
                    activities: [
                        { time: "12:00", type: "quiz", label: "Kelime Pratiği" }
                    ]
                };
            }
        }

        const initial = {
            streak: validLegacy,
            longestStreak: validLegacy,
            history: history,
            lastActiveDate: validLegacy > 0 ? this.formatDateKey(today) : null
        };

        this.saveData(initial);
        return initial;
    }

    /**
     * Verileri localStorage'a kaydeder
     */
    static saveData(data) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
            localStorage.setItem(this.LEGACY_STREAK_KEY, String(data.streak || 0));
        } catch (e) {
            console.warn("Streak save error:", e);
        }
    }

    /**
     * Herhangi bir aktivite gerçekleştiğinde (giriş, test, oyun) çağrılır
     */
    static recordActivity(type = 'login', label = 'Giriş Yapıldı') {
        const data = this.getData();
        const now = new Date();
        const dateKey = this.formatDateKey(now);
        const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

        if (!data.history[dateKey]) {
            data.history[dateKey] = {
                count: 0,
                activities: []
            };
        }

        // Aynı aktivite türü ardışık 2 dakika içinde tekrarlanmışsa sadece sayacı artır
        const existingActs = data.history[dateKey].activities;
        const isDuplicateRecent = existingActs.some(a => a.type === type && a.label === label);
        if (!isDuplicateRecent || type !== 'login') {
            existingActs.unshift({ time: timeStr, type, label });
            if (existingActs.length > 10) existingActs.pop();
        }
        data.history[dateKey].count++;
        data.lastActiveDate = dateKey;

        // Seriyi yeniden hesapla
        this.recalculateStreak(data);
        this.saveData(data);

        // UI elemanlarını anında güncelle
        this.updateTopBarBadge(data.streak);

        if (typeof AchievementService !== 'undefined') {
            AchievementService.checkAchievements('streak');
        }
        if (typeof MascotService !== 'undefined' && MascotService.renderWidget) {
            MascotService.renderWidget();
        }

        return data;
    }

    /**
     * Kesintisiz seriyi ve en uzun seriyi gün bazında hesaplar
     */
    static recalculateStreak(data) {
        const history = data.history || {};
        const today = new Date();
        const todayKey = this.formatDateKey(today);

        let currentStreak = 0;
        let checkDate = new Date(today);

        // Bugün pratik yapıldı mı?
        if (history[todayKey] && history[todayKey].count > 0) {
            currentStreak = 1;
            checkDate.setDate(checkDate.getDate() - 1);
        } else {
            // Bugün henüz pratik yapılmadıysa dünden itibaren geriye bak
            checkDate.setDate(checkDate.getDate() - 1);
            const yesterdayKey = this.formatDateKey(checkDate);
            if (history[yesterdayKey] && history[yesterdayKey].count > 0) {
                currentStreak = 0; // Bugün henüz yapılmadı ama dünkü seri korunuyor
                // Geriye doğru sayım için devam
            } else {
                // Hem bugün hem dün yoksa seri bozulmuştur
                data.streak = 0;
                return;
            }
        }

        // Geriye doğru ardışık günleri say
        while (true) {
            const key = this.formatDateKey(checkDate);
            if (history[key] && history[key].count > 0) {
                currentStreak++;
                checkDate.setDate(checkDate.getDate() - 1);
            } else {
                break;
            }
        }

        data.streak = currentStreak;
        if (!data.longestStreak || currentStreak > data.longestStreak) {
            data.longestStreak = currentStreak;
        }
    }

    /**
     * Belirli bir ayın (0-indexed month) tüm günlerini ve aktivite durumlarını döner
     */
    static getMonthData(year, month) {
        const data = this.getData();
        const history = data.history || {};

        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const totalDays = lastDay.getDate();

        // Pazartesi = 0 olacak şekilde haftanın ilk günü offseti (Pzt: 1, Sal: 2... Paz: 0)
        let startingDayOfWeek = firstDay.getDay() - 1;
        if (startingDayOfWeek === -1) startingDayOfWeek = 6; // Pazar gününü sona al

        const days = [];
        for (let d = 1; d <= totalDays; d++) {
            const curDate = new Date(year, month, d);
            const key = this.formatDateKey(curDate);
            const hasActivity = !!(history[key] && history[key].count > 0);
            days.push({
                dayNumber: d,
                dateKey: key,
                hasActivity,
                activityCount: hasActivity ? history[key].count : 0,
                activities: hasActivity ? history[key].activities : []
            });
        }

        return {
            year,
            month,
            startingDayOfWeek,
            totalDays,
            days
        };
    }

    /**
     * Mevcut haftanın (Pazartesi - Pazar) günlerini ve durumunu döner
     */
    static getCurrentWeekDays() {
        const data = this.getData();
        const history = data.history || {};
        const today = new Date();
        const todayKey = this.formatDateKey(today);

        // Bu haftanın Pazartesi gününü bul
        let dayOfWeek = today.getDay() - 1;
        if (dayOfWeek === -1) dayOfWeek = 6;

        const monday = new Date(today);
        monday.setDate(today.getDate() - dayOfWeek);

        const weekNames = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
        const result = [];

        for (let i = 0; i < 7; i++) {
            const d = new Date(monday);
            d.setDate(monday.getDate() + i);
            const key = this.formatDateKey(d);
            const isDone = !!(history[key] && history[key].count > 0);
            const isToday = (key === todayKey);

            result.push({
                name: weekNames[i],
                dayNumber: d.getDate(),
                dateKey: key,
                isDone,
                isToday
            });
        }

        return result;
    }

    /**
     * Toplam aktif gün sayısını hesaplar
     */
    static getTotalActiveDays() {
        const data = this.getData();
        const history = data.history || {};
        return Object.keys(history).filter(k => history[k] && history[k].count > 0).length;
    }

    /**
     * Sayfa açılışında seriyi yeniden hesaplayıp (gün atlandıysa sıfırlar) rozeti günceller
     */
    static syncOnLoad() {
        const data = this.getData();
        this.recalculateStreak(data);
        this.saveData(data);
        this.updateTopBarBadge(data.streak);
        return data;
    }

    /**
     * Üst çubuktaki seri rozetini günceller
     */
    static updateTopBarBadge(streakValue) {
        const val = streakValue !== undefined ? streakValue : (this.getData().streak || 0);
        const streakEl = document.getElementById('streakCount');
        const modalStreakEl = document.getElementById('modalStreakCount');
        if (streakEl) streakEl.textContent = val;
        if (modalStreakEl) modalStreakEl.textContent = val;
    }
}

// Global Window Tanımlaması
if (typeof window !== 'undefined') {
    window.StreakService = StreakService;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { StreakService };
}
