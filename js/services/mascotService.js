// =========================================================================
// --- LINGOFOX MASCOT & FOX CLOSET SERVICE (TİLKİ DOSTUM & GARDIROP) -----
// =========================================================================

class MascotService {
    static STORAGE_KEY = 'lingofox_mascot_v1';

    // Gardıroptaki mevcut tüm aksesuarlar
    static ACCESSORIES = [
        // --- 1. ŞAPKALAR (HEAD) ---
        {
            id: 'cap_starter',
            category: 'head',
            name: 'Mavi Spor Şapka',
            desc: 'Enerjik sokak tarzı şapka',
            icon: '🧢',
            cost: 0,
            color: '#3b82f6',
            defaultUnlocked: true
        },
        {
            id: 'grad_cap',
            category: 'head',
            name: 'Mezuniyet Kepi',
            desc: 'Akademik başarı simgesi',
            icon: '🎓',
            cost: 100,
            color: '#1e1b4b'
        },
        {
            id: 'wizard_hat',
            category: 'head',
            name: 'Büyücü Şapkası',
            desc: 'Kelimelerin sihirli gücü',
            icon: '🧙‍♂️',
            color: '#6366f1',
            cost: 200
        },
        {
            id: 'crown',
            category: 'head',
            name: 'Altın Kral Tacı',
            desc: 'LingoFox şampiyonlarına özel',
            icon: '👑',
            color: '#f59e0b',
            cost: 350
        },

        // --- 2. GÖZLÜKLER (EYES) ---
        {
            id: 'sunglasses',
            category: 'eyes',
            name: 'Havalı Güneş Gözlüğü',
            desc: 'Yaz günleri için tarz gözlük',
            icon: '🕶️',
            color: '#0f172a',
            cost: 80
        },
        {
            id: 'smart_glasses',
            category: 'eyes',
            name: 'Bilgin Yuvarlak Gözlük',
            desc: 'Kelime haznesini geliştiren bilgelik',
            icon: '🧐',
            color: '#d97706',
            cost: 120
        },

        // --- 3. BOYUN & AKSESUAR (NECK) ---
        {
            id: 'bow_tie',
            category: 'neck',
            name: 'Şık Papyon',
            desc: 'Zarif bir beyefendi/hanımefendi dokunuşu',
            icon: '🎀',
            color: '#ef4444',
            cost: 90
        },
        {
            id: 'winter_scarf',
            category: 'neck',
            name: 'Kırmızı Kış Atkısı',
            desc: 'Sıcacık örme kışlık atkı',
            icon: '🧣',
            color: '#dc2626',
            cost: 140
        },
        {
            id: 'headphones',
            category: 'neck',
            name: 'RGB Gamer Kulaklığı',
            desc: 'Telaffuz ve dinleme refleksleri için',
            icon: '🎧',
            color: '#06b6d4',
            cost: 180
        }
    ];

    /**
     * Maskot verilerini getirir
     */
    static getState() {
        try {
            const raw = localStorage.getItem(this.STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (!Array.isArray(parsed.unlockedItems)) {
                    parsed.unlockedItems = ['cap_starter'];
                }
                if (!parsed.equipped) {
                    parsed.equipped = { head: 'cap_starter', eyes: null, neck: null };
                }
                return parsed;
            }
        } catch (e) {
            console.warn("Mascot parse error:", e);
        }

        const initial = {
            equipped: { head: 'cap_starter', eyes: null, neck: null },
            unlockedItems: ['cap_starter'],
            patCount: 0,
            lastPatDate: null
        };
        this.saveState(initial);
        return initial;
    }

