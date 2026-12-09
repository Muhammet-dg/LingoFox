// =========================================================================
// --- QUIZ & GAMIFIED STAGE PROGRESSION CONTROLLER ---
// =========================================================================

let currentCategory = "";
let currentCategoryLabel = "";
let currentSection = "";
let currentSectionLabel = "";
let quizQuestions = [];
let currentWordResults = [];
let currentIndex = 0;
let correctCount = 0;
let incorrectCount = 0;
let isAnswered = false;
let isSoundEnabled = true;
let nextUnlockedStageInfo = null;
let lessonMode = (typeof localStorage !== 'undefined' && localStorage.getItem('lingofox_lesson_mode')) || 'micro';
let isSRSMode = false;
let microSteps = []; // [{ phase: 'introduce'|'cloze'|'produce', groupIdx, groupTotal, q, englishOptions }]
let microStepIndex = 0;
let wordMasteryTracker = {}; // { [wordId]: { clozeOk, produceOk } }

function getLessonMode() {
    return lessonMode === 'classic' ? 'classic' : 'micro';
}

function setQuizLessonMode(mode) {
    lessonMode = (mode === 'classic') ? 'classic' : 'micro';
    try { localStorage.setItem('lingofox_lesson_mode', lessonMode); } catch (e) {}
    updateLessonModeToggleUI();
    if (!isSRSMode && currentCategory && currentSection) {
        startQuiz(currentCategory, currentSection, currentSectionLabel);
    }
}

function updateLessonModeToggleUI() {
    const modeRow = document.getElementById("quizModeRow");
    const toggleWrap = document.getElementById("quizModeToggle");
    const microBtn = document.getElementById("modeMicroBtn");
    const classicBtn = document.getElementById("modeClassicBtn");
    if (modeRow) modeRow.style.display = isSRSMode ? "none" : "flex";
    if (toggleWrap) toggleWrap.style.display = isSRSMode ? "none" : "inline-flex";
    if (microBtn) microBtn.classList.toggle("active", getLessonMode() === 'micro');
    if (classicBtn) classicBtn.classList.toggle("active", getLessonMode() === 'classic');
}

function buildEnglishOptions(targetQ, allPool) {
    const cleanWord = (w) => String(w || "").replace(/\([^)]*\)/g, "").split(/[,/]/)[0].trim();
    const targetEn = cleanWord(targetQ.word || targetQ.question);
    const used = new Set([targetEn.toLowerCase()]);
    const distractors = [];
    const candidates = shuffle(allPool || []);
    for (let i = 0; i < candidates.length && distractors.length < 3; i++) {
        const candEn = cleanWord(candidates[i].word || candidates[i].question);
        if (!candEn || used.has(candEn.toLowerCase())) continue;
        used.add(candEn.toLowerCase());
        distractors.push(candEn);
    }
    return shuffle([targetEn, ...distractors]);
}

function buildMicroLessonSteps(questions, cat) {
    const GROUP_SIZE = 5;
    const steps = [];
    const totalGroups = Math.ceil(questions.length / GROUP_SIZE);

    // Fallback distractor pool from same CEFR category if stage has < 4 words
    let fallbackPool = [...questions];
    if (fallbackPool.length < 6 && typeof wordDatabase !== 'undefined' && wordDatabase[cat]) {
        const allCat = Object.values(wordDatabase[cat]).flat();
        fallbackPool = [...fallbackPool, ...shuffle(allCat).slice(0, 20)];
    }

    for (let g = 0; g < totalGroups; g++) {
        const group = questions.slice(g * GROUP_SIZE, (g + 1) * GROUP_SIZE);
        // Faz 1: Tanı (Introduce)
        group.forEach(q => {
            steps.push({ phase: 'introduce', groupIdx: g + 1, groupTotal: totalGroups, q });
        });
        // Faz 2: Bağlamda Gör (Cloze)
        shuffle(group).forEach(q => {
            steps.push({
                phase: 'cloze',
                groupIdx: g + 1,
                groupTotal: totalGroups,
                q,
                englishOptions: buildEnglishOptions(q, fallbackPool)
            });
        });
        // Faz 3: Üret (Active Recall: TR -> EN)
        shuffle(group).forEach(q => {
            steps.push({
                phase: 'produce',
                groupIdx: g + 1,
                groupTotal: totalGroups,
                q,
                englishOptions: buildEnglishOptions(q, fallbackPool)
            });
        });
    }
    return steps;
}

// Fisher-Yates array shuffling algorithm
function shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

/**
 * Ana menüden bir CEFR seviyesi (A1, A2, B1, B2, C1) seçildiğinde
 * Bölüm Seçim Haritasını (LevelMap) açar.
 */
function selectCategory(categoryKey, categoryLabel, direction = 'forward') {
    if (typeof playSound === 'function') playSound('click');
    currentCategory = categoryKey;
    currentCategoryLabel = categoryLabel;

    // Dokunulan butona anında dinamik neon patlama & basılma efekti (Tactile feedback)
    const btn = document.querySelector(`.category-btn[data-cat="${categoryKey}"]`);
    if (btn) {
        btn.classList.add('btn-level-burst');
        setTimeout(() => btn.classList.remove('btn-level-burst'), 450);
    }

    const sectionsView = document.getElementById("sectionsView");
    if (sectionsView) {
        sectionsView.className = `view cat-${categoryKey}`;
    }

    if (typeof LevelMap !== 'undefined') {
        LevelMap.render(categoryKey, categoryLabel, startQuiz);
    }

    // Kısa bir mikro-gecikmeyle (50ms) dokunma hissiyatı hissettirip akıcı sayfa geçişini başlat
    setTimeout(() => {
        switchView("active", "sectionsView", direction);
    }, 50);
}

/**
 * Seçilen bölümün (stage) testini başlatır. Kilitli bölümlerin açılmasını engeller.
 */
