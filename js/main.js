// =========================================================================
// --- MAIN APPLICATION LOGIC, NAVIGATION & DOM INIT ---
// =========================================================================

// =========================================================================
// --- CENTRAL SCREEN CLEANUP & NAVIGATION LIFECYCLE ---
// =========================================================================

function cleanup() {
    cleanupActiveScreen();
}

function cleanupActiveScreen() {
    // 1. Ses sentezi (TTS) ve mikrofon dinleme (STT) servislerini anında durdur
    try {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        if (typeof speakingStopRecord === 'function') {
            speakingStopRecord();
        }
        if (typeof speakingState !== 'undefined' && speakingState && speakingState.recognition) {
            try { speakingState.recognition.stop(); } catch (e) {}
            try { speakingState.recognition.abort(); } catch (e) {}
            speakingState.recognition = null;
        }
    } catch (e) {
        console.warn("Speech cleanup error:", e);
    }

    // 2. Aktif Arcade & Pratik modlarının animasyon döngüleri ve sayaçlarını durdur
    try {
        // Typing Rush
        if (typeof typingRushState !== 'undefined' && typingRushState) {
            typingRushState.isPlaying = false;
            if (typingRushState.spawnTimer) {
                clearTimeout(typingRushState.spawnTimer);
                typingRushState.spawnTimer = null;
            }
            if (typingRushState.animFrameId) {
                cancelAnimationFrame(typingRushState.animFrameId);
                typingRushState.animFrameId = null;
            }
            document.body.classList.remove('in-arcade-mode', 'keyboard-open');
            const trView = document.getElementById("typingRushView");
            if (trView) trView.classList.remove("keyboard-open");

            // Sahnedeki kalan tüm düşen kelimeleri DOM'dan ve bellekten sil
            if (Array.isArray(typingRushState.fallingWords)) {
                typingRushState.fallingWords.forEach(w => {
                    if (w.element && w.element.parentNode) w.element.remove();
                });
                typingRushState.fallingWords = [];
            }
        }

        // Speed Match
        if (typeof speedMatchState !== 'undefined' && speedMatchState) {
            speedMatchState.isPlaying = false;
            if (speedMatchState.timerInterval) {
                clearInterval(speedMatchState.timerInterval);
                speedMatchState.timerInterval = null;
            }
        }

        // FoxMan
        if (typeof foxManState !== 'undefined' && foxManState) {
            foxManState.isPlaying = false;
        }

        // Scramble
        if (typeof scrambleState !== 'undefined' && scrambleState) {
            scrambleState.isChecked = false;
        }
    } catch (e) {
        console.warn("Controller cleanup error:", e);
    }

    // 3. Kilitli arayüz sınıflarını (.answered, disabled) ve açık modalları sıfırla
    try {
        document.querySelectorAll('.answered').forEach(el => el.classList.remove('answered'));
        document.querySelectorAll('.quiz-option-btn, .option-btn').forEach(btn => {
            btn.removeAttribute('disabled');
            btn.classList.remove(
                'is-correct', 'is-incorrect', 'btn-correct', 'btn-incorrect',
                'correct-anim', 'wrong-anim', 'correct-reveal-pulse',
                'answer-bounce-up', 'answer-shake-horizontal'
            );
        });
        document.querySelectorAll('.floating-xp-badge, .mini-xp-particle').forEach(el => el.remove());
        document.querySelectorAll('.arcade-modal-overlay').forEach(m => m.style.display = 'none');
    } catch (e) {
        console.warn("UI lock cleanup error:", e);
    }
}

// Global cleanup export
window.cleanup = cleanup;
window.cleanupActiveScreen = cleanupActiveScreen;