    static saveState(state) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(state));
        } catch (e) {
            console.warn("Mascot save error:", e);
        }
    }

    /**
     * Günün pratik durumuna göre tilkinin ruh halini belirler
     * @returns {'happy' | 'sleepy'}
     */
    static getEmotion() {
        if (typeof StreakService !== 'undefined') {
            const data = StreakService.getData();
            const todayKey = StreakService.formatDateKey(new Date());
            const todayHistory = data && data.history ? data.history[todayKey] : null;
            if (todayHistory && todayHistory.count > 0) {
                return 'happy';
            }
        }
        return 'sleepy';
    }

    /**
     * Duruma göre motive edici konuşma balonu metni seçer
     */
    static getRandomSpeech() {
        const emotion = this.getEmotion();
        if (emotion === 'happy') {
            const happyQuotes = [
                "Bugün süpersin! Serimiz alev alev 🔥",
                "Harika bir ivme yakaladık, aynen devam! 🚀",
                "Kelimeleri su gibi ezberliyoruz! 🦊✨",
                "Seninle pratik yapmak çok eğlenceli!",
                "Bir sonraki bölüme geçmeye hazır mısın? ⭐"
            ];
            return happyQuotes[Math.floor(Math.random() * happyQuotes.length)];
        } else {
            const sleepyQuotes = [
                "Hadi 1 test çözelim, enerjim yerine gelsin! 🥱",
                "Bugünkü serimizi korumayı unutmayalım! 🦊💤",
                "Biraz pratik yaparsak hemen uyanırım! ✨",
                "Hadi bir arcade oyunu patlatalım! 🎮"
            ];
            return sleepyQuotes[Math.floor(Math.random() * sleepyQuotes.length)];
        }
    }

    /**
     * Dinamik SVG Maskot ve Aksesuar Çizimi
     */
    static generateFoxSVG(equipped = null, emotion = 'happy') {
        const state = equipped || this.getState().equipped;
        const headItem = state.head;
        const eyesItem = state.eyes;
        const neckItem = state.neck;

        // Göz Çizimleri
        let eyesSVG = '';
        if (emotion === 'happy') {
            // Gülen parıltılı gözler (^ ^)
            eyesSVG = `
                <path d="M34 50 Q40 43 46 50" stroke="#0f172a" stroke-width="3" fill="none" stroke-linecap="round" />
                <path d="M54 50 Q60 43 66 50" stroke="#0f172a" stroke-width="3" fill="none" stroke-linecap="round" />
            `;
        } else {
            // Uykulu hafif kapalı gözler (- -)
            eyesSVG = `
                <line x1="34" y1="50" x2="46" y2="50" stroke="#0f172a" stroke-width="3" stroke-linecap="round" />
                <line x1="54" y1="50" x2="66" y2="50" stroke="#0f172a" stroke-width="3" stroke-linecap="round" />
                <path d="M48 64 Q50 67 52 64" stroke="#0f172a" stroke-width="1.8" fill="none" />
            `;
        }

        // Aksesuarlar SVG Kodları
        let headSVG = '';
        if (headItem === 'cap_starter') {
            // Mavi Spor Şapka
            headSVG = `
                <!-- Spor Şapka -->
                <path d="M24 35 Q50 18 76 35 L78 40 Q50 28 22 40 Z" fill="#2563eb" />
                <path d="M22 38 Q50 24 78 38 L88 44 Q50 36 20 44 Z" fill="#1d4ed8" />
                <circle cx="50" cy="24" r="3" fill="#ffffff" />
            `;
        } else if (headItem === 'grad_cap') {
            // Mezuniyet Kepi
            headSVG = `
                <!-- Mezuniyet Kepi -->
                <polygon points="50,14 85,25 50,34 15,25" fill="#1e1b4b" stroke="#312e81" stroke-width="1" />
                <rect x="36" y="28" width="28" height="8" rx="3" fill="#111827" />
                <line x1="50" y1="24" x2="78" y2="38" stroke="#f59e0b" stroke-width="2" />
                <circle cx="78" cy="38" r="3" fill="#f59e0b" />
            `;
        } else if (headItem === 'crown') {
            // Altın Kral Tacı
            headSVG = `
                <!-- Kral Tacı -->
                <polygon points="26,38 30,18 42,26 50,12 58,26 70,18 74,38" fill="#f59e0b" stroke="#d97706" stroke-width="1.5" />
                <circle cx="50" cy="12" r="3" fill="#ef4444" />
                <circle cx="30" cy="18" r="2.5" fill="#06b6d4" />
                <circle cx="70" cy="18" r="2.5" fill="#06b6d4" />
                <rect x="25" y="34" width="50" height="5" rx="2" fill="#d97706" />
            `;
        } else if (headItem === 'wizard_hat') {
            // Büyücü Şapkası
            headSVG = `
                <!-- Büyücü Şapkası -->
                <ellipse cx="50" cy="38" rx="34" ry="7" fill="#4338ca" />
                <path d="M25 37 L50 6 L75 37 Z" fill="#6366f1" />
                <polygon points="50,16 52,20 56,20 53,23 54,27 50,25 46,27 47,23 44,20 48,20" fill="#fde047" />
            `;
        }

        let eyesAccessorySVG = '';
        if (eyesItem === 'sunglasses') {
            // Havalı Güneş Gözlüğü
            eyesAccessorySVG = `
                <!-- Güneş Gözlüğü -->
                <path d="M28 47 L46 47 L43 57 L31 57 Z" fill="#0f172a" rx="2" />
                <path d="M54 47 L72 47 L69 57 L57 57 Z" fill="#0f172a" rx="2" />
                <line x1="46" y1="48" x2="54" y2="48" stroke="#0f172a" stroke-width="2.5" />
                <line x1="28" y1="48" x2="18" y2="44" stroke="#0f172a" stroke-width="2" />
                <line x1="72" y1="48" x2="82" y2="44" stroke="#0f172a" stroke-width="2" />
                <line x1="31" y1="49" x2="38" y2="55" stroke="#ffffff" stroke-width="1.2" opacity="0.6" />
                <line x1="57" y1="49" x2="64" y2="55" stroke="#ffffff" stroke-width="1.2" opacity="0.6" />
            `;
        } else if (eyesItem === 'smart_glasses') {
            // Bilgin Gözlüğü
            eyesAccessorySVG = `
                <!-- Yuvarlak Gözlük -->
                <circle cx="39" cy="50" r="9" fill="rgba(255,255,255,0.2)" stroke="#b45309" stroke-width="2.2" />
                <circle cx="61" cy="50" r="9" fill="rgba(255,255,255,0.2)" stroke="#b45309" stroke-width="2.2" />
                <path d="M48 49 Q50 46 52 49" stroke="#b45309" stroke-width="2" fill="none" />
                <line x1="30" y1="49" x2="20" y2="46" stroke="#b45309" stroke-width="1.8" />
                <line x1="70" y1="49" x2="80" y2="46" stroke="#b45309" stroke-width="1.8" />
            `;
        }

        let neckSVG = '';
        if (neckItem === 'headphones') {
            // Gamer Kulaklığı
            neckSVG = `
                <!-- Kulaklık Bandı -->
                <path d="M16 52 Q50 16 84 52" stroke="#06b6d4" stroke-width="4.5" fill="none" stroke-linecap="round" />
                <!-- Kulaklık Yastıkları -->
                <rect x="11" y="44" width="9" height="18" rx="4" fill="#0891b2" />
                <rect x="80" y="44" width="9" height="18" rx="4" fill="#0891b2" />
                <circle cx="15.5" cy="53" r="2.5" fill="#a5f3fc" />
                <circle cx="84.5" cy="53" r="2.5" fill="#a5f3fc" />
            `;
        } else if (neckItem === 'winter_scarf') {
            // Kırmızı Atkı
            neckSVG = `
                <!-- Kırmızı Kış Atkısı -->
                <rect x="30" y="80" width="40" height="11" rx="5" fill="#dc2626" />
                <path d="M60 85 L70 98 L60 98 Z" fill="#b91c1c" />
                <line x1="36" y1="80" x2="36" y2="91" stroke="#ffffff" stroke-width="1.5" opacity="0.6" />
                <line x1="44" y1="80" x2="44" y2="91" stroke="#ffffff" stroke-width="1.5" opacity="0.6" />
                <line x1="52" y1="80" x2="52" y2="91" stroke="#ffffff" stroke-width="1.5" opacity="0.6" />
            `;
        } else if (neckItem === 'bow_tie') {
            // Şık Papyon
            neckSVG = `
                <!-- Papyon -->
                <polygon points="40,84 40,94 48,89" fill="#dc2626" />
                <polygon points="60,84 60,94 52,89" fill="#dc2626" />
                <circle cx="50" cy="89" r="3" fill="#991b1b" />
            `;
        }

        return `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" class="mascot-svg-wrapper">
                <defs>
                    <linearGradient id="foxHeadGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stop-color="#ff7a00" />
                        <stop offset="100%" stop-color="#ea580c" />
                    </linearGradient>
                    <linearGradient id="foxEarInner" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stop-color="#fdba74" />
                        <stop offset="100%" stop-color="#f97316" />
                    </linearGradient>
                </defs>
                <!-- Kulaklar -->
                <polygon points="18,18 45,42 22,56" fill="url(#foxHeadGrad)" />
                <polygon points="23,24 40,41 26,50" fill="url(#foxEarInner)" opacity="0.9" />
                <polygon points="82,18 55,42 78,56" fill="url(#foxHeadGrad)" />
                <polygon points="77,24 60,41 74,50" fill="url(#foxEarInner)" opacity="0.9" />

                <!-- Ana Yüz Şekli -->
                <polygon points="50,86 16,48 84,48" fill="url(#foxHeadGrad)" />
                <!-- Beyaz Yanaklar -->
                <polygon points="50,86 16,48 50,56" fill="rgba(255,255,255,0.92)" />
                <polygon points="50,86 84,48 50,56" fill="rgba(255,255,255,0.85)" />

                <!-- Burun -->
                <polygon points="46,80 54,80 50,85" fill="#0f172a" />

                <!-- Gözler -->
                ${eyesSVG}

                <!-- Gözlük Aksesuarı -->
                ${eyesAccessorySVG}

                <!-- Boyun / Kulaklık Aksesuarı -->
                ${neckSVG}

                <!-- Şapka Aksesuarı -->
                ${headSVG}
            </svg>
        `;
    }

    /**
     * Tilkiyi sevme / pati verme etkileşimi
     */
    static patMascot() {
        const state = this.getState();
            const avatarBoxes = document.querySelectorAll('.mascot-avatar-box, .dressing-avatar-stage, #mascotModalAvatarStage');
            avatarBoxes.forEach(avatarBox => {
                avatarBox.classList.remove('is-wiggling');
                void avatarBox.offsetWidth; // reflow
                avatarBox.classList.add('is-wiggling');

                // Floating heart efekti
                const heart = document.createElement('div');
                heart.className = 'mascot-pet-heart';
                heart.innerText = ['❤️', '✨', '🐾', '🌟'][Math.floor(Math.random() * 4)];
                heart.style.setProperty('--tx', `${(Math.random() * 28) - 14}px`);
                avatarBox.appendChild(heart);
                setTimeout(() => heart.remove(), 800);
        });

        if (typeof playSound === 'function') {
            playSound('correct');
        }

        // Günlük/Saatlik Sevgi XP Ödülü
        const todayStr = new Date().toDateString();
        if (state.lastPatDate !== todayStr) {
            state.lastPatDate = todayStr;
            state.patCount = (state.patCount || 0) + 1;
            this.saveState(state);

            if (typeof QuestService !== 'undefined') {
                QuestService.addXP(5);
                QuestService.showDailyRewardToast("Mırrr! Tilkini sevdin ve +5 XP kazandın! 🦊❤️");
            }
        }

        // Konuşma balonlarını güncelle
        const bubbles = document.querySelectorAll('.mascot-speech-bubble, #mascotSpeechBubble, #modalMascotSpeech');
        bubbles.forEach(bubble => {
            bubble.innerText = "Mırrr! Sevilmek çok güzel 🥰";
        });

        // Başarı kontrolünü tetikle
        if (typeof AchievementService !== 'undefined') {
            AchievementService.checkAchievements('pat_mascot');
        }
    }

    /**
     * Eşya Satın Alır (XP ile)
     */
    static buyItem(itemId) {
        const item = this.ACCESSORIES.find(a => a.id === itemId);
        if (!item) return;

        const state = this.getState();
        if (state.unlockedItems.includes(itemId)) {
            this.equipItem(item.category, itemId);
            return;
        }

        const userXP = typeof QuestService !== 'undefined' ? QuestService.getUserXP() : 0;
        if (userXP < item.cost) {
            if (typeof QuestService !== 'undefined') {
                QuestService.showDailyRewardToast(`Yetersiz XP! ${item.name} için ${item.cost} XP gerekiyor (Sende: ${userXP} XP).`);
            }
            if (typeof playSound === 'function') playSound('incorrect');
            return;
        }

        // XP Düş
        if (typeof QuestService !== 'undefined') {
            QuestService.spendXP(item.cost);
        }

        state.unlockedItems.push(itemId);
        state.equipped[item.category] = itemId;
        this.saveState(state);

        if (typeof playSound === 'function') playSound('correct');
        if (typeof QuestService !== 'undefined') {
            QuestService.showDailyRewardToast(`🎉 ${item.name} açıldı ve giyildi!`);
        }

        this.renderWidget();
        this.renderModalContent();

        if (typeof AchievementService !== 'undefined') {
            AchievementService.checkAchievements('mascot_item');
        }
    }

    /**
     * Aksesuar Giyer
     */
    static equipItem(category, itemId) {
        const state = this.getState();
        if (!state.unlockedItems.includes(itemId)) return;

        state.equipped[category] = itemId;
        this.saveState(state);

        if (typeof playSound === 'function') playSound('click');
        this.renderWidget();
        this.renderModalContent();
    }

    /**
     * Aksesuar Çıkarır
     */
    static unequipItem(category) {
        const state = this.getState();
        state.equipped[category] = null;
        this.saveState(state);

        if (typeof playSound === 'function') playSound('click');
        this.renderWidget();
        this.renderModalContent();
    }

    /**
     * Ana Menü Widget'ını Çizer
     */
    static renderWidget() {
        const container = document.getElementById('mascotHeroWidget');
        if (!container) return;

        const emotion = this.getEmotion();
        const speech = this.getRandomSpeech();
        const svgCode = this.generateFoxSVG(null, emotion);

        container.innerHTML = `
            <div class="mascot-hero-card">
                <div class="mascot-ambient-glow"></div>
                <div class="mascot-avatar-box ${emotion === 'sleepy' ? 'sleepy-state' : ''}" 
                     id="mascotAvatarBox" 
                     onclick="MascotService.patMascot()" 
                     title="Tilkini sevmek için tıkla!">
                    ${svgCode}
                    ${emotion === 'sleepy' ? '<span class="mascot-sleepy-zzz">Zzz</span>' : ''}
                </div>
                <div class="mascot-info-col">
                    <div class="mascot-header-row">
                        <div class="mascot-name-badge">
                            <span>LingoFox</span>
                        </div>
                        <span class="mascot-status-pill ${emotion}">
                            ${emotion === 'happy' ? 'Enerjik & Mutlu 🌟' : 'Biraz Uykulu 💤'}
                        </span>
                    </div>
                    <div class="mascot-speech-bubble" id="mascotSpeechBubble">
                        ${speech}
                    </div>
                    <div class="mascot-actions-row">
                        <button class="mascot-mini-btn" onclick="MascotService.patMascot()">
                            <span>🐾 Sev & Pati Ver</span>
                        </button>
                        <button class="mascot-mini-btn closet-btn" onclick="MascotService.openModal()">
                            <span>👗 Gardırop</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Gardırop Modalı Aç/Kapat
     */
    static openModal() {
        const modal = document.getElementById('mascotModal');
        if (!modal) return;
        this.activeCategory = 'head';
        this.renderModalContent();
        modal.classList.add('is-open');
    }

    static closeModal() {
        const modal = document.getElementById('mascotModal');
        if (modal) modal.classList.remove('is-open');
    }

    static setCategory(cat) {
        this.activeCategory = cat;
        this.renderModalContent();
    }

    static renderModalContent() {
        const container = document.getElementById('mascotModalContent');
        if (!container) return;

        const state = this.getState();
        const emotion = this.getEmotion();
        const speech = this.getRandomSpeech();
        const currentCategory = this.activeCategory || 'head';
        const userXP = typeof QuestService !== 'undefined' ? QuestService.getUserXP() : 0;
        const previewSVG = this.generateFoxSVG(state.equipped, emotion);

        const filteredItems = this.ACCESSORIES.filter(a => a.category === currentCategory);

        let itemsHtml = '';
        filteredItems.forEach(item => {
            const isUnlocked = state.unlockedItems.includes(item.id);
            const isEquipped = state.equipped[item.category] === item.id;

            let actionBtn = '';
            if (isEquipped) {
                actionBtn = `<button class="closet-action-btn btn-unequip" onclick="MascotService.unequipItem('${item.category}')">Çıkar</button>`;
            } else if (isUnlocked) {
                actionBtn = `<button class="closet-action-btn btn-equip" onclick="MascotService.equipItem('${item.category}', '${item.id}')">Giy</button>`;
            } else {
                actionBtn = `<button class="closet-action-btn btn-buy" onclick="MascotService.buyItem('${item.id}')">${item.cost} XP ile Aç</button>`;
            }

            itemsHtml += `
                <div class="closet-item-card ${isEquipped ? 'is-equipped' : ''}">
                    <div class="closet-item-icon">${item.icon}</div>
                    <div class="closet-item-name">${item.name}</div>
                    <div class="closet-item-desc">${item.desc}</div>
                    ${actionBtn}
                </div>
            `;
        });

        container.innerHTML = `
            <div class="mascot-modal-stage">
                <div class="mascot-modal-top-meta">
                    <span class="mascot-status-pill ${emotion}">
                        ${emotion === 'happy' ? 'Enerjik & Mutlu 🌟' : 'Biraz Uykulu 💤'}
                    </span>
                    <div class="dressing-xp-badge">
                        <span>🌟 Bakiyen: <strong>${userXP} XP</strong></span>
                    </div>
                </div>

                <div class="dressing-avatar-stage ${emotion === 'sleepy' ? 'sleepy-state' : ''}" 
                     id="mascotModalAvatarStage" 
                     onclick="MascotService.patMascot()" 
                     title="Tilkini sevmek için tıkla!">
                    ${previewSVG}
                    ${emotion === 'sleepy' ? '<span class="mascot-sleepy-zzz">Zzz</span>' : ''}
                </div>

                <div class="mascot-speech-bubble" id="modalMascotSpeech">
                    ${speech}
                </div>

                <button class="mascot-pet-modal-btn" onclick="MascotService.patMascot()">
                    <span>🐾 Sev & Pati Ver (+5 XP)</span>
                </button>
            </div>

            <div class="closet-divider-heading">
                <span>👗 Tilki Gardırobu</span>
            </div>

            <div class="closet-tabs-row">
                <button class="closet-tab-btn ${currentCategory === 'head' ? 'active' : ''}" onclick="MascotService.setCategory('head')">
                    🧢 Şapkalar
                </button>
                <button class="closet-tab-btn ${currentCategory === 'eyes' ? 'active' : ''}" onclick="MascotService.setCategory('eyes')">
                    🕶️ Gözlükler
                </button>
                <button class="closet-tab-btn ${currentCategory === 'neck' ? 'active' : ''}" onclick="MascotService.setCategory('neck')">
                    🧣 Aksesuarlar
                </button>
            </div>

            <div class="closet-items-grid">
                ${itemsHtml}
            </div>
        `;
    }
}

// Global Window Export
if (typeof window !== 'undefined') {
    window.MascotService = MascotService;
}