function startQuiz(categoryKey, sectionKey, sectionLabel) {
    const cat = String(categoryKey).toLowerCase();
    const stageNum = parseInt(String(sectionKey).replace(/^.*_stage_/, ''), 10) || 1;

    if (typeof LevelProgressService !== 'undefined' && LevelProgressService.isStageLocked(cat, stageNum)) {
        if (typeof playSound === 'function') playSound('incorrect');
        return;
    }

    if (typeof playSound === 'function') playSound('click');
    isSRSMode = false;
    currentCategory = cat;
    currentSection = sectionKey;
    currentSectionLabel = sectionLabel;

    const originalQuestions = (wordDatabase[cat] && wordDatabase[cat][sectionKey]) ? wordDatabase[cat][sectionKey] : [];
    const savedWordsMap = (typeof LevelProgressService !== 'undefined' && LevelProgressService.getAllWords)
        ? LevelProgressService.getAllWords()
        : {};
    quizQuestions = shuffle(originalQuestions).map(q => ({
        id: q.id,
        word: q.word || q.question,
        meaning: q.meaning || q.correct_answer,
        level: q.level || cat.toUpperCase(),
        stage: q.stage || stageNum,
        type: q.type || "Kelime",
        question: q.question || q.word,
        correct_answer: q.correct_answer || q.meaning,
        shuffledOptions: shuffle(q.options || []),
        difficulty_reason: q.difficulty_reason || "",
        wasAlreadyCompleted: Boolean((savedWordsMap[q.id] && savedWordsMap[q.id].isCompleted) || q.isCompleted)
    }));

    currentWordResults = [];
    wordMasteryTracker = {};
    currentIndex = 0;
    microStepIndex = 0;
    correctCount = 0;
    incorrectCount = 0;
    isAnswered = false;
    nextUnlockedStageInfo = null;

    if (getLessonMode() === 'micro') {
        microSteps = buildMicroLessonSteps(quizQuestions, cat);
    } else {
        microSteps = [];
    }

    updateLessonModeToggleUI();

    const badgeNameEl = document.getElementById("quizCategoryName");
    if (badgeNameEl) {
        badgeNameEl.innerText = sectionLabel;
    }

    const progBar = document.getElementById("progressBar");
    if (progBar) {
        progBar.style.transition = "none";
        progBar.style.width = "0%";
        progBar.offsetHeight; // force reflow
        progBar.style.transition = "width 0.35s cubic-bezier(0.4, 0, 0.2, 1)";
    }

    if (getLessonMode() === 'micro' && microSteps.length > 0) {
        renderMicroStep(false);
    } else {
        const phaseBar = document.getElementById("microPhaseBar");
        if (phaseBar) phaseBar.style.display = "none";
        renderQuestion(false);
    }
    switchView("active", "quizView");
}

/**
 * Unutma Kalkanı (SRS) Tekrar Oturumunu Başlatır
 */
function startSRSReviewSession(dueWords) {
    if (!Array.isArray(dueWords) || dueWords.length === 0) return;
    if (typeof playSound === 'function') playSound('click');

    isSRSMode = true;
    currentCategory = "srs";
    currentSection = "srs_review";
    currentSectionLabel = "🛡️ Unutma Kalkanı Tekrarı";

    quizQuestions = shuffle(dueWords).slice(0, 15).map(q => ({
        id: q.id,
        word: q.word || q.question,
        meaning: q.meaning || q.correct_answer,
        level: q.level || "A1",
        stage: q.stage || 1,
        type: q.type || "Kelime",
        question: q.question || q.word,
        correct_answer: q.correct_answer || q.meaning,
        shuffledOptions: shuffle(q.options || [q.meaning || q.correct_answer]),
        difficulty_reason: q.difficulty_reason || "",
        wasAlreadyCompleted: true
    }));

    currentWordResults = [];
    wordMasteryTracker = {};
    microSteps = [];
    currentIndex = 0;
    correctCount = 0;
    incorrectCount = 0;
    isAnswered = false;
    nextUnlockedStageInfo = null;

    updateLessonModeToggleUI();
    const phaseBar = document.getElementById("microPhaseBar");
    if (phaseBar) phaseBar.style.display = "none";

    const badgeNameEl = document.getElementById("quizCategoryName");
    if (badgeNameEl) badgeNameEl.innerText = currentSectionLabel;

    const progBar = document.getElementById("progressBar");
    if (progBar) progBar.style.width = "0%";

    renderQuestion(false);
    switchView("active", "quizView");
}

/**
 * Doğru cevapta tıklanan şık üzerinde kazanılan XP baloncuğu ve yeşil mini parçacıklar oluşturur
 */
function spawnCorrectFeedbackFX(targetBtn, xpAmount = 10) {
    if (!targetBtn) return;

    // 1. Floating XP metni (Gerçekte eklenen XP ile birebir uyumlu)
    const xpBadge = document.createElement("span");
    xpBadge.className = "floating-xp-pill";
    xpBadge.innerText = `+${xpAmount} XP ✨`;
    targetBtn.appendChild(xpBadge);

    // 2. Yeşil / Altın mini CSS parçacıkları
    const offsets = [-42, -24, -8, 12, 28, 44];
    offsets.forEach((dx, i) => {
        const dot = document.createElement("span");
        dot.className = `mini-xp-particle p-${i % 3}`;
        dot.style.setProperty("--tx", `${dx}px`);
        dot.style.setProperty("--ty", `${-26 - (i % 3) * 10}px`);
        targetBtn.appendChild(dot);
    });

    setTimeout(() => {
        if (xpBadge.parentNode) xpBadge.remove();
        targetBtn.querySelectorAll(".mini-xp-particle").forEach(el => el.remove());
    }, 850);
}