// --- VIEW CONTROLLER (WITH ANIMATIONS & HISTORY LIFECYCLE) ---
function switchView(fromId, toId, direction = 'forward', pushHistory = true) {
    const fromView = (fromId === 'active') ? document.querySelector('.view.active') : document.getElementById(fromId);
    const toView = document.getElementById(toId);
    if (!toView) return;

    // Her sayfa geçişinde önceki ekranın tüm arka plan süreçlerini temizle
    cleanupActiveScreen();

    // Quiz ve Düşen Kelimeler ekranlarında kilitli tam ekran görünüm
    document.body.classList.toggle('in-quiz-mode', toId === 'quizView');
    document.body.classList.toggle('in-arcade-mode', toId === 'typingRushView');
    document.body.classList.add('view-transitioning');

    // PWA Standalone & Mobil Kaydırma/Geri Butonları için History Entegrasyonu
    if (pushHistory && history.pushState) {
        if (toId === 'menuView') {
            history.replaceState({ screen: 'menuView' }, '', window.location.pathname);
        } else {
            history.pushState({ screen: toId }, '', `#${toId}`);
        }
    }

    if (!fromView || fromView === toView) {
        toView.classList.remove('hidden');
        toView.classList.add('active');
        document.body.classList.remove('view-transitioning');
        window.scrollTo(0, 0);
        return;
    }

    const isForward = (direction === 'forward');
    const exitClass = isForward ? 'page-slide-exit-forward' : 'page-slide-exit-backward';
    const enterClass = isForward ? 'page-slide-enter-forward' : 'page-slide-enter-backward';

    // 1. Çıkış yapan ekranı pürüzsüzce dışarı kaydır
    fromView.classList.remove('active');
    fromView.classList.add(exitClass);

    // 2. Giriş yapan ekranı HEMEN görünür kıl ve eş zamanlı içeri akıt (Sıfır bekleme/gecikme)
    toView.classList.remove('hidden');
    toView.classList.add(enterClass);
    toView.classList.add('active');

    // Sayfayı her geçişte en üste al
    window.scrollTo({ top: 0, behavior: 'instant' });

    setTimeout(() => {
        if (fromView && fromView !== toView) {
            fromView.classList.add('hidden');
            fromView.classList.remove(exitClass, 'slide-out-left', 'slide-out-right', 'page-slide-exit-forward', 'page-slide-exit-backward');
        }
        toView.classList.remove(enterClass, 'slide-in-right', 'slide-in-left', 'page-slide-enter-forward', 'page-slide-enter-backward');
        document.body.classList.remove('view-transitioning');

        // Re-trigger stagger animations for menuView items on every navigation back
        if (toId === 'menuView') {
            const animatedEls = toView.querySelectorAll('.menu-hero-compact, .tab-segmented-control, .level-chips-scroll, .category-btn, .dictionary-menu-btn, .practice-card, .arcade-card, .menu-ambient-scene');
            animatedEls.forEach(el => {
                el.style.animation = 'none';
                el.offsetHeight; // reflow
                el.style.animation = '';
            });
        }
    }, 300);
}

// --- BACK TO MAIN MENU ---
function backToMainMenu() {
    playSound('click');
    cleanupActiveScreen();

    // Animasyonu sıfırla: menuView'e dönülünce butonlar yeniden animate edilsin
    const menuView = document.getElementById('menuView');
    if (menuView) {
        const animatedEls = menuView.querySelectorAll('.menu-hero-compact, .tab-segmented-control, .level-chips-scroll, .category-btn, .dictionary-menu-btn, .practice-card, .arcade-card');
        animatedEls.forEach(el => {
            el.style.animation = 'none';
            el.offsetHeight; // reflow
            el.style.animation = '';
        });
    }

    switchView("active", "menuView", "backward");
}

// PWA Standalone & Mobil Tarayıcı "Geri" Hareketlerini Dinle (Swipe Back / Hardware Back)
window.addEventListener('popstate', (e) => {
    // Açık modal varsa önce modalı kapat
    const openModals = [
        document.getElementById('questsModal'),
        document.getElementById('mistakeModal'),
        document.getElementById('streakModalBackdrop'),
        document.getElementById('masteryModal'),
        document.getElementById('mascotModal'),
        document.getElementById('achievementsModal'),
        document.getElementById('backupModal')
    ];
    let modalClosed = false;
    openModals.forEach(m => {
        if (m && (m.style.display === 'flex' || m.classList.contains('active') || m.classList.contains('is-open'))) {
            m.style.display = 'none';
            m.classList.remove('active');
            m.classList.remove('is-open');
            document.body.style.overflow = '';
            modalClosed = true;
        }
    });

    if (modalClosed) {
        return;
    }

    const targetScreen = (e.state && e.state.screen) ? e.state.screen : 'menuView';
    switchView('active', targetScreen, 'backward', false);
});



