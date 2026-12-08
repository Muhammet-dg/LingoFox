// =========================================================================
// --- LINGOFOX NOTIFICATION SERVICE (20:00 REMINDER & PWA INTEGRATION) ---
// =========================================================================

const NotificationService = {
    STORAGE_KEY: 'lingofox_notifications_enabled',
    swRegistration: null,
    reminderTimerId: null,
    isInitialized: false,

    /**
     * Bildirim servisini ve Service Worker'ı başlatır
     */
    async init() {
        if (this.isInitialized) return;
        this.isInitialized = true;

        console.log('[NotificationService] Bildirim motoru başlatılıyor...');

        // 1. Service Worker Kaydı (PWA & Offline & Arka Plan Bildirimleri)
        if ('serviceWorker' in navigator) {
            try {
                this.swRegistration = await navigator.serviceWorker.register('./sw.js', { scope: './' });
                console.log('[NotificationService] Service Worker başarıyla kaydedildi:', this.swRegistration.scope);
                
                // Service worker hazır olunca referansı güncelle
                navigator.serviceWorker.ready.then((reg) => {
                    this.swRegistration = reg;
                });
            } catch (err) {
                console.warn('[NotificationService] Service Worker kaydı başarısız oldu:', err);
            }
        }

        // 2. Mevcut izin ve tercih durumunu senkronize et
        this.syncState();

        // 3. Eğer kullanıcı daha önce izin vermişse ve aktifse 20:00 zamanlayıcısını kur
        if (this.isEnabled() && this.hasPermission()) {
            this.scheduleDailyReminder();
            this.checkMissedEveningReminder();
        }

        // 4. Arayüz elemanlarını bağla ve durumlarını güncelle
        this.updateUI();
    },

    /**
     * Bildirimlerin kullanıcı tarafından açılıp açılmadığını kontrol eder
     */
    isEnabled() {
        return localStorage.getItem(this.STORAGE_KEY) === 'true';
    },

    /**
     * Tarayıcı seviyesinde izin verilmiş mi kontrol eder
     */
    hasPermission() {
        return 'Notification' in window && Notification.permission === 'granted';
    },

    /**
     * Depolama ve tarayıcı izni arasındaki tutarsızlığı giderir
     */
    syncState() {
        if (!('Notification' in window) || Notification.permission !== 'granted') {
            if (this.isEnabled()) {
                localStorage.setItem(this.STORAGE_KEY, 'false');
            }
        }
    },

    /**
     * Üst bar veya modal toggle tıklandığında çalışır
     */
    async toggle() {
        if (!('Notification' in window)) {
            this.showToast('Tarayıcınız web bildirimlerini desteklemiyor.', '⚠️');
            return;
        }

        // Zaten açıksa kapat
        if (this.isEnabled()) {
            this.disable();
            return;
        }

        // Kapalıysa açmayı dene
        if (Notification.permission === 'denied') {
            this.showToast('Bildirimler tarayıcı ayarlarından engellenmiş. Lütfen adres çubuğundaki kilit simgesinden izin verin.', '⚠️', 4500);
            return;
        }

        try {
            const permission = await Notification.requestPermission();
            if (permission === 'granted') {
                this.enable();
            } else {
                this.showToast('Bildirim izni reddedildi.', 'ℹ️');
                this.updateUI();
            }
        } catch (err) {
            console.error('[NotificationService] İzin isteme hatası:', err);
        }
    },

    /**
     * Modal içerisindeki checkbox toggle ile tetiklenir
     */
    async toggleFromCheckbox(isChecked) {
        if (isChecked === this.isEnabled()) return;
        await this.toggle();
    },

    /**
     * Bildirimleri aktif eder, zamanlayıcıyı kurar ve test bildirimi fırlatır
     */
    enable() {
        localStorage.setItem(this.STORAGE_KEY, 'true');
        this.scheduleDailyReminder();
        this.updateUI();

        // Kullanıcıya tatlı karşılama testi
        this.sendNotification('🦊 Bildirimler açıldı!', {
            body: 'Uygulama açıkken her akşam 20:00\'de pratik hatırlatması alacaksınız.',
            icon: 'icons/icon-192.png',
            badge: 'icons/icon-192.png',
            tag: 'lingofox-welcome',
            renotify: true
        });

        this.showToast('Hatırlatıcı açıldı! Uygulama açıkken her akşam 20:00\'de bildirim alırsın.', '🔔');
    },

    /**
     * Bildirimleri kapatır ve zamanlayıcıyı temizler
     */
    disable() {
        localStorage.setItem(this.STORAGE_KEY, 'false');
        if (this.reminderTimerId) {
            clearTimeout(this.reminderTimerId);
            this.reminderTimerId = null;
        }

        this.updateUI();
        this.showToast('Günlük hatırlatıcı kapatıldı.', '🔕');
    },

    /**
     * Saat 20:00 geçtiyse ve bugün henüz pratik yapılmadıysa açılışta nazik bir hatırlatma gösterir
     */
    checkMissedEveningReminder() {
        try {
            const now = new Date();
            if (now.getHours() < 20) return;

            const todayKey = (typeof StreakService !== 'undefined')
                ? StreakService.formatDateKey(now)
                : now.toISOString().slice(0, 10);

            if (localStorage.getItem('lingofox_last_reminder_date') === todayKey) return;

            if (typeof StreakService !== 'undefined') {
                const data = StreakService.getData();
                if (data && data.history && data.history[todayKey] && data.history[todayKey].count > 0) {
                    return; // Bugün zaten pratik yapılmış
                }
            }

            localStorage.setItem('lingofox_last_reminder_date', todayKey);
            this.showToast('Bugünkü pratiğini henüz yapmadın! 3 dakikanı ayırıp serini başlatabilirsin.', '🦊', 4500);
        } catch (e) {
            console.warn('[NotificationService] Evening reminder check error:', e);
        }
    },

    /**
     * Saat 20:00 hedef zaman damgasını (timestamp) hesaplar
     * Eğer şu an saat 20:00'ı geçmişse, hedef sonraki günün saat 20:00'ıdır
     */
    getNext2000Timestamp() {
        const now = new Date();
        const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 20, 0, 0, 0);

        // Eğer bugün saat 20:00 geride kalmışsa, bir sonraki güne kur
        if (target.getTime() <= now.getTime()) {
            target.setDate(target.getDate() + 1);
        }

        return target.getTime();
    },

    /**
     * Akşam 20:00 için hatırlatıcıyı kurar
     */
    scheduleDailyReminder() {
        if (this.reminderTimerId) {
            clearTimeout(this.reminderTimerId);
            this.reminderTimerId = null;
        }

        const nextTargetTime = this.getNext2000Timestamp();
        const delayMs = nextTargetTime - Date.now();
        const targetDate = new Date(nextTargetTime);

        console.log(
            `[NotificationService] Sonraki hatırlatıcı kuruldu: ${targetDate.toLocaleDateString('tr-TR')} ` +
            `${targetDate.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })} ` +
            `(Kalan süre: ${(delayMs / (1000 * 60 * 60)).toFixed(2)} saat)`
        );

        // Tarayıcı/PWA sekmesi açıkken saat 20:00'de güvenilir şekilde tetikle
        this.reminderTimerId = setTimeout(() => {
            this.triggerDailyReminder();
        }, delayMs);
    },

    /**
     * Akşam 20:00 olduğunda asıl bildirimi fırlatır ve ertesi güne yeniden kurar
     */
    triggerDailyReminder() {
        const title = '🦊 LingoFox: Günlük Pratik Zamanı!';
        const options = {
            body: 'Bugünkü serini (streak) korumak için 3 dakikanı ayır. Kelimeler seni bekliyor! 🔥',
            icon: 'icons/icon-192.png',
            badge: 'icons/icon-192.png',
            tag: 'lingofox-daily-reminder',
            renotify: true,
            requireInteraction: true,
            data: { url: './index.html' }
        };

        this.sendNotification(title, options);

        // Bildirim yollandıktan sonra bir sonraki günün 20:00'ına tekrar kur
        this.scheduleDailyReminder();
    },

    /**
     * Service Worker üzerinden veya doğrudan Notification API ile bildirim gönderir
     */
    async sendNotification(title, options = {}) {
        if (!this.hasPermission()) return;

        try {
            // Öncelik: Service Worker Registration (Telefon arka plandayken veya PWA kapalıyken bile çalışır)
            if (this.swRegistration && 'showNotification' in this.swRegistration) {
                await this.swRegistration.showNotification(title, options);
                return;
            }

            if ('serviceWorker' in navigator) {
                const reg = await navigator.serviceWorker.ready;
                if (reg && 'showNotification' in reg) {
                    await reg.showNotification(title, options);
                    return;
                }
            }

            // Fallback: Standart Web Notification
            const notification = new Notification(title, options);
            notification.onclick = () => {
                window.focus();
                notification.close();
            };
        } catch (e) {
            console.warn('[NotificationService] Bildirim gönderilirken hata oluştu:', e);
            try {
                new Notification(title, options);
            } catch (err) {
                console.error('[NotificationService] Fallback bildirimi de başarısız:', err);
            }
        }
    },

    /**
     * Arayüzdeki zil butonunu ve streak modalındaki switch toggle'ı günceller
     */
    updateUI() {
        const isAct = this.isEnabled() && this.hasPermission();

        // 1. Üst bar toggle butonu
        const toggleBtn = document.getElementById('notificationToggleBtn');
        const bellActiveIcon = document.getElementById('bellActiveIcon');
        const bellInactiveIcon = document.getElementById('bellInactiveIcon');
        const dot = document.getElementById('notificationDot');

        if (toggleBtn) {
            if (isAct) {
                toggleBtn.classList.add('is-active');
                toggleBtn.setAttribute('title', 'Günlük Hatırlatıcı: Açık (Her akşam 20:00)');
                toggleBtn.setAttribute('aria-checked', 'true');
            } else {
                toggleBtn.classList.remove('is-active');
                toggleBtn.setAttribute('title', 'Günlük Hatırlatıcı: Kapalı (Açmak için tıkla)');
                toggleBtn.setAttribute('aria-checked', 'false');
            }
        }

        if (bellActiveIcon && bellInactiveIcon) {
            if (isAct) {
                bellActiveIcon.classList.remove('hidden');
                bellInactiveIcon.classList.add('hidden');
            } else {
                bellActiveIcon.classList.add('hidden');
                bellInactiveIcon.classList.remove('hidden');
            }
        }

        if (dot) {
            dot.style.display = isAct ? 'block' : 'none';
        }

        // 1.5 Araçlar menüsü durum hapı
        const notifStatus = document.getElementById('notifSwitchStatus');
        if (notifStatus) {
            notifStatus.textContent = isAct ? 'Açık' : 'Kapalı';
            notifStatus.className = 'tool-switch-pill ' + (isAct ? 'is-on' : 'is-off');
        }

        // 2. Streak Modal içindeki switch toggle (varsa)
        const streakReminderSwitch = document.getElementById('streakModalReminderToggle');
        if (streakReminderSwitch) {
            streakReminderSwitch.checked = isAct;
        }
    },

    /**
     * Zarif ve akıcı Toast bildirim fırlatıcı (60 FPS mikro-etkileşim)
     */
    showToast(message, icon = '🔔', duration = 3000) {
        let toastContainer = document.getElementById('appToastContainer');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.id = 'appToastContainer';
            toastContainer.className = 'app-toast-container';
            document.body.appendChild(toastContainer);
        }

        const toast = document.createElement('div');
        toast.className = 'app-toast';
        toast.innerHTML = `
            <span class="app-toast-icon">${icon}</span>
            <span class="app-toast-msg">${message}</span>
        `;

        toastContainer.appendChild(toast);

        // GPU hızlandırmalı giriş
        requestAnimationFrame(() => {
            toast.classList.add('show');
        });

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, duration);
    }
};

// Global export
if (typeof window !== 'undefined') {
    window.NotificationService = NotificationService;
}