/**
 * Aktif soruyu yumuşak slide-in geçişiyle ekrana çizer
 */
function renderQuestion(isNextSlide = true) {
    isAnswered = false;
    const currentQuestion = quizQuestions[currentIndex];
    if (!currentQuestion) return;

    const englishWord = currentQuestion.word || currentQuestion.question;
    const details = (typeof wordDetails !== 'undefined' && wordDetails[englishWord.toLowerCase()])
        || { type: currentQuestion.type || "İSİM (NOUN)", en: `${englishWord}`, tr: currentQuestion.correct_answer };

    const flashcardEl = document.getElementById("flashcard");
    if (flashcardEl) {
        flashcardEl.classList.remove(
            "flipped",
            "flashcard-correct-bounce",
            "flashcard-wrong-shake",
            "question-slide-in",
            "quiz-slide-out-left",
            "quiz-slide-in-right"
        );
        flashcardEl.offsetHeight; // reflow for smooth slide-in
        const enterCls = isNextSlide ? "quiz-slide-in-right" : "question-slide-in";
        flashcardEl.classList.add(enterCls);
        setTimeout(() => {
            if (flashcardEl) flashcardEl.classList.remove("quiz-slide-in-right", "question-slide-in");
        }, 360);
    }

    const frontWordEl = document.getElementById("frontWord");
    if (frontWordEl) {
        frontWordEl.innerText = englishWord;
        frontWordEl.classList.remove("is-question", "is-cloze-text");
        frontWordEl.setAttribute("lang", "en");
        frontWordEl.setAttribute("translate", "no");
    }

    const promptHintEl = document.querySelector("#flashcard .flashcard-prompt-hint");
    if (promptHintEl) {
        promptHintEl.innerText = "Doğru Türkçe karşılığını seçin";
    }

    const microContextBox = document.getElementById("microContextBox");
    if (microContextBox) {
        microContextBox.style.display = "none";
        microContextBox.innerHTML = "";
    }

    const coachSlot = document.getElementById("quizL1CoachSlot");
    if (coachSlot) {
        if (typeof L1CoachService !== 'undefined') {
            const coachHtml = L1CoachService.renderWordCoachBanner(englishWord);
            coachSlot.innerHTML = coachHtml;
            coachSlot.style.display = coachHtml ? "block" : "none";
        } else {
            coachSlot.innerHTML = "";
            coachSlot.style.display = "none";
        }
    }

    const frontTypeEl = document.getElementById("frontWordType");
    if (frontTypeEl) {
        frontTypeEl.innerText = (currentQuestion.type || details.type || "KELİME").toUpperCase();
    }

    const speakBtn = document.getElementById("frontSpeakBtn");
    const triggerPronunciation = (e) => {
        if (e) e.stopPropagation();
        if (speakBtn) {
            speakBtn.classList.remove("speak-btn-pulse");
            speakBtn.offsetHeight;
            speakBtn.classList.add("speak-btn-pulse");
        }
        if (typeof pronounceWord === 'function') pronounceWord(englishWord);
    };

    if (speakBtn) {
        speakBtn.style.display = "";
        speakBtn.onclick = triggerPronunciation;
    }
    if (frontWordEl) {
        frontWordEl.onclick = triggerPronunciation;
    }

    // Flashcard arka yüz bilgileri (bağlamsal örnek cümle ile)
    const ctx = (typeof ContextEngine !== 'undefined') ? ContextEngine.getWordContext(currentQuestion) : null;
    const backMeaningEl = document.getElementById("backMeaning");
    const backEnEl = document.getElementById("backSentenceEn");
    const backTrEl = document.getElementById("backSentenceTr");
    if (backMeaningEl) backMeaningEl.innerText = currentQuestion.correct_answer;
    if (backEnEl) backEnEl.innerText = ctx ? `"${ctx.sentenceEn}"` : `${currentQuestion.level} • Bölüm ${currentQuestion.stage}`;
    if (backTrEl) backTrEl.innerText = ctx ? ctx.sentenceTr : (currentQuestion.difficulty_reason || details.tr || "");

    // Soru sayacı
    const counterEl = document.getElementById("questionCounter");
    if (counterEl) {
        counterEl.innerText = `${currentIndex + 1} / ${quizQuestions.length}`;
    }

    // Smooth Progress Bar güncellemesi
    const percent = (currentIndex / quizQuestions.length) * 100;
    const progBar = document.getElementById("progressBar");
    if (progBar) {
        progBar.style.width = `${percent}%`;
    }

    // Şık butonlarını stagger slide-in animasyonuyla oluştur
    const optionsContainer = document.getElementById("optionsContainer");
    if (!optionsContainer) return;
    optionsContainer.innerHTML = "";
    optionsContainer.classList.remove("answered", "quiz-slide-out-left");
    optionsContainer.style.pointerEvents = "";

    const optPrefix = ["A", "B", "C", "D"];

    currentQuestion.shuffledOptions.forEach((optionText, index) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "option-btn quiz-option-btn option-enter-anim";
        btn.style.animationDelay = `${index * 0.04}s`;
        btn.innerHTML = `
            <div class="option-indicator">${optPrefix[index]}</div>
            <span class="option-text">${optionText}</span>
            <span class="quiz-feedback-icon" aria-hidden="true"></span>
        `;
        btn.addEventListener("click", () => handleAnswer(btn, optionText));
        optionsContainer.appendChild(btn);
    });
}

/**
 * Kullanıcının cevabını değerlendirir:
 * - Doğru cevapta parlak yeşil gradient + bounceShort + pop-in onay ikonu + "+10 XP" parçacıkları
 * - Yanlış cevapta kırmızı parlama + shakeSoft + doğru şıkta yeşil pulsate
 * - Sonraki soruya geçerken sola slide-out ve sağdan slide-in geçişi
 */