// --- TOOLS MENU CONTROLLER (3D BUTTON 74 & DROPDOWN) ---
function toggleToolsMenu(e) {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }
    if (typeof playSound === 'function') playSound('click');
    const panel = document.getElementById('toolsDropdownPanel');
    const btn = document.getElementById('toolsMenuBtn');
    if (!panel || !btn) return;

    if (panel.classList.contains('show')) {
        closeToolsMenu();
    } else {
        openToolsMenu();
    }
}

function openToolsMenu() {
    const panel = document.getElementById('toolsDropdownPanel');
    const btn = document.getElementById('toolsMenuBtn');
    if (panel && btn) {
        panel.classList.add('show');
        btn.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
        if (typeof NotificationService !== 'undefined' && NotificationService.updateUI) {
            NotificationService.updateUI();
        }
        if (typeof updateSoundIcons === 'function') {
            updateSoundIcons();
        }
        updateToolsBadgeDot();
    }
}

function closeToolsMenu() {
    const panel = document.getElementById('toolsDropdownPanel');
    const btn = document.getElementById('toolsMenuBtn');
    if (panel && btn) {
        panel.classList.remove('show');
        btn.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
    }
}

function openStreakFromTools(e) {
    if (e) e.stopPropagation();
    closeToolsMenu();
    if (typeof openStreakModal === 'function') openStreakModal();
}

function openQuestsFromTools(e) {
    if (e) e.stopPropagation();
    closeToolsMenu();
    if (typeof QuestService !== 'undefined' && QuestService.openModal) {
        QuestService.openModal();
    }
}

function openMistakesFromTools(e) {
    if (e) e.stopPropagation();
    closeToolsMenu();
    if (typeof openMistakeModal === 'function') openMistakeModal();
}

function openAchievementsFromTools(e) {
    if (e) e.stopPropagation();
    closeToolsMenu();
    if (typeof AchievementService !== 'undefined' && AchievementService.openModal) {
        AchievementService.openModal();
    }
}

function openMascotFromTools(e) {
    if (e) e.stopPropagation();
    closeToolsMenu();
    if (typeof MascotService !== 'undefined' && MascotService.openModal) {
        MascotService.openModal();
    }
}

function openMasteryFromTools(e) {
    if (e) e.stopPropagation();
    closeToolsMenu();
    if (typeof LevelProgressService !== 'undefined' && LevelProgressService.openMasteryModal) {
        LevelProgressService.openMasteryModal();
    }
}

function openBackupFromTools(e) {
    if (e) e.stopPropagation();
    closeToolsMenu();
    if (typeof BackupService !== 'undefined' && BackupService.openModal) {
        BackupService.openModal();
    }
}

function toggleNotificationFromTools(e) {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }
    if (typeof NotificationService !== 'undefined' && NotificationService.toggle) {
        NotificationService.toggle();
    }
}

function toggleSoundFromTools(e) {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }
    soundEnabled = !soundEnabled;
    localStorage.setItem("soundEnabled", soundEnabled);
    if (typeof updateSoundIcons === 'function') updateSoundIcons();
    if (soundEnabled && typeof playSound === 'function') playSound("click");
}

function updateToolsBadgeDot() {
    const dot = document.getElementById('toolsBadgeDot');
    if (!dot) return;
    const mistakeBadge = document.getElementById('mistakeBadgeCount');
    const hasMistakes = mistakeBadge && mistakeBadge.style.display !== 'none' && parseInt(mistakeBadge.textContent || '0') > 0;
    
    let hasQuests = false;
    const questBadge = document.getElementById('questBadgeCount');
    if (questBadge && questBadge.textContent && questBadge.textContent !== '3/3' && questBadge.textContent !== '0/0') {
        hasQuests = true;
    }

    if (hasMistakes || hasQuests) {
        dot.classList.add('has-badge');
    } else {
        dot.classList.remove('has-badge');
    }
}

