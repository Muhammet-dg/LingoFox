// =========================================================================
// --- BACKUP & RESTORE SERVICE (VERİ YEDEKLEME VE AKTARMA SİSTEMİ) --------
// =========================================================================

class BackupService {
    static STORAGE_KEYS = [
        'lingofox_stage_progress_v2',
        'lingofox_word_progress_v2',
        'lingofox_sentence_progress_v1',
        'lingofox_streak_data_v2',
        'lingofox_streak',
        'lingofox_user_xp',
        'lingofox_mistakes',
        'lingofox_achievements_v1',
        'lingofox_mascot_v1',
        'lingofox_notifications_enabled',
        'lingofox_typing_rush_best',
        'lingofox_speed_match_best',
        'lingofox_foxman_best',
        'lingofox_map_layout',
        'lingofox_srs_v1',
        'lingofox_placement_v1',
        'lingofox_lesson_mode',
        'soundEnabled',
        'theme'
    ];

    static pendingRestoreData = null;

    /**
     * Tüm LingoFox yerel verilerini toplayıp JSON objesi üretir
     */
    static generateBackupObject() {
        const payload = {};
        this.STORAGE_KEYS.forEach(key => {
            const raw = localStorage.getItem(key);
            if (raw !== null) {
                try {
                    payload[key] = JSON.parse(raw);
                } catch (e) {
                    payload[key] = raw;
                }
            }
        });

        // Tüm daily_quests_* anahtarlarını da ekle
        for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && k.startsWith('daily_quests_')) {
                try {
                    payload[k] = JSON.parse(localStorage.getItem(k));
                } catch (e) {
                    payload[k] = localStorage.getItem(k);
                }
            }
        }

        // Özet İstatistikler
        let completedStages = 0;
        let learnedWords = 0;
        if (typeof LevelProgressService !== 'undefined') {
            const global = LevelProgressService.getGlobalStats();
            completedStages = global.completedStages || 0;
            learnedWords = global.learnedWords || 0;
        }

        const streak = (typeof StreakService !== 'undefined') ? StreakService.getData().streak : 1;
        const xp = (typeof QuestService !== 'undefined') ? QuestService.getUserXP() : 0;

        return {
            meta: {
                app: 'LingoFox',
                version: '2.0',
                exportedAt: new Date().toISOString(),
                summary: {
                    completedStages,
                    learnedWords,
                    streak,
                    xp
                }
            },
            data: payload
        };
    }

    /**
     * JSON Dosyası Olarak İndirir (Dışa Aktar)
     */
    static exportToFile() {
        try {
            const backupObj = this.generateBackupObject();
            const jsonStr = JSON.stringify(backupObj, null, 2);
            const blob = new Blob([jsonStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);

            const now = new Date();
            const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
            const filename = `LingoFox_Yedek_${dateStr}.json`;

            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            if (typeof playSound === 'function') playSound('correct');
            this.showToast(`✓ Yedek dosyası indirildi: ${filename}`);
        } catch (e) {
            console.error("Backup export error:", e);
            alert("Yedekleme oluşturulurken bir hata oluştu: " + e.message);
        }
    }

    /**
     * JSON Verisini Panoya Kopyalar
     */
    static copyToClipboard() {
        try {
            const backupObj = this.generateBackupObject();
            const jsonStr = JSON.stringify(backupObj);

            navigator.clipboard.writeText(jsonStr).then(() => {
                if (typeof playSound === 'function') playSound('correct');
                this.showToast("✓ Yedek metni panoya kopyalandı!");
            }).catch(err => {
                // Fallback textarea
                const ta = document.createElement('textarea');
                ta.value = jsonStr;
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                document.body.removeChild(ta);
                this.showToast("✓ Yedek metni panoya kopyalandı!");
            });
        } catch (e) {
            console.error("Clipboard copy error:", e);
        }
    }

    /**
     * Seçilen Yedek Dosyasını Okur ve Doğrular
     */
    static handleFileSelect(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            this.processJsonInput(e.target.result);
        };
        reader.readAsText(file);
    }

    /**
     * Yapıştırılan veya okunan JSON metnini inceler ve önizleme gösterir
     */
    static processJsonInput(jsonString) {
        try {
            const parsed = JSON.parse(jsonString.trim());
            let data = null;
            let summary = null;

            if (parsed.meta && parsed.data) {
                // Standart LingoFox formatı
                data = parsed.data;
                summary = parsed.meta.summary;
            } else if (typeof parsed === 'object') {
                // Doğrudan veri objesi
                data = parsed;
            }

            if (!data || typeof data !== 'object') {
                throw new Error("Geçersiz yedek dosyası yapısı.");
            }

            this.pendingRestoreData = data;

            // Önizleme alanını güncelle
            const previewEl = document.getElementById('backupPreviewBanner');
            const restoreBtn = document.getElementById('btnApplyRestore');
            if (previewEl && restoreBtn) {
                const stages = summary ? summary.completedStages : '?';
                const words = summary ? summary.learnedWords : '?';
                const streak = summary ? summary.streak : '?';
                const xp = summary ? summary.xp : '?';

                previewEl.innerHTML = `
                    <div style="font-weight: 800; color: #10b981; margin-bottom: 4px;">✓ Geçerli LingoFox Yedeği Doğrulandı</div>
                    <div>📊 Bulunan İlerleme: <strong>${stages} Bölüm</strong> • <strong>${words} Kelime</strong> • <strong>${streak} Gün Seri</strong> • <strong>${xp} XP</strong></div>
                    <div style="font-size: 0.7rem; color: var(--text-muted); margin-top: 4px;">Uygulamak için aşağıdaki butona basın. Mevcut cihazdaki veriler güncellenecektir.</div>
                `;
                previewEl.style.display = 'block';
                restoreBtn.style.display = 'inline-flex';
            }

            if (typeof playSound === 'function') playSound('click');
        } catch (err) {
            alert("Hata: Dosya geçerli bir LingoFox yedeği formatında değil.\n" + err.message);
            this.pendingRestoreData = null;
        }
    }

    /**
     * Onaylanan Yedeği Sisteme Yazar ve Sayfayı Yeniler
     */
    static applyRestore() {
        if (!this.pendingRestoreData) {
            alert("Lütfen önce geçerli bir yedek dosyası seçin.");
            return;
        }

        if (!confirm("Bu yedeği içe aktarmak istediğinizden emin misiniz? Mevcut ilerlemeniz bu dosyadaki verilerle güncellenecektir.")) {
            return;
        }

        try {
            const data = this.pendingRestoreData;
            const allowedKeys = new Set(this.STORAGE_KEYS);
            for (const key in data) {
                if (!Object.prototype.hasOwnProperty.call(data, key)) continue;
                if (!allowedKeys.has(key) && !key.startsWith('daily_quests_')) continue;
                const val = data[key];
                if (typeof val === 'string') {
                    localStorage.setItem(key, val);
                } else {
                    localStorage.setItem(key, JSON.stringify(val));
                }
            }

            if (typeof playSound === 'function') playSound('correct');
            alert("Tebrikler! Yedek başarıyla geri yüklendi. Uygulama güncel verilerinizle yeniden başlatılıyor.");
            window.location.reload();
        } catch (e) {
            alert("Geri yükleme sırasında hata oluştu: " + e.message);
        }
    }

    static showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'lingofox-floating-toast';
        toast.innerHTML = `
            <span class="toast-star-icon">💾</span>
            <div>${message}</div>
        `;
        document.body.appendChild(toast);
        setTimeout(() => toast.classList.add('visible'), 50);
        setTimeout(() => {
            toast.classList.remove('visible');
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    }

    /**
     * Modal Kontrolleri
     */
    static openModal() {
        const modal = document.getElementById('backupModal');
        if (!modal) return;
        this.pendingRestoreData = null;
        const previewEl = document.getElementById('backupPreviewBanner');
        const restoreBtn = document.getElementById('btnApplyRestore');
        if (previewEl) previewEl.style.display = 'none';
        if (restoreBtn) restoreBtn.style.display = 'none';
        modal.classList.add('is-open');
    }

    static closeModal() {
        const modal = document.getElementById('backupModal');
        if (modal) modal.classList.remove('is-open');
    }
}

// Global Window Export
if (typeof window !== 'undefined') {
    window.BackupService = BackupService;
}