function handleAnswer(selectedBtn, selectedOption) {
    if (isAnswered) return;
    isAnswered = true;

    const optionsContainer = document.getElementById("optionsContainer");
    if (optionsContainer) {
        optionsContainer.classList.add("answered");
        optionsContainer.style.pointerEvents = "none";
    }

    const currentQuestion = quizQuestions[currentIndex];
    const optionButtons = document.querySelectorAll(".option-btn, .quiz-option-btn");
    const flashcardEl = document.getElementById("flashcard");

    optionButtons.forEach(btn => {
        btn.disabled = true;
        btn.style.pointerEvents = "none";
    });

    const isCorrect = (selectedOption === currentQuestion.correct_answer);

    // Kelime bazlı sonucu kaydet + SRS (Unutma Kalkanı) takvimini güncelle
    currentWordResults.push({
        id: currentQuestion.id,
        word: currentQuestion.word,
        isCorrect: isCorrect
    });
    if (typeof SRSService !== 'undefined') {
        SRSService.recordReview(currentQuestion.id, isCorrect);
    }

    // Cevaplandığı anda üst bar yağ gibi akıcı şekilde ilerlesin
    const answeredPercent = ((currentIndex + 1) / quizQuestions.length) * 100;
    const progBar = document.getElementById("progressBar");
    if (progBar) {
        progBar.style.width = `${answeredPercent}%`;
        progBar.classList.remove("bar-pulse");
        progBar.offsetHeight;
        progBar.classList.add("bar-pulse");
    }

    if (isCorrect) {
        correctCount++;
        selectedBtn.classList.add("is-correct", "correct-choice", "btn-correct", "correct-anim", "answer-bounce-up");
        const iconSpan = selectedBtn.querySelector(".quiz-feedback-icon");
        if (iconSpan) {
            iconSpan.innerHTML = "✓";
            iconSpan.classList.add("pop-in");
        }

        // İlk kez doğru bilinen kelimede +10 XP, tekrar pekiştirmede +2 XP tanımla
        const earnedXP = currentQuestion.wasAlreadyCompleted ? 2 : 10;
        if (typeof QuestService !== 'undefined') {
            QuestService.addXP(earnedXP);
            QuestService.recordProgress('quiz', 1);
        }

        spawnCorrectFeedbackFX(selectedBtn, earnedXP);

        if (flashcardEl) {
            flashcardEl.classList.add("flashcard-correct-bounce");
        }

        if (typeof playSound === 'function') playSound('correct');
    } else {
        incorrectCount++;
        selectedBtn.classList.add("is-incorrect", "incorrect-choice", "btn-incorrect", "wrong-anim", "answer-shake-horizontal");
        const iconSpan = selectedBtn.querySelector(".quiz-feedback-icon");
        if (iconSpan) {
            iconSpan.innerHTML = "✕";
            iconSpan.classList.add("pop-in");
        }

        if (flashcardEl) {
            flashcardEl.classList.remove("question-slide-in", "quiz-slide-in-right");
            flashcardEl.classList.add("flashcard-wrong-shake");
            // Yanlış cevapta kartın arka yüzünü çevirerek doğru anlamı göster
            setTimeout(() => {
                if (flashcardEl) {
                    flashcardEl.classList.remove("flashcard-wrong-shake", "question-slide-in", "quiz-slide-in-right");
                    flashcardEl.classList.add("flipped");
                }
            }, 320);
        }

        if (typeof playSound === 'function') playSound('incorrect');

        if (typeof MistakeService !== 'undefined') {
            MistakeService.recordMistake(currentQuestion.question, currentQuestion.correct_answer, 'quiz');
        }

        // Doğru olan şıkkı kullanıcıya göstermek için hafif yeşil renkte parlatıp pulsat
        optionButtons.forEach(btn => {
            const textSpan = btn.querySelector(".option-text") || btn.querySelector("span:not(.option-indicator):not(.quiz-feedback-icon)");
            if (textSpan && textSpan.innerText.trim() === currentQuestion.correct_answer.trim()) {
                btn.classList.add("is-correct", "correct-choice", "btn-correct", "correct-reveal-pulse");
                const cIcon = btn.querySelector(".quiz-feedback-icon");
                if (cIcon) {
                    cIcon.innerHTML = "✓";
                    cIcon.classList.add("pop-in");
                }
            }
        });
    }

    const slideOutDelay = isCorrect ? 720 : 1320;
    const nextQuestionDelay = isCorrect ? 930 : 1530;

    // Sonraki soruya geçmeden önce mevcut kartı sola kaydırarak çıkar (slide-out-left)
    setTimeout(() => {
        if (currentIndex + 1 < quizQuestions.length) {
            if (flashcardEl) flashcardEl.classList.add("quiz-slide-out-left");
            if (optionsContainer) optionsContainer.classList.add("quiz-slide-out-left");
        }
    }, slideOutDelay);

    setTimeout(() => {
        currentIndex++;
        if (currentIndex < quizQuestions.length) {
            renderQuestion(true);
        } else {
            finishQuiz();
        }
    }, nextQuestionDelay);
}

/**
 * Bölüm sonu ekranı:
 * - İlerleme ve kilit açma durumunu localStorage'a kaydeder
 * - Kazanılan yıldızları tek tek pop-up animasyonuyla gösterir
 * - Başarı rozeti ve canvas-confetti patlaması tetikler
 */