// --- THEME & ACTIONS CONTROLLER ---
function updateThemeMetaColor(theme) {
    const meta = document.getElementById("themeMetaColor");
    if (meta) {
        meta.setAttribute("content", theme === "dark" ? "#070a1e" : "#6e76cc");
    }
}

function updateThemeIcons(theme) {
    const toggle = document.getElementById("toggle");
    if (toggle && toggle.checked !== (theme === "dark")) {
        toggle.checked = (theme === "dark");
    }
}

// --- DICTIONARY (VOCABULARY LIBRARY) LOGIC ---
        function openDictionary() {
            try {
                playSound('click');

                // Clear inputs
                document.getElementById("dictSearchInput").value = "";
                document.getElementById("dictLevelFilter").value = "all";

                // Render words
                renderDictionaryWords();

                // Switch View
                switchView("active", "dictionaryView");
            } catch (e) {
                console.error('openDictionary error:', e);
            }
        }

        function renderDictionaryWords() {
            const container = document.getElementById("dictWordListContainer");
            if (!container) return;
            container.innerHTML = "";

            const query = (document.getElementById("dictSearchInput")?.value || "").toLowerCase().trim();
            const selectedLevel = document.getElementById("dictLevelFilter")?.value || "all";

            const levelBadges = {
                "a1": { name: "A1", class: "cat-a1" },
                "a2": { name: "A2", class: "cat-a2" },
                "b1": { name: "B1", class: "cat-b1" },
                "b2": { name: "B2", class: "cat-b2" },
                "c1": { name: "C1", class: "cat-c1" }
            };

            const frag = document.createDocumentFragment();
            let count = 0;
            const MAX_RENDER = query ? 300 : 180; // Fast virtualized cap for 60fps scrolling

            for (const catKey in wordDatabase) {
                if (selectedLevel !== "all" && catKey !== selectedLevel) continue;
                const sections = wordDatabase[catKey];
                const catBadge = levelBadges[catKey] || { name: catKey.toUpperCase(), class: "" };

                for (const secKey in sections) {
                    const words = sections[secKey];
                    const secMeta = (sectionMetadata[catKey] || []).find(s => s.key === secKey);
                    const secName = secMeta ? secMeta.name : secKey;

                    for (let i = 0; i < words.length; i++) {
                        const q = words[i];
                        if (!q || !q.question) continue;
                        const englishWord = q.word || q.question;
                        const correctTranslation = q.meaning || q.correct_answer;

                        if (query) {
                            const matches = englishWord.toLowerCase().includes(query) || correctTranslation.toLowerCase().includes(query);
                            if (!matches) continue;
                        }

                        count++;
                        if (count > MAX_RENDER) continue;

                        const card = document.createElement("div");
                        card.className = `dict-word-card ${q.isCompleted ? 'dict-word-completed' : ''}`;
                        card.innerHTML = `
                            <div class="dict-word-left">
                                <div class="dict-word-eng-row">
                                    <span class="dict-word-eng">${englishWord}</span>
                                    ${q.isCompleted ? '<span class="dict-learned-pill" title="Öğrenildi">✓</span>' : ''}
                                    <button class="speak-btn" onclick="pronounceWord('${englishWord.replace(/'/g, "\\'")}')" title="Dinle">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" 
                                            stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                                            <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                                        </svg>
                                    </button>
                                </div>
                                <span class="dict-word-tr">${correctTranslation}</span>
                            </div>
                            <div class="dict-word-right">
                                <span class="dict-word-badge ${catBadge.class}">${catBadge.name}</span>
                                <span class="dict-word-section">${secName}</span>
                                <button class="copy-word-btn" onclick="copyDictWord(this, '${englishWord.replace(/'/g, "\\'").replace(/"/g, '&quot;')}', '${correctTranslation.replace(/'/g, "\\'").replace(/"/g, '&quot;')}')" title="Kopyala">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                                </button>
                            </div>
                        `;
                        frag.appendChild(card);
                    }
                }
            }

            container.appendChild(frag);
            const subEl = document.querySelector("#dictionaryView .sections-subtitle");
            if (subEl) {
                subEl.innerText = query || selectedLevel !== "all"
                    ? `${count} eşleşen kelime bulundu`
                    : `Toplam 3004 CEFR kelimesi (Hızlı arama ile filtreleyebilirsin)`;
            }
        }

        function filterDictionary() {
            renderDictionaryWords();
        }

        function pronounceWord(word) {
            if ('speechSynthesis' in window) {
                // Cancel any ongoing speech synthesis to prevent queuing overlap
                window.speechSynthesis.cancel();

                const utterance = new SpeechSynthesisUtterance(word);
                utterance.lang = 'en-US';
                utterance.rate = 0.85; // Slightly slower for language learners
                window.speechSynthesis.speak(utterance);
            } else {
                console.warn("Speech Synthesis is not supported in this browser.");
            }
        }


