// =========================================================================
// --- LEVEL CARD COMPONENT (KİLİT & BÖLÜM KARTI BİLEŞENİ) ---
// =========================================================================

class LevelCard {
    /**
     * Bir bölüm (stage) için yıldız ikonlarını (3 yıldız yuvası) HTML olarak üretir
     */
    static renderStars(earnedStars = 0, isLocked = false) {
        if (isLocked) {
            return `
                <div class="stage-stars locked-stars" aria-label="Kilitli">
                    <span class="stage-star empty">★</span>
                    <span class="stage-star empty">★</span>
                    <span class="stage-star empty">★</span>
                </div>
            `;
        }
        let html = '<div class="stage-stars" aria-label="' + earnedStars + ' / 3 Yıldız">';
        for (let i = 1; i <= 3; i++) {
            const filled = i <= earnedStars;
            html += `<span class="stage-star ${filled ? 'earned' : 'empty'}">★</span>`;
        }
        html += '</div>';
        return html;
    }

    /**
     * Tek bir Bölüm Kartı (Grid veya Pathway düğümü) DOM elemanı oluşturur
     * @param {Object} params
     * @param {string} params.catKey - 'a1', 'a2', 'b1', 'b2', 'c1'
     * @param {Object} params.secMeta - sectionMetadata içindeki bölüm bilgisi
     * @param {Object} params.stageData - LevelProgressService.getStageData() çıktısı
     * @param {boolean} params.isActive - Kullanıcının sıradaki açık bölümü mü?
     * @param {boolean} params.isJustUnlocked - Az önce kilidi açılan bölüm mü?
     * @param {string} params.layout - 'pathway' | 'grid'
     * @param {Function} params.onSelect - Tıklandığında çalışacak callback
     */
    static create({ catKey, secMeta, stageData, isActive, isJustUnlocked, layout = 'grid', onSelect }) {
        const isLocked = stageData.isLocked;
        const isCompleted = stageData.isCompleted;
        const stageNum = secMeta.stage || stageData.stage;
        const wordCount = (typeof wordDatabase !== 'undefined' && wordDatabase[catKey] && wordDatabase[catKey][secMeta.key])
            ? wordDatabase[catKey][secMeta.key].length
            : (secMeta.wordCount || 15);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = `stage-card-${secMeta.key}`;
        btn.setAttribute('data-stage-key', secMeta.key);
        btn.setAttribute('data-stage-num', String(stageNum));

        const stateClasses = [
            'section-card',
            'level-stage-card',
            layout === 'pathway' ? 'pathway-node-card' : 'grid-stage-card',
            isLocked ? 'is-locked' : 'is-unlocked',
            isCompleted ? 'is-completed' : '',
            isActive && !isLocked ? 'is-active-stage' : '',
            isJustUnlocked ? 'is-just-unlocked' : ''
        ].filter(Boolean).join(' ');

        btn.className = stateClasses;

        if (isLocked) {
            btn.disabled = true;
            btn.setAttribute('aria-disabled', 'true');
            btn.title = `Bu bölümü açmak için ${secMeta.level} - Bölüm ${stageNum - 1} testini en az %80 başarıyla tamamla.`;
        } else {
            btn.title = `${secMeta.name} (${wordCount} Kelime)`;
        }

        // Durum rozeti (Tamamlandı / Aktif / Kilitli)
        let statusBadgeHtml = '';
        if (isJustUnlocked) {
            statusBadgeHtml = `<span class="stage-status-pill unlocked-now">🔓 Kilit Açıldı!</span>`;
        } else if (isCompleted) {
            statusBadgeHtml = `<span class="stage-status-pill completed">✓ %${stageData.bestScore}</span>`;
        } else if (isActive && !isLocked) {
            statusBadgeHtml = `<span class="stage-status-pill active-now">🔥 Sıradaki</span>`;
        } else if (isLocked) {
            statusBadgeHtml = `<span class="stage-status-pill locked">🔒 Kilitli</span>`;
        } else {
            statusBadgeHtml = `<span class="stage-status-pill unlocked">Açık</span>`;
        }

        // Sol ikon alanı (Kilitli ise kilit ikonu, tamamlandıysa kupa/onay, aktifse bölüm ikonu)
        const iconContent = isLocked
            ? `<svg class="lock-svg-icon" xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>`
            : (isJustUnlocked
                ? `<span class="unlock-icon-anim">🔓</span>`
                : `<span>${secMeta.icon || '📘'}</span>`);

        btn.innerHTML = `
            <div class="stage-node-badge-wrap">
                <div class="section-icon stage-node-icon ${isLocked ? 'locked-icon' : ''}">
                    ${iconContent}
                    <span class="stage-num-tag">#${stageNum}</span>
                </div>
            </div>
            <div class="section-info stage-card-body">
                <div class="stage-card-top-row">
                    <div class="stage-meta-left">
                        <span class="section-badge">${secMeta.level} • BÖLÜM ${stageNum}</span>
                        <span class="stage-word-count-lbl">${wordCount} Kelime</span>
                    </div>
                    ${statusBadgeHtml}
                </div>
                <div class="stage-title-row">
                    <span class="section-title">${secMeta.name}</span>
                    ${this.renderStars(stageData.stars, isLocked)}
                </div>
                <span class="section-desc">${isLocked ? `🔒 Önceki bölümü %80+ başarıyla tamamla` : secMeta.desc}</span>
            </div>
            <div class="section-arrow stage-card-action">
                ${isLocked ? `
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                    </svg>
                ` : `
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                `}
            </div>
        `;

        if (!isLocked && typeof onSelect === 'function') {
            btn.addEventListener('click', () => {
                onSelect(catKey, secMeta.key, secMeta.name);
            });
        }

        return btn;
    }
}

if (typeof window !== 'undefined') {
    window.LevelCard = LevelCard;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { LevelCard };
}