function finishQuiz() {
    const progBar = document.getElementById("progressBar");
    if (progBar) progBar.style.width = "100%";

    const successRate = (correctCount + incorrectCount) > 0
        ? Math.round((correctCount / (correctCount + incorrectCount)) * 100)
        : 0;

    // Bölüm ilerlemesini kaydet ve sonraki bölüm kilidini kontrol et (SRS modunda stage kilidi etkileme)
    let stageOutcome = {
        passedNow: successRate >= 80,
        earnedStars: successRate >= 95 ? 3 : (successRate >= 85 ? 2 : (successRate >= 80 ? 1 : 0)),
        unlockedNextStage: false,
        nextStageNum: null,
        nextStageKey: null
    };

    if (!isSRSMode && typeof LevelProgressService !== 'undefined') {
        stageOutcome = LevelProgressService.recordStageCompletion(
            currentCategory,
            currentSection,
            successRate,
            currentWordResults
        );
    }

    // Unutma Kalkanı (SRS) ana ekran banner'ını güncelle
    if (typeof SRSService !== 'undefined') {
        SRSService.renderDashboardBanner();
    }

    // Sonraki bölüm bilgisini hazırla
    const catSections = (typeof sectionMetadata !== 'undefined' && sectionMetadata[currentCategory])
        ? sectionMetadata[currentCategory]
        : [];
    const nextMeta = stageOutcome.nextStageKey
        ? catSections.find(s => s.key === stageOutcome.nextStageKey)
        : null;
    const isNextUnlocked = nextMeta && typeof LevelProgressService !== 'undefined'
        ? !LevelProgressService.isStageLocked(currentCategory, nextMeta.stage)
        : false;

    nextUnlockedStageInfo = (nextMeta && isNextUnlocked)
        ? { catKey: currentCategory, key: nextMeta.key, name: nextMeta.name }
        : null;

    // Başlık, Alt Başlık, Başarı Rozeti ve Kupa İkonu
    const titleEl = document.getElementById("resultTitle");
    const subtitleEl = document.getElementById("resultSubtitle");
    const trophyIcon = document.getElementById("trophyIcon");
    const badgeEl = document.getElementById("resultAchievementBadge");
    const unlockBannerEl = document.getElementById("resultUnlockBanner");
    const nextStageBtn = document.getElementById("nextStageBtn");

    if (successRate === 100) {
        if (titleEl) titleEl.innerText = "Kusursuz Zafer! 🎉";
        if (subtitleEl) subtitleEl.innerText = `${currentSectionLabel} içindeki tüm kelimeleri hatasız tamamladın!`;
        if (badgeEl) {
            badgeEl.className = "result-achievement-badge badge-gold";
            badgeEl.innerHTML = "🏆 Kusursuz Bölüm Ustası • 3 Yıldız";
        }
        if (trophyIcon) {
            trophyIcon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#eab308" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path><path d="M4 22h16"></path><path d="M10 14.66V17c0 .55-.45 1-1 1H4v2h16v-2h-5c-.55 0-1-.45-1-1v-2.34"></path><path d="M12 2a6 6 0 0 1 6 6v5a6 6 0 0 1-6 6 6 6 0 0 1-6-6V8a6 6 0 0 1 6-6z" fill="#fef08a"></path></svg>`;
        }
    } else if (successRate >= 80) {
        if (titleEl) titleEl.innerText = "Bölüm Tamamlandı! 👏";
        if (subtitleEl) subtitleEl.innerText = `${currentSectionLabel} hedefini başarıyla geçtin ve yeni kilidi açtın!`;
        if (badgeEl) {
            badgeEl.className = "result-achievement-badge badge-emerald";
            badgeEl.innerHTML = `🌟 Bölüm Fatihi • %${successRate} Başarı`;
        }
        if (trophyIcon) {
            trophyIcon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path><path d="M4 22h16"></path><path d="M10 14.66V17c0 .55-.45 1-1 1H4v2h16v-2h-5c-.55 0-1-.45-1-1v-2.34"></path><path d="M12 2a6 6 0 0 1 6 6v5a6 6 0 0 1-6 6 6 6 0 0 1-6-6V8a6 6 0 0 1 6-6z"></path></svg>`;
        }
    } else {
        if (titleEl) titleEl.innerText = "Biraz Daha Pratik! 💪";
        if (subtitleEl) subtitleEl.innerText = `Sonraki bölümün kilidini açmak için en az %80 başarı sağlamalısın (Şu an: %${successRate}).`;
        if (badgeEl) {
            badgeEl.className = "result-achievement-badge badge-retry";
            badgeEl.innerHTML = "🔒 Kilit Açma Kriteri: En Az %80 Başarı";
        }
        if (trophyIcon) {
            trophyIcon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M8 14s1.5 2 4 2 4-2 4-2"></path><line x1="9" y1="9" x2="9.01" y2="9"></line><line x1="15" y1="9" x2="15.01" y2="9"></line></svg>`;
        }
    }

    // Kilit Açılma Bildirim Kutusu
    if (unlockBannerEl) {
        if (stageOutcome.unlockedNextStage && nextMeta) {
            unlockBannerEl.style.display = "flex";
            unlockBannerEl.className = "result-unlock-banner unlocked";
            unlockBannerEl.innerHTML = `
                <span class="unlock-banner-icon">🔓</span>
                <div class="unlock-banner-text">
                    <strong>Yeni Bölüm Kilidi Açıldı!</strong>
                    <span>${nextMeta.name} artık oynanabilir durumda.</span>
                </div>
            `;
        } else if (successRate < 80) {
            unlockBannerEl.style.display = "flex";
            unlockBannerEl.className = "result-unlock-banner locked-hint";
            unlockBannerEl.innerHTML = `
                <span class="unlock-banner-icon">🎯</span>
                <div class="unlock-banner-text">
                    <strong>Sonraki Bölüm Kilitli</strong>
                    <span>En az ${Math.ceil(quizQuestions.length * 0.8)} doğru cevap (%80) ile sonraki bölümü açabilirsin.</span>
                </div>
            `;
        } else {
            unlockBannerEl.style.display = "none";
        }
    }

    // Sonraki Bölüme Geç Butonu
    if (nextStageBtn) {
        if (nextUnlockedStageInfo) {
            nextStageBtn.style.display = "inline-flex";
            nextStageBtn.innerHTML = `
                <span>${nextUnlockedStageInfo.name}'e Geç</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
            `;
        } else {
            nextStageBtn.style.display = "none";
        }
    }

    // İstatistik kutuları
    const statCorrectEl = document.getElementById("statCorrect");
    const statWrongEl = document.getElementById("statWrong");
    const statRateEl = document.getElementById("statRate");
    if (statCorrectEl) statCorrectEl.innerText = correctCount;
    if (statWrongEl) statWrongEl.innerText = incorrectCount;
    if (statRateEl) statRateEl.innerText = `${successRate}%`;

    // Kazanılan yıldızları tek tek pop-up animasyonuyla çiz
    renderAnimatedResultStars(stageOutcome.earnedStars);

    // Günlük pratik geçmişine kaydet
    if (typeof StreakService !== 'undefined') {
        StreakService.recordActivity('quiz', `${currentSectionLabel} (${correctCount}/${quizQuestions.length})`);
    }

    switchView("active", "resultView");

    // Başarılı bölüm sonunda canvas-confetti patlaması!
    if (successRate >= 80 && typeof LevelMap !== 'undefined') {
        setTimeout(() => {
            if (typeof playSound === 'function') playSound('fanfare');
            LevelMap.fireConfetti({ particleCount: 90, spread: 75, origin: { y: 0.55 } });
        }, 320);
        if (successRate === 100) {
            setTimeout(() => {
                LevelMap.fireConfetti({ particleCount: 70, spread: 100, origin: { y: 0.45 } });
            }, 750);
        }
    }
}