// --- COPY DICT WORD HELPER ---
function copyDictWord(button, word, meaning) {
    const textToCopy = word + " - " + meaning;
    navigator.clipboard.writeText(textToCopy).then(() => {
        const originalHtml = button.innerHTML;
        button.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
        button.classList.add("copied");
        setTimeout(() => {
            button.innerHTML = originalHtml;
            button.classList.remove("copied");
        }, 1500);
    }).catch(err => {
        console.error("Kopyalama hatası:", err);
    });
}

// --- BACKGROUND PARTICLES & ICON FX ---
        function createBackgroundParticles() {
            // Ghost text killer: Background text particles removed for clean EdTech UI
        }

        function setupAppleTouchIcon() {
            try {
                const svgString = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='M15 15 L45 40 L20 55 Z' fill='%23e05300'/><path d='M85 15 L55 40 L80 55 Z' fill='%23e05300'/><path d='M50 85 L15 50 L85 50 Z' fill='%23ff7a00'/><path d='M50 85 L15 50 L50 50 Z' fill='rgba(255,255,255,0.85)'/><path d='M50 85 L85 50 L50 50 Z' fill='rgba(255,255,255,0.7)'/><polygon points='46,80 54,80 50,85' fill='%231e293b'/></svg>`;
                const img = new Image();
                img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = 180;
                    canvas.height = 180;
                    const ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, 180, 180);
                    ctx.drawImage(img, 15, 15, 150, 150);

                    const dataUrl = canvas.toDataURL('image/png');
                    const link = document.getElementById('appleTouchIcon');
                    if (link) {
                        link.href = dataUrl;
                    }
                };
            } catch (err) {
                console.error("Failed to generate apple touch icon:", err);
            }
        }

        function initFeaturedGlowToggle() {
            const grid = document.querySelector('.category-grid');
            const featuredBtn = document.querySelector('.cat-b1');

            if (grid && featuredBtn) {
                grid.addEventListener('mouseenter', () => {
                    featuredBtn.classList.remove('featured-glow');
                });

                grid.addEventListener('mouseleave', () => {
                    featuredBtn.classList.add('featured-glow');
                });
            }
        }

// --- SEGMENTED TABS CONTROLLER (MOBILE-FIRST) ---
function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-segment-btn');
    const tabPanels = document.querySelectorAll('.tab-content-panel');

    tabButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            playSound('click');
            const targetId = btn.getAttribute('data-tab');

            tabButtons.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            tabPanels.forEach(p => {
                p.classList.remove('active');
            });

            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');

            const targetPanel = document.getElementById(targetId);
            if (targetPanel) {
                targetPanel.classList.add('active');
                // Retrigger micro animations for cards
                const cards = targetPanel.querySelectorAll('.category-btn, .dictionary-menu-btn, .practice-card, .arcade-card');
                cards.forEach(c => {
                    c.style.animation = 'none';
                    c.offsetHeight; // reflow
                    c.style.animation = '';
                });
            }
        });
    });
}

// --- HORIZONTAL LEVEL CHIPS FILTER ---
function initLevelChips() {
    const chips = document.querySelectorAll('.level-chip');
    const categoryBtns = document.querySelectorAll('.category-grid .category-btn');

    chips.forEach(chip => {
        chip.addEventListener('click', (e) => {
            e.preventDefault();
            playSound('click');
            const selectedLevel = chip.getAttribute('data-level');

            chips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');

            categoryBtns.forEach(btn => {
                const cat = btn.getAttribute('data-cat');
                if (selectedLevel === 'all' || cat === selectedLevel) {
                    btn.style.display = 'flex';
                    btn.style.animation = 'none';
                    btn.offsetHeight;
                    btn.style.animation = '';
                } else {
                    btn.style.display = 'none';
                }
            });
        });
    });
}

// --- STREAK & STATS INITIALIZATION ---
function initStreak() {
    if (typeof StreakService !== 'undefined') {
        // Kullanıcının bugünkü girişini kaydet ve seriyi güncelle
        StreakService.recordActivity('login', 'Giriş Yapıldı');
        StreakService.updateTopBarBadge();
    } else {
        const streak = localStorage.getItem('lingofox_streak') || '3';
        const streakEl = document.getElementById('streakCount');
        const modalStreakEl = document.getElementById('modalStreakCount');
        if (streakEl) streakEl.textContent = streak;
        if (modalStreakEl) modalStreakEl.textContent = streak;
    }
}

function openStreakModal() {
    if (typeof StreakModalController !== 'undefined') {
        StreakModalController.init();
    }
    if (typeof NotificationService !== 'undefined') {
        NotificationService.updateUI();
    }
    playSound('click');
    const modal = document.getElementById('streakModalBackdrop');
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeStreakModal(event) {
    if (event && event.target && !event.target.classList.contains('streak-modal-backdrop') && !event.target.classList.contains('streak-modal-close-btn') && !event.target.closest('.streak-modal-close-btn') && !event.target.classList.contains('streak-close-x')) {
        return;
    }
    playSound('click');
    const modal = document.getElementById('streakModalBackdrop');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

window.openStreakModal = openStreakModal;
window.closeStreakModal = closeStreakModal;

// =========================================================================

// --- DOM INITIALIZATION & EVENT LISTENERS ---
window.addEventListener("DOMContentLoaded", () => {
    createBackgroundParticles();
    setupAppleTouchIcon();
    initFeaturedGlowToggle();
    initTabs();
    initLevelChips();
    initStreak();

    // 🔓 Gamified CEFR Seviye & Kilit İlerlemesini Yükle
    if (typeof LevelProgressService !== 'undefined') {
        LevelProgressService.hydrateVocabularyState();
        LevelProgressService.updateMainMenuUI();
    }

    // 🔔 20:00 Günlük Pratik Hatırlatıcı & PWA Bildirim Servisi
    if (typeof NotificationService !== 'undefined') {
        NotificationService.init();
    }

    // 🎯 Günlük Görevler Widget'ını Çiz
    if (typeof QuestService !== 'undefined') {
        QuestService.renderWidget();
    }

    // 📓 Hata Defteri Rozetini Güncelle
    if (typeof MistakeService !== 'undefined') {
        MistakeService.updateBadge();
    }

    // 🦊 LingoFox Maskot Kartını Çiz
    if (typeof MascotService !== 'undefined') {
        MascotService.renderWidget();
    }

    // 🏆 Başarılar Servisini Başlat & Rozetleri Güncelle
    if (typeof AchievementService !== 'undefined') {
        AchievementService.checkAchievements('init');
        AchievementService.updateBadge();
    }

    // Streak badge button listener
    const streakBadgeBtn = document.getElementById("streakBadgeBtn");
    if (streakBadgeBtn) {
        streakBadgeBtn.addEventListener("click", (e) => {
            e.preventDefault();
            openStreakModal();
        });
    }

    // Sound toggle button listener
    const soundToggleBtn = document.getElementById("soundToggleBtn");
    const soundOnIcon = document.getElementById("soundOnIcon");
    const soundOffIcon = document.getElementById("soundOffIcon");

    function updateSoundIcons() {
        if (soundOnIcon && soundOffIcon) {
            if (soundEnabled) {
                soundOnIcon.classList.remove("hidden");
                soundOffIcon.classList.add("hidden");
            } else {
                soundOnIcon.classList.add("hidden");
                soundOffIcon.classList.remove("hidden");
            }
        }
        const soundStatus = document.getElementById('soundSwitchStatus');
        if (soundStatus) {
            soundStatus.textContent = soundEnabled ? 'Açık' : 'Kapalı';
            soundStatus.className = 'tool-switch-pill ' + (soundEnabled ? 'is-on' : 'is-off');
        }
    }
    updateSoundIcons();

    if (soundToggleBtn) {
        soundToggleBtn.addEventListener("click", () => {
            soundEnabled = !soundEnabled;
            localStorage.setItem("soundEnabled", soundEnabled);
            updateSoundIcons();
            if (soundEnabled) playSound("click");
        });
    }

    // Theme toggle switch listener (Uiverse Day/Night Switch)
    const themeToggle = document.getElementById("toggle");
    const currentTheme = document.documentElement.getAttribute("data-theme") || "light";
    updateThemeIcons(currentTheme);

    if (themeToggle) {
        let isToggling = false;
        themeToggle.addEventListener("change", () => {
            if (isToggling) return;
            isToggling = true;
            playSound("click");
            const newTheme = themeToggle.checked ? "dark" : "light";

            requestAnimationFrame(() => {
                document.documentElement.setAttribute("data-theme", newTheme);
                localStorage.setItem("theme", newTheme);
                updateThemeIcons(newTheme);
                updateThemeMetaColor(newTheme);
                setTimeout(() => {
                    isToggling = false;
                }, 100);
            });
        });
    }

    // Vocabulary Library menu button listener
    const dictMenuBtn = document.getElementById("dictMenuBtn");
    if (dictMenuBtn) {
        dictMenuBtn.addEventListener("click", function (e) {
            e.preventDefault();
            e.stopPropagation();
            openDictionary();
        });
    }

    // Outside click & ESC listeners for Tools dropdown
    document.addEventListener("click", (e) => {
        const wrapper = document.getElementById("toolsMenuWrapper");
        if (wrapper && !wrapper.contains(e.target)) {
            closeToolsMenu();
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            closeToolsMenu();
        }
    });

    updateToolsBadgeDot();


    // Document-level ripple delegation
    document.addEventListener("click", function (e) {
        const selectors = [
            ".btn",
            ".category-btn",
            ".section-card",
            ".dict-word-card",
            ".dictionary-menu-btn",
            ".practice-card",
            ".arcade-card",
            ".sound-play-btn",
            ".mic-action-btn",
            ".back-btn",
            ".tab-segment-btn",
            ".level-chip",
            ".streak-badge-btn"
        ];
        const target = e.target.closest(selectors.join(","));
        if (target) {
            if (!target.classList.contains("ripple-container")) {
                target.classList.add("ripple-container");
            }

            const existingRipples = target.getElementsByClassName("ripple");
            while (existingRipples.length > 0) {
                existingRipples[0].remove();
            }

            const circle = document.createElement("span");
            const diameter = Math.max(target.clientWidth, target.clientHeight);
            const radius = diameter / 2;

            circle.style.width = circle.style.height = diameter + "px";

            const rect = target.getBoundingClientRect();
            circle.style.left = (e.clientX - rect.left - radius) + "px";
            circle.style.top = (e.clientY - rect.top - radius) + "px";
            circle.className = "ripple";

            target.appendChild(circle);
        }
    });
});



// --- URL Parameter View Router (Deep-Linking & Direct Testing) ---
window.addEventListener("load", () => {
    try {
        const urlParams = new URLSearchParams(window.location.search);
        const reqView = urlParams.get('view');
        if (reqView === 'dictation' && typeof openDictationMode === 'function') {
            setTimeout(() => openDictationMode(), 150);
        } else if (reqView === 'speaking' && typeof openSpeakingMode === 'function') {
            setTimeout(() => openSpeakingMode(), 150);
        } else if (reqView === 'typingRush' && typeof openTypingRushMode === 'function') {
            setTimeout(() => openTypingRushMode(), 150);
        }
    } catch (e) {
        console.warn('URL view router error:', e);
    }
});
