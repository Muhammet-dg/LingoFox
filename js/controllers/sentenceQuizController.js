// =========================================================================
// --- SENTENCE QUIZ CONTROLLER (A1 -> C1 SEVİYELİ CÜMLE TESTLERİ) ---
// =========================================================================

const SENTENCE_PROGRESS_KEY = 'lingofox_sentence_progress_v1';
const SENTENCE_DIR_KEY = 'lingofox_sentence_dir';
const SENTENCE_LEVEL_ORDER = ['a1', 'a2', 'b1', 'b2', 'c1'];

const SentenceQuizController = {
    selectedLevel: 'a1',
    direction: (typeof localStorage !== 'undefined' && localStorage.getItem(SENTENCE_DIR_KEY)) || 'en2tr',
    currentStage: null,
    currentLevelKey: 'a1',
    questions: [],
    currentIndex: 0,
    correctCount: 0,
    isAnswered: false,
    autoAdvanceTimer: null,

    loadProgress() {
        try {
            const raw = localStorage.getItem(SENTENCE_PROGRESS_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch (e) {
            return {};
        }
    },

    saveProgress(progress) {
        try {
            localStorage.setItem(SENTENCE_PROGRESS_KEY, JSON.stringify(progress));
        } catch (e) {}
    },

    getStageRecord(stageId) {
        const prog = this.loadProgress();
        return prog[stageId] || { bestScore: 0, stars: 0, completed: false };
    },

    isStageLocked(levelKey, stageNum) {
        if (stageNum <= 1) return false;
        const levelData = (typeof SENTENCE_CURRICULUM !== 'undefined') ? SENTENCE_CURRICULUM[levelKey] : null;
        if (!levelData) return false;
        const prevStage = levelData.stages.find(s => s.stage === stageNum - 1);
        if (!prevStage) return false;
        const prevRec = this.getStageRecord(prevStage.id);
        return !(prevRec.completed && prevRec.bestScore >= 70);
    },

    getGlobalStats() {
        if (typeof SENTENCE_CURRICULUM === 'undefined') {
            return { completedStages: 0, totalStages: 20, totalSentences: 200, percent: 0 };
        }
        const prog = this.loadProgress();
        let completedStages = 0;
        let totalStages = 0;
        let totalSentences = 0;
        SENTENCE_LEVEL_ORDER.forEach(lk => {
            const lvl = SENTENCE_CURRICULUM[lk];
            if (!lvl) return;
            lvl.stages.forEach(st => {
                totalStages++;
                totalSentences += st.items.length;
                if (prog[st.id] && prog[st.id].completed) completedStages++;
            });
        });
        const percent = totalStages > 0 ? Math.round((completedStages / totalStages) * 100) : 0;
        return { completedStages, totalStages, totalSentences, percent };
    },

    getLevelStats(levelKey) {
        const lvl = (typeof SENTENCE_CURRICULUM !== 'undefined') ? SENTENCE_CURRICULUM[levelKey] : null;
        if (!lvl) return { completed: 0, total: 0, percent: 0 };
        const prog = this.loadProgress();
        const total = lvl.stages.length;
        const completed = lvl.stages.filter(st => prog[st.id] && prog[st.id].completed).length;
        return { completed, total, percent: total > 0 ? Math.round((completed / total) * 100) : 0 };
    },

    updateMenuCardProgress() {
        const stats = this.getGlobalStats();
        const textEl = document.getElementById('sentenceMenuProgressText');
        const fillEl = document.getElementById('sentenceMenuProgressFill');
        if (textEl) {
            textEl.textContent = `${stats.completedStages}/${stats.totalStages} Bölüm • ${stats.totalSentences} Cümle`;
        }
        if (fillEl) {
            fillEl.style.width = `${Math.max(stats.percent > 0 ? 5 : 0, stats.percent)}%`;
        }
    },

    open(levelKey) {
        if (typeof playSound === 'function') playSound('click');
        if (levelKey && SENTENCE_LEVEL_ORDER.includes(levelKey)) {
            this.selectedLevel = levelKey;
        }
        this.renderLevelsView();
        if (typeof switchView === 'function') {
            switchView('active', 'sentenceLevelsView', 'forward');
        }
    },

    selectLevel(levelKey) {
        if (!SENTENCE_LEVEL_ORDER.includes(levelKey)) return;
        if (typeof playSound === 'function') playSound('click');
        this.selectedLevel = levelKey;
        this.renderLevelsView();
    },

    setDirection(dir) {
        if (typeof playSound === 'function') playSound('click');
        this.direction = dir === 'tr2en' ? 'tr2en' : 'en2tr';
        try { localStorage.setItem(SENTENCE_DIR_KEY, this.direction); } catch (e) {}
        this.renderLevelsView();
    },

    renderLevelsView() {
        if (typeof SENTENCE_CURRICULUM === 'undefined') return;
        const lvlKey = this.selectedLevel;
        const lvlData = SENTENCE_CURRICULUM[lvlKey];
        if (!lvlData) return;

        const globalStats = this.getGlobalStats();
        const lvlStats = this.getLevelStats(lvlKey);

        const subEl = document.getElementById('sentenceLevelsSubtitle');
        if (subEl) {
            subEl.textContent = `${globalStats.completedStages}/${globalStats.totalStages} Bölüm Tamamlandı • Basitten Zora`;
        }

        // Level tabs (A1 -> C1)
        const tabsEl = document.getElementById('sentenceLevelTabs');
        if (tabsEl) {
            tabsEl.innerHTML = SENTENCE_LEVEL_ORDER.map(k => {
                const l = SENTENCE_CURRICULUM[k];
                const ls = this.getLevelStats(k);
                const isDone = ls.total > 0 && ls.completed === ls.total;
                const activeCls = k === lvlKey ? 'active' : '';
                return `
                    <button type="button" class="sq-lvl-tab sq-lvl-${k} ${activeCls}" onclick="SentenceQuizController.selectLevel('${k}')">
                        <span>${l.label}</span>
                        ${isDone ? '<span class="sq-lvl-check" aria-hidden="true">✓</span>' : ''}
                    </button>
                `;
            }).join('');
        }

        // Level summary & direction toggle
        const infoEl = document.getElementById('sentenceLevelInfoCard');
        if (infoEl) {
            infoEl.innerHTML = `
                <div class="sq-info-top">
                    <div class="sq-info-left">
                        <span class="sq-level-badge sq-lvl-${lvlKey}">${lvlData.label} • ${lvlData.title}</span>
                        <span class="sq-info-desc">${lvlData.desc}</span>
                    </div>
                    <strong class="sq-info-pct">%${lvlStats.percent}</strong>
                </div>
                <div class="sq-progress-track">
                    <div class="sq-progress-fill sq-lvl-${lvlKey}" style="width: ${Math.max(lvlStats.percent > 0 ? 5 : 0, lvlStats.percent)}%"></div>
                </div>
                <div class="sq-dir-row">
                    <span class="sq-dir-label">Test Yönü</span>
                    <div class="sq-dir-toggle" role="group" aria-label="Test Yönü">
                        <button type="button" class="sq-dir-btn ${this.direction === 'en2tr' ? 'active' : ''}" onclick="SentenceQuizController.setDirection('en2tr')">EN → TR</button>
                        <button type="button" class="sq-dir-btn ${this.direction === 'tr2en' ? 'active' : ''}" onclick="SentenceQuizController.setDirection('tr2en')">TR → EN</button>
                    </div>
                </div>
            `;
        }

        // Stage list
        const listEl = document.getElementById('sentenceStagesList');
        if (!listEl) return;

        // First unlocked & incomplete stage in this level is highlighted as "Sıradaki"
        let activeStageId = null;
        for (const st of lvlData.stages) {
            const locked = this.isStageLocked(lvlKey, st.stage);
            const rec = this.getStageRecord(st.id);
            if (!locked && !rec.completed) {
                activeStageId = st.id;
                break;
            }
        }

        listEl.innerHTML = lvlData.stages.map(st => {
            const locked = this.isStageLocked(lvlKey, st.stage);
            const rec = this.getStageRecord(st.id);
            const isActive = st.id === activeStageId;

            const iconHtml = locked
                ? `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>`
                : `<span>${st.stage}</span>`;

            let starsHtml = '';
            if (!locked && (rec.completed || rec.stars > 0)) {
                starsHtml = '<div class="sq-stage-stars">' + [1, 2, 3].map(i =>
                    `<span class="stage-star ${i <= rec.stars ? 'earned' : 'empty'}">★</span>`
                ).join('') + '</div>';
            }

            let statusHtml = '';
            if (rec.completed) {
                statusHtml = `<span class="stage-status-pill completed">✓ %${rec.bestScore}</span>`;
            } else if (isActive) {
                statusHtml = `<span class="stage-status-pill active-now">Sıradaki</span>`;
            }

            const cardClasses = [
                'sq-stage-card',
                locked ? 'is-locked' : 'is-unlocked',
                rec.completed ? 'is-completed' : '',
                isActive ? 'is-active-stage' : ''
            ].filter(Boolean).join(' ');

            return `
                <button type="button" class="${cardClasses}" ${locked ? 'disabled aria-disabled="true"' : `onclick="SentenceQuizController.startStage('${lvlKey}', '${st.id}')"`}>
                    <div class="sq-stage-icon ${locked ? 'locked-icon' : ''} ${rec.completed ? 'completed-icon' : ''} ${isActive ? 'active-icon' : ''}">
                        ${iconHtml}
                    </div>
                    <div class="sq-stage-body">
                        <div class="sq-stage-top">
                            <span class="sq-stage-title">${st.title}</span>
                            <div class="sq-stage-meta">
                                ${starsHtml}
                                ${statusHtml}
                            </div>
                        </div>
                        <span class="sq-stage-sub">${lvlData.label} • Bölüm ${st.stage} • ${st.items.length} cümle</span>
                    </div>
                    ${!locked ? `
                        <div class="sq-stage-arrow" aria-hidden="true">
                            <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                        </div>
                    ` : ''}
                </button>
            `;
        }).join('');
    },

    shuffleArray(arr) {
        const copy = [...arr];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    },

    startStage(levelKey, stageId) {
        if (typeof SENTENCE_CURRICULUM === 'undefined') return;
        const lvlData = SENTENCE_CURRICULUM[levelKey];
        if (!lvlData) return;
        const stage = lvlData.stages.find(s => s.id === stageId);
        if (!stage || this.isStageLocked(levelKey, stage.stage)) return;

        if (typeof playSound === 'function') playSound('click');
        if (this.autoAdvanceTimer) {
            clearTimeout(this.autoAdvanceTimer);
            this.autoAdvanceTimer = null;
        }

        this.currentLevelKey = levelKey;
        this.currentStage = stage;
        this.currentIndex = 0;
        this.correctCount = 0;
        this.isAnswered = false;

        // Same-level distractor pool for realistic options
        const levelPool = lvlData.stages.flatMap(s => s.items);
        const dir = this.direction;

        this.questions = this.shuffleArray(stage.items).map(item => {
            const prompt = dir === 'en2tr' ? item.en : item.tr;
            const correctAnswer = dir === 'en2tr' ? item.tr : item.en;

            const distractorPool = this.shuffleArray(
                levelPool.filter(other => other.en !== item.en && other.tr !== item.tr)
            );
            const distractors = [];
            const seen = new Set([correctAnswer.toLowerCase()]);
            for (const cand of distractorPool) {
                const text = dir === 'en2tr' ? cand.tr : cand.en;
                if (!seen.has(text.toLowerCase())) {
                    seen.add(text.toLowerCase());
                    distractors.push(text);
                    if (distractors.length === 3) break;
                }
            }

            return {
                en: item.en,
                tr: item.tr,
                prompt,
                correctAnswer,
                options: this.shuffleArray([correctAnswer, ...distractors])
            };
        });

        const badgeEl = document.getElementById('sqStageBadge');
        if (badgeEl) badgeEl.textContent = `${lvlData.label} • Bölüm ${stage.stage}`;

        this.renderQuestion();
        if (typeof switchView === 'function') {
            switchView('active', 'sentenceQuizView', 'forward');
        }
    },

    renderQuestion() {
        const q = this.questions[this.currentIndex];
        if (!q) {
            this.finishStage();
            return;
        }

        this.isAnswered = false;
        const total = this.questions.length;

        const counterEl = document.getElementById('sqCounter');
        if (counterEl) counterEl.textContent = `${this.currentIndex + 1} / ${total}`;

        const progEl = document.getElementById('sqProgressBar');
        if (progEl) progEl.style.width = `${(this.currentIndex / total) * 100}%`;

        const cardEl = document.getElementById('sqPromptCard');
        if (cardEl) {
            cardEl.classList.remove('sq-card-correct', 'sq-card-wrong');
        }

        const dirTagEl = document.getElementById('sqDirTag');
        const speakBtn = document.getElementById('sqSpeakBtn');
        const promptEl = document.getElementById('sqPromptText');
        const hintEl = document.getElementById('sqPromptHint');

        const isEnToTr = this.direction === 'en2tr';
        if (dirTagEl) {
            dirTagEl.textContent = isEnToTr ? 'EN → TR' : 'TR → EN';
        }
        if (promptEl) {
            promptEl.textContent = q.prompt;
            if (isEnToTr) {
                promptEl.setAttribute('lang', 'en');
                promptEl.setAttribute('translate', 'no');
            } else {
                promptEl.setAttribute('lang', 'tr');
                promptEl.removeAttribute('translate');
            }
        }
        if (hintEl) {
            hintEl.textContent = isEnToTr ? 'Doğru Türkçe çevirisini seç' : 'Doğru İngilizce çevirisini seç';
        }
        if (speakBtn) {
            speakBtn.style.display = isEnToTr ? 'inline-flex' : 'none';
            speakBtn.onclick = () => {
                if (typeof pronounceSentence === 'function') pronounceSentence(q.en, 0.95);
            };
        }

        const optContainer = document.getElementById('sqOptionsContainer');
        if (!optContainer) return;
        const letters = ['A', 'B', 'C', 'D'];
        optContainer.innerHTML = '';
        optContainer.style.pointerEvents = '';

        q.options.forEach((optText, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'sq-option-btn';
            btn.innerHTML = `
                <span class="sq-opt-letter">${letters[idx]}</span>
                <span class="sq-opt-text"${!isEnToTr ? ' lang="en" translate="no"' : ''}></span>
                <span class="sq-opt-icon" aria-hidden="true"></span>
            `;
            btn.querySelector('.sq-opt-text').textContent = optText;
            btn.addEventListener('click', () => this.handleAnswer(btn, optText, q));
            optContainer.appendChild(btn);
        });
    },

    handleAnswer(selectedBtn, selectedText, q) {
        if (this.isAnswered) return;
        this.isAnswered = true;

        const optContainer = document.getElementById('sqOptionsContainer');
        const cardEl = document.getElementById('sqPromptCard');
        const allBtns = optContainer ? Array.from(optContainer.querySelectorAll('.sq-option-btn')) : [];
        allBtns.forEach(b => { b.disabled = true; });
        if (optContainer) optContainer.style.pointerEvents = 'none';

        const isCorrect = selectedText === q.correctAnswer;
        const progEl = document.getElementById('sqProgressBar');
        if (progEl) progEl.style.width = `${((this.currentIndex + 1) / this.questions.length) * 100}%`;

        if (isCorrect) {
            this.correctCount++;
            selectedBtn.classList.add('is-correct');
            const ic = selectedBtn.querySelector('.sq-opt-icon');
            if (ic) ic.textContent = '✓';
            if (cardEl) cardEl.classList.add('sq-card-correct');
            if (typeof playSound === 'function') playSound('correct');
            if (typeof QuestService !== 'undefined') QuestService.addXP(5);
        } else {
            selectedBtn.classList.add('is-wrong');
            const ic = selectedBtn.querySelector('.sq-opt-icon');
            if (ic) ic.textContent = '✕';
            if (cardEl) cardEl.classList.add('sq-card-wrong');
            if (typeof playSound === 'function') playSound('incorrect');

            allBtns.forEach(b => {
                const txt = b.querySelector('.sq-opt-text');
                if (txt && txt.textContent === q.correctAnswer) {
                    b.classList.add('is-correct');
                    const cic = b.querySelector('.sq-opt-icon');
                    if (cic) cic.textContent = '✓';
                }
            });
        }

        const delay = isCorrect ? 720 : 1280;
        this.autoAdvanceTimer = setTimeout(() => {
            this.autoAdvanceTimer = null;
            this.currentIndex++;
            if (this.currentIndex < this.questions.length) {
                this.renderQuestion();
            } else {
                this.finishStage();
            }
        }, delay);
    },

    finishStage() {
        const total = this.questions.length || 1;
        const percent = Math.round((this.correctCount / total) * 100);
        const passed = percent >= 70;
        const stars = percent >= 90 ? 3 : (percent >= 80 ? 2 : (percent >= 70 ? 1 : 0));

        const st = this.currentStage;
        const lvlKey = this.currentLevelKey;
        const lvlData = SENTENCE_CURRICULUM[lvlKey];

        const progress = this.loadProgress();
        const prev = progress[st.id] || { bestScore: 0, stars: 0, completed: false };
        const wasCompleted = prev.completed;
        progress[st.id] = {
            bestScore: Math.max(prev.bestScore, percent),
            stars: Math.max(prev.stars, stars),
            completed: prev.completed || passed
        };
        this.saveProgress(progress);
        this.updateMenuCardProgress();

        // Record streak & quest progress
        if (typeof StreakService !== 'undefined' && typeof StreakService.recordActivity === 'function') {
            StreakService.recordActivity(`Cümle Testi: ${lvlData.label} Bölüm ${st.stage} (%${percent})`);
        }
        if (typeof QuestService !== 'undefined' && typeof QuestService.recordProgress === 'function') {
            QuestService.recordProgress('quiz', 1);
        }
        if (passed && typeof playSound === 'function') {
            playSound('win');
        }

        // Next stage lookup
        const nextStage = lvlData.stages.find(s => s.stage === st.stage + 1) || null;
        const justUnlockedNext = !wasCompleted && passed && Boolean(nextStage);

        const titleEl = document.getElementById('sqResultTitle');
        const subEl = document.getElementById('sqResultSubtitle');
        const scoreEl = document.getElementById('sqResultScore');
        const statsEl = document.getElementById('sqResultStats');
        const starsEl = document.getElementById('sqResultStars');
        const unlockEl = document.getElementById('sqResultUnlock');
        const nextBtn = document.getElementById('sqResultNextBtn');

        if (titleEl) titleEl.textContent = passed ? 'Bölüm Tamamlandı!' : 'Biraz Daha Pratik';
        if (subEl) subEl.textContent = `${lvlData.label} • Bölüm ${st.stage} — ${st.title}`;
        if (scoreEl) scoreEl.textContent = `%${percent}`;
        if (statsEl) statsEl.textContent = `${this.correctCount} doğru • ${total - this.correctCount} yanlış`;
        if (starsEl) {
            starsEl.innerHTML = [1, 2, 3].map(i =>
                `<span class="sq-res-star ${i <= stars ? 'earned' : 'empty'}">★</span>`
            ).join('');
        }
        if (unlockEl) {
            if (justUnlockedNext) {
                unlockEl.style.display = 'block';
                unlockEl.textContent = `Bölüm ${nextStage.stage} açıldı: ${nextStage.title}`;
            } else if (!passed) {
                unlockEl.style.display = 'block';
                unlockEl.textContent = 'Sonraki bölümü açmak için en az %70 başarı gerekir.';
            } else {
                unlockEl.style.display = 'none';
            }
        }
        if (nextBtn) {
            if (nextStage && !this.isStageLocked(lvlKey, nextStage.stage)) {
                nextBtn.style.display = 'inline-flex';
                nextBtn.onclick = () => this.startStage(lvlKey, nextStage.id);
            } else {
                nextBtn.style.display = 'none';
            }
        }

        if (typeof switchView === 'function') {
            switchView('active', 'sentenceResultView', 'forward');
        }
    },

    retryCurrentStage() {
        if (this.currentStage) {
            this.startStage(this.currentLevelKey, this.currentStage.id);
        }
    },

    backToLevels() {
        if (this.autoAdvanceTimer) {
            clearTimeout(this.autoAdvanceTimer);
            this.autoAdvanceTimer = null;
        }
        if (typeof SpeechService !== 'undefined' && typeof SpeechService.stop === 'function') {
            SpeechService.stop();
        }
        this.renderLevelsView();
        if (typeof switchView === 'function') {
            switchView('active', 'sentenceLevelsView', 'backward');
        }
    },

    backToMenu() {
        if (this.autoAdvanceTimer) {
            clearTimeout(this.autoAdvanceTimer);
            this.autoAdvanceTimer = null;
        }
        this.updateMenuCardProgress();
        if (typeof switchView === 'function') {
            switchView('active', 'menuView', 'backward');
        }
    },

    cleanup() {
        if (this.autoAdvanceTimer) {
            clearTimeout(this.autoAdvanceTimer);
            this.autoAdvanceTimer = null;
        }
    }
};

if (typeof window !== 'undefined') {
    window.SentenceQuizController = SentenceQuizController;
    window.openSentenceTests = (lvl) => SentenceQuizController.open(lvl);
    document.addEventListener('DOMContentLoaded', () => {
        SentenceQuizController.updateMenuCardProgress();
    });
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SentenceQuizController };
}