/**
 * Bölüm sonu ekranında 3 yıldızı sırayla (staggered pop-up) sahneye çıkarır
 */
function renderAnimatedResultStars(earnedStars) {
    const starsContainer = document.getElementById("resultStarsContainer");
    if (!starsContainer) return;
    starsContainer.innerHTML = "";

    for (let i = 1; i <= 3; i++) {
        const isEarned = i <= earnedStars;
        const starWrap = document.createElement("div");
        starWrap.className = `result-star-item ${isEarned ? 'earned' : 'empty'} star-slot-${i}`;
        starWrap.innerHTML = `
            <svg viewBox="0 0 24 24" width="44" height="44" class="result-star-svg">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
            </svg>
        `;
        starsContainer.appendChild(starWrap);

        if (isEarned) {
            setTimeout(() => {
                starWrap.classList.add("pop-in-active");
                if (typeof playSound === 'function') playSound('star');
            }, 260 + (i - 1) * 280);
        }
    }
}

function restartQuiz() {
    if (isSRSMode && typeof SRSService !== 'undefined') {
        SRSService.startReview();
        return;
    }
    startQuiz(currentCategory, currentSection, currentSectionLabel);
}

function nextStageQuiz() {
    if (nextUnlockedStageInfo) {
        startQuiz(nextUnlockedStageInfo.catKey, nextUnlockedStageInfo.key, nextUnlockedStageInfo.name);
    }
}

function backToMenu() {
    if (typeof playSound === 'function') playSound('click');
    if (typeof LevelProgressService !== 'undefined') {
        LevelProgressService.updateMainMenuUI();
    }
    if (typeof SRSService !== 'undefined') {
        SRSService.renderDashboardBanner();
    }
    switchView("active", "menuView", "backward");
}

function backToSections() {
    if (typeof playSound === 'function') playSound('click');
    if (isSRSMode) {
        backToMenu();
        return;
    }
    selectCategory(currentCategory, currentCategoryLabel, "backward");
}

