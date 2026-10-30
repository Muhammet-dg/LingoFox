// =========================================================================
// --- LEVEL MAP COMPONENT (SEVİYE YOL HARİTASI & KART IZGARASI) ---
// =========================================================================

class LevelMap {
    static currentLayout = localStorage.getItem('lingofox_map_layout') || 'pathway';
    static currentFilter = 'all'; // 'all' | 'unlocked' | 'completed' | 'locked'

    /**
     * Canvas-Confetti patlamasını tetikler (CDN + Offline Fallback destekli)
     */
    static fireConfetti(options = {}) {
        if (typeof window !== 'undefined' && typeof window.confetti === 'function') {
            try {
                window.confetti({
                    particleCount: options.particleCount || 85,
                    spread: options.spread || 72,
                    origin: options.origin || { y: 0.6 },
                    colors: options.colors || ['#4f46e5', '#10b981', '#f59e0b', '#ec4899', '#3b82f6']
                });
                return;
            } catch (e) {
                console.warn('canvas-confetti error, using fallback:', e);
            }
        }

        // Offline HTML5 Canvas Confetti Fallback
        this.fireFallbackConfetti(options);
    }

    static fireFallbackConfetti(options = {}) {
        const canvas = document.createElement('canvas');
        canvas.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;pointer-events:none;z-index:99999;';
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        document.body.appendChild(canvas);

        const ctx = canvas.getContext('2d');
        const colors = options.colors || ['#4f46e5', '#10b981', '#f59e0b', '#ec4899', '#3b82f6', '#fbbf24'];
        const count = options.particleCount || 75;
        const originX = ((options.origin && options.origin.x) || 0.5) * canvas.width;
        const originY = ((options.origin && options.origin.y) || 0.55) * canvas.height;

        const particles = Array.from({ length: count }, () => {
            const angle = Math.random() * Math.PI * 2;
            const speed = 4 + Math.random() * 9;
            return {
                x: originX,
                y: originY,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 4,
                size: 5 + Math.random() * 6,
                color: colors[Math.floor(Math.random() * colors.length)],
                rotation: Math.random() * 360,
                vr: (Math.random() - 0.5) * 12,
                alpha: 1
            };
        });

        let frame = 0;
        function animate() {
            frame++;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            let alive = false;
            particles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.28; // gravity
                p.vx *= 0.985;
                p.rotation += p.vr;
                if (frame > 40) p.alpha -= 0.022;
                if (p.alpha > 0) {
                    alive = true;
                    ctx.save();
                    ctx.globalAlpha = Math.max(0, p.alpha);
                    ctx.translate(p.x, p.y);
                    ctx.rotate((p.rotation * Math.PI) / 180);
                    ctx.fillStyle = p.color;
                    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
                    ctx.restore();
                }
            });
            if (alive && frame < 110) {
                requestAnimationFrame(animate);
            } else {
                canvas.remove();
            }
        }
        requestAnimationFrame(animate);
    }

    /**
     * Seviye Haritasını ve Kartlarını sectionsView içerisine çizer
     */
    static render(catKey, catLabel, onStartStage) {
        const container = document.getElementById('sectionsContainer');
        if (!container) return;

        const cat = String(catKey).toLowerCase();
        const sections = (typeof sectionMetadata !== 'undefined' && sectionMetadata[cat]) ? sectionMetadata[cat] : [];
        const stats = LevelProgressService.getCategoryStats(cat);
        const activeStageInfo = LevelProgressService.getCurrentActiveStage(cat);
        const pendingUnlockKey = LevelProgressService.pendingUnlockStageKey;

        // Üst Başlık ve Alt Başlığı Güncelle
        const titleEl = document.getElementById('sectionsTitle');
        const subEl = document.getElementById('sectionsSubtitle');
        if (titleEl) titleEl.innerText = `${catLabel} İlerleme Haritası`;
        if (subEl) subEl.innerText = `${stats.completedStages}/${stats.totalStages} Bölüm Tamamlandı • ${stats.totalWords} CEFR Kelimesi`;

        container.innerHTML = '';

        // 1. Üst Seviye Özet ve Hızlı Başlatma Kartı (Gamified Dashboard Banner)
        const banner = document.createElement('div');
        banner.className = 'level-map-dashboard-card';
        banner.innerHTML = `
            <div class="lmd-top-row">
                <div class="lmd-stat-pills">
                    <span class="lmd-pill stars-pill">⭐ ${stats.totalStars} / ${stats.maxStars} Yıldız</span>
                    <span class="lmd-pill stages-pill">🏆 ${stats.completedStages} / ${stats.totalStages} Bölüm</span>
                    <span class="lmd-pill words-pill">📚 ${stats.learnedWords} / ${stats.totalWords} Kelime</span>
                </div>
                <div class="lmd-layout-toggle" role="group" aria-label="Görünüm Seçimi">
                    <button type="button" class="lmd-toggle-btn ${this.currentLayout === 'pathway' ? 'active' : ''}" data-layout="pathway" title="Yol Haritası Görünümü">
                        🗺️ Yol
                    </button>
                    <button type="button" class="lmd-toggle-btn ${this.currentLayout === 'grid' ? 'active' : ''}" data-layout="grid" title="Kart Izgarası Görünümü">
                        🎴 Izgara
                    </button>
                </div>
            </div>

            <div class="lmd-progress-wrap">
                <div class="lmd-progress-labels">
                    <span>Seviye İlerlemesi (%80+ başarı yeni bölümü açar)</span>
                    <strong>%${stats.progressPercent}</strong>
                </div>
                <div class="lmd-progress-track">
                    <div class="lmd-progress-fill" style="width: ${Math.max(3, stats.progressPercent)}%"></div>
                </div>
            </div>

            <div class="lmd-Controls-row">
                <div class="lmd-filter-chips">
                    <button type="button" class="lmd-filter-chip ${this.currentFilter === 'all' ? 'active' : ''}" data-filter="all">Tümü (${sections.length})</button>
                    <button type="button" class="lmd-filter-chip ${this.currentFilter === 'unlocked' ? 'active' : ''}" data-filter="unlocked">🔥 Açık Bölümler</button>
                    <button type="button" class="lmd-filter-chip ${this.currentFilter === 'completed' ? 'active' : ''}" data-filter="completed">✓ Tamamlanan (${stats.completedStages})</button>
                </div>
                ${activeStageInfo && activeStageInfo.meta ? `
                    <button type="button" class="btn btn-primary lmd-quick-play-btn" id="quickStartActiveStageBtn">
                        🚀 Bölüm ${activeStageInfo.stage}'e Başla
                    </button>
                ` : ''}
            </div>
        `;
        container.appendChild(banner);

        // Görünüm (Pathway / Grid) değiştirici eventler
        banner.querySelectorAll('.lmd-toggle-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                if (typeof playSound === 'function') playSound('click');
                this.currentLayout = btn.getAttribute('data-layout') || 'pathway';
                localStorage.setItem('lingofox_map_layout', this.currentLayout);
                this.render(catKey, catLabel, onStartStage);
            });
        });

        // Filtre çipleri eventler
        banner.querySelectorAll('.lmd-filter-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                if (typeof playSound === 'function') playSound('click');
                this.currentFilter = chip.getAttribute('data-filter') || 'all';
                this.render(catKey, catLabel, onStartStage);
            });
        });

        // Hızlı Başlat butonu
        const quickBtn = banner.querySelector('#quickStartActiveStageBtn');
        if (quickBtn && activeStageInfo && activeStageInfo.meta && typeof onStartStage === 'function') {
            quickBtn.addEventListener('click', () => {
                onStartStage(cat, activeStageInfo.meta.key, activeStageInfo.meta.name);
            });
        }

        // 2. Bölüm Listesi / Yol Haritası Kapsayıcısı
        const stagesWrapper = document.createElement('div');
        stagesWrapper.className = this.currentLayout === 'pathway'
            ? 'stages-pathway-container'
            : 'stages-grid-container';

        let unlockedTargetCard = null;

        sections.forEach((secMeta, idx) => {
            const stageData = LevelProgressService.getStageData(cat, secMeta.key);
            const isActive = activeStageInfo && activeStageInfo.key === secMeta.key;
            const isJustUnlocked = pendingUnlockKey === secMeta.key;

            // Filtreleme
            if (this.currentFilter === 'unlocked' && stageData.isLocked) return;
            if (this.currentFilter === 'completed' && !stageData.isCompleted) return;

            const cardEl = LevelCard.create({
                catKey: cat,
                secMeta,
                stageData,
                isActive,
                isJustUnlocked,
                layout: this.currentLayout,
                onSelect: onStartStage
            });

            // Stagger animasyon gecikmesi (ilk 20 kart için yumuşak giriş)
            cardEl.style.animationDelay = `${Math.min(idx * 0.03, 0.45)}s`;

            if (this.currentLayout === 'pathway') {
                const rowWrap = document.createElement('div');
                const waveClass = idx % 2 === 0 ? 'pathway-row-left' : 'pathway-row-right';
                rowWrap.className = `pathway-stage-row ${waveClass} ${stageData.isCompleted ? 'row-completed' : ''} ${stageData.isLocked ? 'row-locked' : 'row-unlocked'}`;
                rowWrap.appendChild(cardEl);
                stagesWrapper.appendChild(rowWrap);
            } else {
                stagesWrapper.appendChild(cardEl);
            }

            if (isJustUnlocked) {
                unlockedTargetCard = cardEl;
            }
        });

        container.appendChild(stagesWrapper);

        // 3. Yeni açılan bölüm varsa: Oraya kaydır, kilit açılma sesini ve parlamayı tetikle!
        if (unlockedTargetCard) {
            LevelProgressService.pendingUnlockStageKey = null;
            setTimeout(() => {
                unlockedTargetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
                if (typeof playSound === 'function') playSound('unlock');
                const rect = unlockedTargetCard.getBoundingClientRect();
                const originX = (rect.left + rect.width / 2) / window.innerWidth;
                const originY = (rect.top + rect.height / 2) / window.innerHeight;
                this.fireConfetti({
                    particleCount: 55,
                    spread: 60,
                    origin: { x: Math.min(0.9, Math.max(0.1, originX)), y: Math.min(0.85, Math.max(0.2, originY)) }
                });
            }, 380);
        }
    }
}

if (typeof window !== 'undefined') {
    window.LevelMap = LevelMap;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { LevelMap };
}

