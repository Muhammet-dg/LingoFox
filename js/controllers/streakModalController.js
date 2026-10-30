// =========================================================================
// --- STREAK & CALENDAR MODAL CONTROLLER ---
// =========================================================================

const StreakModalController = {
    viewYear: new Date().getFullYear(),
    viewMonth: new Date().getMonth(), // 0-indexed
    selectedDateKey: null,

    monthNames: [
        "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
        "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
    ],

    init() {
        this.selectedDateKey = StreakService.formatDateKey(new Date());
        this.updateModalContent();
    },

    /**
     * Takvim ayını değiştirir (+1 veya -1)
     */
    changeMonth(delta) {
        if (typeof playSound === 'function') playSound('click');
        this.viewMonth += delta;
        if (this.viewMonth > 11) {
            this.viewMonth = 0;
            this.viewYear++;
        } else if (this.viewMonth < 0) {
            this.viewMonth = 11;
            this.viewYear--;
        }
        this.renderCalendar();
    },

    /**
     * Takvim görünümünü bugünkü aya sıfırlar
     */
    goToToday() {
        if (typeof playSound === 'function') playSound('click');
        const now = new Date();
        this.viewYear = now.getFullYear();
        this.viewMonth = now.getMonth();
        this.selectedDateKey = StreakService.formatDateKey(now);
        this.updateModalContent();
    },

    /**
     * Modal içerisindeki tüm bileşenleri günceller
     */
    updateModalContent() {
        const data = StreakService.getData();
        const todayKey = StreakService.formatDateKey(new Date());
        const isTodayDone = !!(data.history[todayKey] && data.history[todayKey].count > 0);

        // 1. Üst Başlık & Seri Sayacı
        const streakCountEl = document.getElementById("modalStreakCount");
        const streakDescEl = document.getElementById("modalStreakDesc");
        const streakSubBadgeEl = document.getElementById("modalStreakTodayStatus");

        if (streakCountEl) streakCountEl.textContent = data.streak || 0;
        if (streakDescEl) {
            streakDescEl.textContent = isTodayDone
                ? "Bugünkü serini başarıyla tamamladın! İvmeni korumak için pratik yapmaya devam edebilirsin."
                : "Bugün henüz pratik yapmadın. Serini kaybetmemek için bir test veya pratik tamamla!";
        }
        if (streakSubBadgeEl) {
            streakSubBadgeEl.className = isTodayDone ? "streak-status-badge completed" : "streak-status-badge pending";
            streakSubBadgeEl.innerHTML = isTodayDone
                ? "<span>🔥 Bugün Tamamlandı</span>"
                : "<span>⏳ Bugünün Pratiği Bekleniyor</span>";
        }

        // 2. Bu Haftanın Özeti
        this.renderWeekStrip();

        // 3. Aylık Takvim
        this.renderCalendar();

        // 4. İstatistik Kutuları
        const currentStreakStat = document.getElementById("statCurrentStreak");
        const longestStreakStat = document.getElementById("statLongestStreak");
        const totalActiveDaysStat = document.getElementById("statTotalActiveDays");

        if (currentStreakStat) currentStreakStat.textContent = `${data.streak || 0} Gün`;
        if (longestStreakStat) longestStreakStat.textContent = `${data.longestStreak || data.streak || 0} Gün`;
        if (totalActiveDaysStat) totalActiveDaysStat.textContent = `${StreakService.getTotalActiveDays()} Gün`;

        // 5. Seçili Gün Detayları
        this.renderSelectedDateDetails();
    },

    /**
     * Haftalık 7 günlük şeridi çizer
     */
    renderWeekStrip() {
        const container = document.getElementById("streakWeekStrip");
        if (!container) return;

        const weekData = StreakService.getCurrentWeekDays();
        container.innerHTML = weekData.map(day => `
            <div class="streak-week-day ${day.isDone ? 'done' : ''} ${day.isToday ? 'today' : ''}" 
                 onclick="StreakModalController.selectDate('${day.dateKey}')"
                 title="${day.name} ${day.dayNumber} - ${day.isDone ? 'Pratik Yapıldı' : 'Pratik Yok'}">
                <span class="week-day-name">${day.name}</span>
                <div class="week-day-circle">
                    ${day.isDone ? '🔥' : day.dayNumber}
                </div>
            </div>
        `).join("");
    },

    /**
     * Aylık Takvim Izgarasını Oluşturur
     */
    renderCalendar() {
        const titleEl = document.getElementById("calendarMonthTitle");
        const gridEl = document.getElementById("calendarDaysGrid");
        if (!titleEl || !gridEl) return;

        titleEl.textContent = `${this.monthNames[this.viewMonth]} ${this.viewYear}`;

        const monthData = StreakService.getMonthData(this.viewYear, this.viewMonth);
        const todayKey = StreakService.formatDateKey(new Date());

        let html = "";

        // Ayın ilk gününden önceki boşluklar (Pazartesi başlangıçlı)
        for (let i = 0; i < monthData.startingDayOfWeek; i++) {
            html += `<div class="calendar-cell empty"></div>`;
        }

        // Ayın günleri
        monthData.days.forEach(day => {
            const isToday = (day.dateKey === todayKey);
            const isSelected = (day.dateKey === this.selectedDateKey);
            const hasActivity = day.hasActivity;

            let classes = ["calendar-cell"];
            if (hasActivity) classes.push("active-day");
            if (isToday) classes.push("is-today");
            if (isSelected) classes.push("selected-day");

            html += `
                <div class="${classes.join(' ')}" 
                     onclick="StreakModalController.selectDate('${day.dateKey}')"
                     title="${day.dayNumber} ${this.monthNames[this.viewMonth]}: ${hasActivity ? `${day.activityCount} Pratik` : 'Kayıt Yok'}">
                    <span class="cell-day-num">${day.dayNumber}</span>
                    ${hasActivity ? `<span class="cell-flame-dot">🔥</span>` : ''}
                </div>
            `;
        });

        gridEl.innerHTML = html;
    },

    /**
     * Takvimden veya haftalıktan bir tarihe tıklandığında seçer
     */
    selectDate(dateKey) {
        if (typeof playSound === 'function') playSound('click');
        this.selectedDateKey = dateKey;
        this.renderCalendar();
        this.renderSelectedDateDetails();
    },

    /**
     * Seçili günün pratik ve giriş geçmişini detay paneline döker
     */
    renderSelectedDateDetails() {
        const detailsContainer = document.getElementById("streakSelectedDateInfo");
        if (!detailsContainer) return;

        if (!this.selectedDateKey) {
            this.selectedDateKey = StreakService.formatDateKey(new Date());
        }

        const data = StreakService.getData();
        const historyItem = data.history[this.selectedDateKey];
        const dateParts = this.selectedDateKey.split("-");
        const dObj = new Date(parseInt(dateParts[0]), parseInt(dateParts[1]) - 1, parseInt(dateParts[2]));
        const formattedDateStr = `${dObj.getDate()} ${this.monthNames[dObj.getMonth()]} ${dObj.getFullYear()}`;

        const todayKey = StreakService.formatDateKey(new Date());
        const isToday = (this.selectedDateKey === todayKey);
        const dayLabel = isToday ? `Bugün (${formattedDateStr})` : formattedDateStr;

        if (historyItem && historyItem.count > 0) {
            const activitiesHtml = (historyItem.activities && historyItem.activities.length > 0)
                ? historyItem.activities.map(a => `
                    <div class="activity-log-item">
                        <span class="activity-badge ${a.type}">${a.type === 'login' ? '🔑 Giriş' : a.type === 'quiz' ? '📝 Test' : a.type === 'voice' ? '🎙️ Sesli' : '🎮 Arcade'}</span>
                        <span class="activity-label">${a.label}</span>
                        <span class="activity-time">${a.time || ''}</span>
                    </div>
                `).join("")
                : `<div class="activity-log-item"><span class="activity-label">${historyItem.count} Pratik yapıldı</span></div>`;

            detailsContainer.innerHTML = `
                <div class="selected-date-header">
                    <div class="selected-date-title">
                        <span class="selected-date-icon">📅</span>
                        <strong>${dayLabel}</strong>
                    </div>
                    <span class="selected-date-tag completed">🔥 ${historyItem.count} Aktivite</span>
                </div>
                <div class="activities-list">
                    ${activitiesHtml}
                </div>
            `;
        } else {
            detailsContainer.innerHTML = `
                <div class="selected-date-header">
                    <div class="selected-date-title">
                        <span class="selected-date-icon">📅</span>
                        <strong>${dayLabel}</strong>
                    </div>
                    <span class="selected-date-tag empty">Kayıt Yok</span>
                </div>
                <p class="no-activity-desc">Bu tarihte herhangi bir pratik veya giriş kaydı bulunmuyor.</p>
            `;
        }
    }
};

// Global Fonksiyonlar
function openStreakModal() {
    if (typeof playSound === 'function') playSound('click');
    StreakModalController.init();
    const modal = document.getElementById('streakModalBackdrop');
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Arka planın kaymasını engelle
    }
}

function closeStreakModal(event) {
    if (event && event.target && !event.target.classList.contains('streak-modal-backdrop') && !event.target.classList.contains('streak-modal-close-btn') && !event.target.closest('.streak-modal-close-btn')) {
        return;
    }
    if (typeof playSound === 'function') playSound('click');
    const modal = document.getElementById('streakModalBackdrop');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// ESC Tuşu ile Kapatma Desteği
window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const modal = document.getElementById('streakModalBackdrop');
        if (modal && modal.classList.contains('active')) {
            closeStreakModal();
        }
    }
});

if (typeof window !== 'undefined') {
    window.StreakModalController = StreakModalController;
    window.openStreakModal = openStreakModal;
    window.closeStreakModal = closeStreakModal;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { StreakModalController, openStreakModal, closeStreakModal };
}