// =========================================================================
// --- "TANI -> BAĞLAMDA GÖR -> ÜRET" MİKRO-DERS RENDER & DEĞERLENDİRME ---
// =========================================================================
function renderMicroStep(isNextSlide = true) {
    isAnswered = false;
    const step = microSteps[microStepIndex];
    if (!step) {
        finishMicroLesson();
        return;
    }

    const q = step.q;
    const cleanWord = String(q.word || q.question).replace(/\([^)]*\)/g, "").split(/[,/]/)[0].trim();
    const ctx = (typeof ContextEngine !== 'undefined')
        ? ContextEngine.getWordContext(q)
        : { collocation: cleanWord, sentenceEn: cleanWord, sentenceTr: q.correct_answer, clozeEn: "______" };

    // Üst Faz Çubuğu (1. Tanı -> 2. Bağlamda Gör -> 3. Üret)
    const phaseBar = document.getElementById("microPhaseBar");
    if (phaseBar) {
        phaseBar.style.display = "flex";
        const gEl = document.getElementById("microGroupLabel");
        if (gEl) gEl.innerText = `Grup ${step.groupIdx}/${step.groupTotal}`;
        ["introduce", "cloze", "produce"].forEach(p => {
            const pill = document.getElementById(`phasePill_${p}`);
            if (pill) pill.classList.toggle("active", step.phase === p);
        });
    }

    const counterEl = document.getElementById("questionCounter");
    if (counterEl) {
        counterEl.innerText = `${microStepIndex + 1} / ${microSteps.length}`;
    }

    const progBar = document.getElementById("progressBar");
    if (progBar) {
        progBar.style.width = `${(microStepIndex / microSteps.length) * 100}%`;
    }

    const flashcardEl = document.getElementById("flashcard");
    if (flashcardEl) {
        flashcardEl.classList.remove("flipped", "flashcard-correct-bounce", "flashcard-wrong-shake", "question-slide-in", "quiz-slide-out-left", "quiz-slide-in-right");
        flashcardEl.offsetHeight;
        const enterCls = isNextSlide ? "quiz-slide-in-right" : "question-slide-in";
        flashcardEl.classList.add(enterCls);
        setTimeout(() => {
            if (flashcardEl) flashcardEl.classList.remove("quiz-slide-in-right", "question-slide-in");
        }, 360);
    }

    const frontWordEl = document.getElementById("frontWord");
    const frontTypeEl = document.getElementById("frontWordType");
    const promptHintEl = document.querySelector("#flashcard .flashcard-prompt-hint");
    const speakBtn = document.getElementById("frontSpeakBtn");
    const microContextBox = document.getElementById("microContextBox");
    const coachSlot = document.getElementById("quizL1CoachSlot");
    const optionsContainer = document.getElementById("optionsContainer");

    const backMeaningEl = document.getElementById("backMeaning");
    const backEnEl = document.getElementById("backSentenceEn");
    const backTrEl = document.getElementById("backSentenceTr");
    if (backMeaningEl) backMeaningEl.innerText = `${cleanWord} = ${q.correct_answer}`;
    if (backEnEl) backEnEl.innerText = `"${ctx.sentenceEn}"`;
    if (backTrEl) backTrEl.innerText = ctx.sentenceTr;

    if (optionsContainer) {
        optionsContainer.innerHTML = "";
        optionsContainer.classList.remove("answered", "quiz-slide-out-left");
        optionsContainer.style.pointerEvents = "";
    }

    // L1 Coach Banner (Introduce fazında her zaman, diğerlerinde sadece ipucu olarak)
    if (coachSlot) {
        if (step.phase === 'introduce' && typeof L1CoachService !== 'undefined') {
            const coachHtml = L1CoachService.renderWordCoachBanner(cleanWord);
            coachSlot.innerHTML = coachHtml;
            coachSlot.style.display = coachHtml ? "block" : "none";
        } else {
            coachSlot.innerHTML = "";
            coachSlot.style.display = "none";
        }
    }

    if (step.phase === 'introduce') {
        // FAZ 1: TANI (Kelime + Eşdizim + Örnek Cümle)
        if (frontTypeEl) frontTypeEl.innerText = `1. TANI • ${(q.type || "KELİME").toUpperCase()}`;
        if (frontWordEl) {
            frontWordEl.innerText = q.word;
            frontWordEl.classList.remove("is-cloze-text");
            frontWordEl.setAttribute("lang", "en");
            frontWordEl.setAttribute("translate", "no");
            frontWordEl.onclick = () => { if (typeof pronounceWord === 'function') pronounceWord(cleanWord); };
        }
        if (promptHintEl) promptHintEl.innerText = q.correct_answer;
        if (speakBtn) {
            speakBtn.style.display = "";
            speakBtn.onclick = (e) => { if (e) e.stopPropagation(); if (typeof pronounceWord === 'function') pronounceWord(cleanWord); };
        }
        if (microContextBox) {
            microContextBox.style.display = "block";
            microContextBox.innerHTML = `
                <div class="micro-collocation-row">
                    <span class="micro-col-badge">Kalıp</span>
                    <span class="micro-col-text notranslate" lang="en" translate="no">${ctx.collocation}</span>
                </div>
                <div class="micro-sentence-en notranslate" lang="en" translate="no">"${ctx.sentenceEn}"</div>
                <div class="micro-sentence-tr">${ctx.sentenceTr}</div>
                <button type="button" class="micro-listen-sentence-btn" onclick="pronounceSentence('${ctx.sentenceEn.replace(/'/g, "\\'")}', 0.95)">🔊 Cümleyi Dinle</button>
            `;
        }
        if (optionsContainer) {
            const nextBtn = document.createElement("button");
            nextBtn.type = "button";
            nextBtn.className = "btn btn-primary micro-continue-btn";
            nextBtn.style.gridColumn = "1 / -1";
            nextBtn.innerText = "Anladım, Devam Et →";
            nextBtn.onclick = () => {
                if (typeof playSound === 'function') playSound('click');
                microStepIndex++;
                renderMicroStep(true);
            };
            optionsContainer.appendChild(nextBtn);
        }
    } else if (step.phase === 'cloze') {
        // FAZ 2: BAĞLAMDA GÖR (Cümle içi boşluk doldurma)
        if (frontTypeEl) frontTypeEl.innerText = `2. BAĞLAMDA GÖR • BOŞLUĞU DOLDUR`;
        if (frontWordEl) {
            frontWordEl.innerText = ctx.clozeEn;
            frontWordEl.classList.add("is-cloze-text");
            frontWordEl.setAttribute("lang", "en");
            frontWordEl.setAttribute("translate", "no");
            frontWordEl.onclick = null;
        }
        if (promptHintEl) promptHintEl.innerText = `💡 ${ctx.sentenceTr}`;
        if (speakBtn) speakBtn.style.display = "none";
        if (microContextBox) {
            microContextBox.style.display = "none";
            microContextBox.innerHTML = "";
        }
        renderMicroOptions(optionsContainer, step.englishOptions, cleanWord, q, 'cloze');
    } else {
        // FAZ 3: ÜRET (Aktif Hatırlama: Türkçe -> İngilizce)
        if (frontTypeEl) frontTypeEl.innerText = `3. ÜRET • TÜRKÇE → İNGİLİZCE`;
        if (frontWordEl) {
            frontWordEl.innerText = q.correct_answer;
            frontWordEl.classList.remove("is-cloze-text");
            frontWordEl.setAttribute("lang", "tr");
            frontWordEl.removeAttribute("translate");
            frontWordEl.onclick = null;
        }
        if (promptHintEl) promptHintEl.innerText = "Doğru İngilizce karşılığını seçin";
        if (speakBtn) speakBtn.style.display = "none";
        if (microContextBox) {
            microContextBox.style.display = "none";
            microContextBox.innerHTML = "";
        }
        renderMicroOptions(optionsContainer, step.englishOptions, cleanWord, q, 'produce');
    }
}

