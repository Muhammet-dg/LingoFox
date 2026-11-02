// =========================================================================
// --- MISTAKE HUB SERVICE (HATA DEFTERİM & ZAYIF NOKTALAR) ---
// =========================================================================

class MistakeService {
    static STORAGE_KEY = 'lingofox_mistakes';
    static practiceState = {
        active: false,
        list: [],
        currentIndex: 0,
        currentWord: null
    };

    /**
     * Kayıtlı tüm hataları getirir
     */
    static getMistakes() {
        try {
            const raw = localStorage.getItem(this.STORAGE_KEY);
            if (raw) {
                return JSON.parse(raw);
            }
        } catch (e) {
            console.warn("Mistake parse error:", e);
        }
        return [];
    }

    static saveMistakes(list) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list));
            this.updateBadge();
        } catch (e) {
            console.warn("Mistake save error:", e);
        }
    }

    /**
     * Yanlış bilinen kelimeyi/cümleyi sessizce kaydeder
     * @param {string} english 
     * @param {string} turkish 
     * @param {string} source ('quiz' | 'dictation' | 'scramble' | 'foxman' | 'arcade')
     */
    static recordMistake(english, turkish, source = 'quiz') {
        if (!english || !turkish) return;

        const cleanEn = english.trim();
        const cleanTr = turkish.trim();
        const list = this.getMistakes();

        const existing = list.find(item => item.english.toLowerCase() === cleanEn.toLowerCase());

        if (existing) {
            existing.mistakeCount = (existing.mistakeCount || 1) + 1;
            existing.correctStreak = 0; // Hata yapıldığı için seri sıfırlanır
            existing.lastMistakeAt = new Date().toISOString();
            existing.source = source;
        } else {
            list.unshift({
                id: 'mistake_' + Math.random().toString(36).substring(2, 9),
                wordId: cleanEn.toLowerCase(),
                english: cleanEn,
                turkish: cleanTr,
                mistakeCount: 1,
                correctStreak: 0,
                lastMistakeAt: new Date().toISOString(),
                source: source
            });
        }

        this.saveMistakes(list);
    }

    /**
     * Pratik modunda kelime doğru bilindiğinde çağrılır.
     * 2 kez ardışık doğru bilinirse hata defterinden silinir!
     */
    static recordCorrect(english) {
        const list = this.getMistakes();
        const cleanEn = english.trim().toLowerCase();
        const idx = list.findIndex(item => item.english.toLowerCase() === cleanEn);

        if (idx === -1) return { removed: false };

        const item = list[idx];
        item.correctStreak = (item.correctStreak || 0) + 1;

        if (item.correctStreak >= 2) {
            // 2 kez doğru bilindi -> Hata defterinden mezun oldu!
            list.splice(idx, 1);
            this.saveMistakes(list);
            if (typeof AchievementService !== 'undefined') {
                AchievementService.checkAchievements('mistake_cleared');
            }
            return { removed: true, english: item.english };
        } else {
            this.saveMistakes(list);
            return { removed: false, streak: item.correctStreak };
        }
    }

    /**
     * Belirli bir hatayı manuel siler
     */
    static removeMistake(id) {
        let list = this.getMistakes();
        list = list.filter(item => item.id !== id);
        this.saveMistakes(list);
        this.renderModal();
    }

    /**
     * Üst bardaki minimalist kitap ikonunun rozetini günceller
     */
    static updateBadge() {
        const badge = document.getElementById('mistakeBadgeCount');
        if (!badge) return;

        const count = this.getMistakes().length;
        if (count > 0) {
            badge.innerText = count > 99 ? '99+' : String(count);
            badge.style.display = 'inline-flex';
        } else {
            badge.style.display = 'none';
        }
    }

    /**
     * Hata Defteri Modalını Açar
     */
    static openModal() {
        if (typeof playSound === 'function') playSound('click');
        const modal = document.getElementById('mistakeModal');
        if (!modal) return;

        this.practiceState.active = false;
        modal.style.display = 'flex';
        this.renderModal();
    }

    /**
     * Hata Defteri Modalını Kapatır
     */
    static closeModal() {
        if (typeof playSound === 'function') playSound('click');
        const modal = document.getElementById('mistakeModal');
        if (modal) modal.style.display = 'none';
        this.practiceState.active = false;
    }

    /**
     * Modal içeriğini çizer (Liste görünümü)
     */
    static renderModal() {
        const container = document.getElementById('mistakeModalContent');
        if (!container) return;

        const mistakes = this.getMistakes();

        if (mistakes.length === 0) {
            container.innerHTML = `
                <div class="mistake-empty-state">
                    <div class="mistake-empty-icon">🌟</div>
                    <h3 class="mistake-empty-title">Hata Defterin Tertemiz!</h3>
                    <p class="mistake-empty-desc">
                        Henüz kaydedilmiş bir zayıf nokta bulunmuyor. Test ve pratiklerde takıldığın kelimeler burada birikecektir.
                    </p>
                    <button class="btn btn-primary" onclick="MistakeService.closeModal()">Pratik Yapmaya Dön</button>
                </div>
            `;
            return;
        }

        let listHtml = mistakes.map(item => `
            <div class="mistake-item-card" id="${item.id}">
                <div class="mistake-item-left">
                    <div class="mistake-item-word-row">
                        <span class="mistake-item-word">${item.english}</span>
                        <button class="mistake-listen-btn" onclick="MistakeService.pronounce('${item.english.replace(/'/g, "\\'")}')" title="Dinle">
                            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                                <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                            </svg>
                        </button>
                        ${item.correctStreak > 0 ? `<span class="mistake-streak-badge">⚡ ${item.correctStreak}/2 Doğru</span>` : ''}
                    </div>
                    <div class="mistake-item-meaning">${item.turkish}</div>
                </div>
                <div class="mistake-item-actions">
                    <span class="mistake-count-pill" title="Hata sayısı">${item.mistakeCount} Hata</span>
                    <button class="mistake-delete-btn" onclick="MistakeService.removeMistake('${item.id}')" title="Listeden kaldır">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                </div>
            </div>
        `).join('');

        container.innerHTML = `
            <div class="mistake-hub-header">
                <div class="mistake-hub-title-wrap">
                    <span class="mistake-hub-icon">📓</span>
                    <div>
                        <h2 class="mistake-hub-title">Hata Defterim</h2>
                        <span class="mistake-hub-subtitle">${mistakes.length} zayıf nokta kaydedildi</span>
                    </div>
                </div>
                <button class="modal-close-icon" onclick="MistakeService.closeModal()">✕</button>
            </div>

            <div class="mistake-hub-notice">
                💡 <strong>Pekiştirme Kuralı:</strong> Bir kelimeyi pratik modunda art arda <strong>2 kez doğru</strong> bildiğinde listeden otomatik silinir!
            </div>

            <div class="mistake-items-list">
                ${listHtml}
            </div>

            <div class="mistake-hub-footer">
                <button class="btn btn-primary btn-practice-mistakes" onclick="MistakeService.startPractice()">
                    🚀 Bu Hataları Pratik Yap (${mistakes.length})
                </button>
            </div>
        `;
    }

    /**
     * Hata pekiştirme modunu başlatır
     */
    static startPractice() {
        const mistakes = this.getMistakes();
        if (mistakes.length === 0) return;

        if (typeof playSound === 'function') playSound('click');
        this.practiceState.active = true;
        this.practiceState.list = [...mistakes].sort(() => Math.random() - 0.5);
        this.practiceState.currentIndex = 0;

        this.renderPracticeCard();
    }

    /**
     * Pratik kartını çizer
     */
    static renderPracticeCard() {
        const container = document.getElementById('mistakeModalContent');
        if (!container) return;

        const { list, currentIndex } = this.practiceState;

        if (currentIndex >= list.length) {
            // Pratik tamamlandı
            container.innerHTML = `
                <div class="mistake-empty-state">
                    <div class="mistake-empty-icon">🎉</div>
                    <h3 class="mistake-empty-title">Harika Pratik Seansı!</h3>
                    <p class="mistake-empty-desc">
                        Tüm zayıf noktalarını gözden geçirdin. Doğru bildiğin kelimelerin puanı düşürüldü.
                    </p>
                    <button class="btn btn-primary" onclick="MistakeService.renderModal()">Hata Listesine Dön</button>
                </div>
            `;
            return;
        }

        const current = list[currentIndex];
        this.practiceState.currentWord = current;

        // 3 yanıltıcı seçenek üret
        const pool = this.getMistakes();
        const distractors = pool
            .filter(m => m.turkish !== current.turkish)
            .map(m => m.turkish);

        // Havuz yetersizse varsayılan distractors
        const fallbackOptions = ["Önemli", "Geliştirmek", "Ulaşmak", "Başarı", "Farklı"];
        while (distractors.length < 3) {
            const fb = fallbackOptions[Math.floor(Math.random() * fallbackOptions.length)];
            if (!distractors.includes(fb) && fb !== current.turkish) {
                distractors.push(fb);
            }
        }

        const options = [current.turkish, ...distractors.slice(0, 3)].sort(() => Math.random() - 0.5);

        container.innerHTML = `
            <div class="mistake-hub-header">
                <button class="mistake-back-btn" onclick="MistakeService.renderModal()">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="15 18 9 12 15 6"></polyline>
                    </svg>
                    Listeye Dön
                </button>
                <span class="mistake-practice-counter">${currentIndex + 1} / ${list.length}</span>
                <button class="modal-close-icon" onclick="MistakeService.closeModal()">✕</button>
            </div>

            <div class="mistake-practice-card">
                <span class="mistake-practice-tag">🎯 Hata Pekiştirme</span>
                <h2 class="mistake-practice-word">${current.english}</h2>
                <button class="sound-play-btn" onclick="MistakeService.pronounce('${current.english.replace(/'/g, "\\'")}')" style="margin-top: 8px;">
                    🔊 Telaffuzu Dinle
                </button>
            </div>

            <p class="mistake-practice-prompt">Bu kelimenin doğru Türkçe karşılığı hangisidir?</p>

            <div class="mistake-practice-options" id="mistakePracticeOptions">
                ${options.map(opt => `
                    <button class="mistake-opt-btn" onclick="MistakeService.checkAnswer(this, '${opt.replace(/'/g, "\\'")}', '${current.turkish.replace(/'/g, "\\'")}')">
                        ${opt}
                    </button>
                `).join('')}
            </div>
        `;
    }

    /**
     * Pratik cevabını kontrol eder
     */
    static checkAnswer(btnEl, selected, correct) {
        const optionBtns = document.querySelectorAll('.mistake-opt-btn');
        optionBtns.forEach(b => b.disabled = true);

        const current = this.practiceState.currentWord;
        const isCorrect = (selected.trim() === correct.trim());

        if (isCorrect) {
            btnEl.classList.add('is-correct');
            if (typeof playSound === 'function') playSound('correct');

            const res = this.recordCorrect(current.english);
            if (res.removed) {
                QuestService.showDailyRewardToast(`✨ "${current.english}" 2 kez doğru bilinerek Hata Defterinden temizlendi!`);
            }
        } else {
            btnEl.classList.add('is-incorrect');
            if (typeof playSound === 'function') playSound('incorrect');

            optionBtns.forEach(b => {
                if (b.innerText.trim() === correct.trim()) {
                    b.classList.add('is-correct');
                }
            });

            this.recordMistake(current.english, current.turkish);
        }

        setTimeout(() => {
            this.practiceState.currentIndex++;
            this.renderPracticeCard();
        }, 1100);
    }

    static pronounce(word) {
        if (typeof pronounceWord === 'function') {
            pronounceWord(word);
        } else if ('speechSynthesis' in window) {
            const u = new SpeechSynthesisUtterance(word);
            u.lang = 'en-US';
            window.speechSynthesis.speak(u);
        }
    }
}

// Global window nesnesine bağla
if (typeof window !== 'undefined') {
    window.MistakeService = MistakeService;
    window.openMistakeModal = () => MistakeService.openModal();
    window.closeMistakeModal = () => MistakeService.closeModal();
}