function renderMicroOptions(container, options, correctEn, q, phase) {
    if (!container) return;
    const optPrefix = ["A", "B", "C", "D"];
    (options || []).forEach((optText, index) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "option-btn quiz-option-btn option-enter-anim";
        btn.style.animationDelay = `${index * 0.04}s`;
        btn.innerHTML = `
            <div class="option-indicator">${optPrefix[index]}</div>
            <span class="option-text notranslate" lang="en" translate="no">${optText}</span>
            <span class="quiz-feedback-icon" aria-hidden="true"></span>
        `;
        btn.addEventListener("click", () => handleMicroAnswer(btn, optText, correctEn, q, phase));
        container.appendChild(btn);
    });
}

function handleMicroAnswer(selectedBtn, selectedEn, correctEn, q, phase) {
    if (isAnswered) return;
    isAnswered = true;

    const optionsContainer = document.getElementById("optionsContainer");
    const flashcardEl = document.getElementById("flashcard");
    if (optionsContainer) {
        optionsContainer.classList.add("answered");
        optionsContainer.style.pointerEvents = "none";
    }
    const optionButtons = document.querySelectorAll(".option-btn, .quiz-option-btn");
    optionButtons.forEach(btn => { btn.disabled = true; btn.style.pointerEvents = "none"; });

    const isCorrect = selectedEn.trim().toLowerCase() === correctEn.trim().toLowerCase();
    if (!wordMasteryTracker[q.id]) wordMasteryTracker[q.id] = { word: q.word, clozeOk: true, produceOk: true };
    if (phase === 'cloze') wordMasteryTracker[q.id].clozeOk = isCorrect;
    if (phase === 'produce') wordMasteryTracker[q.id].produceOk = isCorrect;

    // SRS güncellemesi (üretim fazında nihai karar ver)
    if (phase === 'produce' && typeof SRSService !== 'undefined') {
        const overallOk = wordMasteryTracker[q.id].clozeOk && wordMasteryTracker[q.id].produceOk;
        SRSService.recordReview(q.id, overallOk);
    }

    const progBar = document.getElementById("progressBar");
    if (progBar) progBar.style.width = `${((microStepIndex + 1) / microSteps.length) * 100}%`;

    if (isCorrect) {
        correctCount++;
        selectedBtn.classList.add("is-correct", "correct-choice", "btn-correct", "correct-anim", "answer-bounce-up");
        const iconSpan = selectedBtn.querySelector(".quiz-feedback-icon");
        if (iconSpan) { iconSpan.innerHTML = "✓"; iconSpan.classList.add("pop-in"); }

        const earnedXP = phase === 'produce' ? (q.wasAlreadyCompleted ? 2 : 10) : 4;
        if (typeof QuestService !== 'undefined') {
            QuestService.addXP(earnedXP);
            if (phase === 'produce') QuestService.recordProgress('quiz', 1);
        }
        spawnCorrectFeedbackFX(selectedBtn, earnedXP);
        if (flashcardEl) flashcardEl.classList.add("flashcard-correct-bounce");
        if (typeof playSound === 'function') playSound('correct');
    } else {
        incorrectCount++;
        selectedBtn.classList.add("is-incorrect", "incorrect-choice", "btn-incorrect", "wrong-anim", "answer-shake-horizontal");
        const iconSpan = selectedBtn.querySelector(".quiz-feedback-icon");
        if (iconSpan) { iconSpan.innerHTML = "✕"; iconSpan.classList.add("pop-in"); }
        if (flashcardEl) {
            flashcardEl.classList.remove("question-slide-in", "quiz-slide-in-right");
            flashcardEl.classList.add("flashcard-wrong-shake");
            setTimeout(() => {
                if (flashcardEl) {
                    flashcardEl.classList.remove("flashcard-wrong-shake", "question-slide-in", "quiz-slide-in-right");
                    flashcardEl.classList.add("flipped");
                }
            }, 320);
        }
        if (typeof playSound === 'function') playSound('incorrect');
        if (typeof MistakeService !== 'undefined') {
            MistakeService.recordMistake(q.question, q.correct_answer, 'quiz');
        }
        optionButtons.forEach(btn => {
            const textSpan = btn.querySelector(".option-text");
            if (textSpan && textSpan.innerText.trim().toLowerCase() === correctEn.trim().toLowerCase()) {
                btn.classList.add("is-correct", "correct-choice", "btn-correct", "correct-reveal-pulse");
                const cIcon = btn.querySelector(".quiz-feedback-icon");
                if (cIcon) { cIcon.innerHTML = "✓"; cIcon.classList.add("pop-in"); }
            }
        });
    }

    const nextDelay = isCorrect ? 850 : 1450;
    setTimeout(() => {
        microStepIndex++;
        if (microStepIndex < microSteps.length) {
            renderMicroStep(true);
        } else {
            finishMicroLesson();
        }
    }, nextDelay);
}

function finishMicroLesson() {
    currentWordResults = quizQuestions.map(q => {
        const rec = wordMasteryTracker[q.id];
        return {
            id: q.id,
            word: q.word,
            isCorrect: rec ? (rec.clozeOk && rec.produceOk) : false
        };
    });
    finishQuiz();
}

// Global Window & ES Module Export Compatibility
if (typeof window !== 'undefined') {
    window.selectCategory = selectCategory;
    window.startQuiz = startQuiz;
    window.startSRSReviewSession = startSRSReviewSession;
    window.setQuizLessonMode = setQuizLessonMode;
    window.renderQuestion = renderQuestion;
    window.handleAnswer = handleAnswer;
    window.finishQuiz = finishQuiz;
    window.restartQuiz = restartQuiz;
    window.nextStageQuiz = nextStageQuiz;
    window.backToMenu = backToMenu;
    window.backToSections = backToSections;
    window.shuffle = shuffle;
}
