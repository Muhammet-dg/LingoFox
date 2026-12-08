// =========================================================================
// --- SCRAMBLE MODE CONTROLLER (CÜMLE YAPBOZU) ---
// =========================================================================

const scrambleState = {
    list: [],
    currentIndex: 0,
    selectedLevel: 'all',
    targetWords: [],
    placedTokens: [], // [{ id, text, origIdx }]
    bankTokens: [],   // [{ id, text, origIdx }]
    isChecked: false,
    isCorrect: false
};

/**
 * Cümle Yapbozu Modunu Başlatır
 */
function openScrambleMode(levelOverride = null) {
    if (typeof playSound === 'function') playSound('click');

    if (levelOverride !== null) {
        scrambleState.selectedLevel = levelOverride;
    }

    const levelSelect = document.getElementById("scrambleLevelFilter");
    if (levelSelect) {
        levelSelect.value = scrambleState.selectedLevel || 'all';
    }

    const baseSource = (typeof mockSentences !== 'undefined' && mockSentences.length > 0) 
        ? mockSentences 
        : [
            { id: "s1", english_sentence: "Good morning, how are you today?", turkish_translation: "Günaydın, bugün nasılsın?", difficulty_level: "A1" },
            { id: "s2", english_sentence: "I would like a cup of coffee, please.", turkish_translation: "Lütfen bir fincan kahve rica ediyorum.", difficulty_level: "A1" },
            { id: "s3", english_sentence: "Where is the nearest train station?", turkish_translation: "En yakın tren istasyonu nerede?", difficulty_level: "A1" },
            { id: "s4", english_sentence: "Learning a new language opens many doors in life.", turkish_translation: "Yeni bir dil öğrenmek hayatta birçok kapı açar.", difficulty_level: "B1" }
        ];

    const filtered = (scrambleState.selectedLevel && scrambleState.selectedLevel !== 'all')
        ? baseSource.filter(s => (s.difficulty_level || '').toUpperCase() === scrambleState.selectedLevel.toUpperCase())
        : baseSource;

    // Karışık cümle listesi
    scrambleState.list = [...(filtered.length > 0 ? filtered : baseSource)].sort(() => Math.random() - 0.5);
    scrambleState.currentIndex = 0;

    // Tamamlama ekranından tekrar oynandığında gizlenen alanları geri göster
    const slotWrap = document.querySelector(".scramble-answer-slot-wrap");
    const bankWrap = document.querySelector(".scramble-bank-section");
    if (slotWrap) slotWrap.style.display = "";
    if (bankWrap) bankWrap.style.display = "";

    switchView("active", "scrambleView");
    renderScrambleSentence();
}

function changeScrambleLevel(level) {
    openScrambleMode(level || 'all');
}

/**
 * Sıradaki cümleyi hazırlar ve kelimeleri karıştırır
 */
function renderScrambleSentence() {
    const current = scrambleState.list[scrambleState.currentIndex];
    if (!current) return;

    scrambleState.isChecked = false;
    scrambleState.isCorrect = false;

    // Header ve Sayaç
    const counterEl = document.getElementById("scrambleCounter");
    if (counterEl) {
        counterEl.innerText = `${scrambleState.currentIndex + 1} / ${scrambleState.list.length}`;
    }

    const levelTag = document.getElementById("scrambleLevelTag");
    if (levelTag) {
        levelTag.innerText = current.difficulty_level || 'A1';
    }

    // Hedef Türkçe Anlam
    const targetTr = document.getElementById("scrambleTargetTr");
    if (targetTr) {
        targetTr.innerText = current.turkish_translation;
    }

    // İlerleme Çubuğu
    const progEl = document.getElementById("scrambleProgressBar");
    if (progEl) {
        const percent = ((scrambleState.currentIndex) / scrambleState.list.length) * 100;
        progEl.style.width = `${percent}%`;
    }

    // Cümlenin kelimelerini temizle ve parçala
    const rawWords = current.english_sentence
        .trim()
        .replace(/[.,!?;:]/g, '')
        .split(/\s+/)
        .filter(w => w.length > 0);

    scrambleState.targetWords = rawWords;

    const KEEP_CAPITALIZED = new Set([
        "I", "I'm", "I've", "I'll", "I'd",
        "Alex", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
        "January", "February", "March", "April", "May", "June", "July", "August",
        "September", "October", "November", "December",
        "English", "Turkish", "London", "Istanbul", "Paris", "Europe", "Asia", "America"
    ]);

    // İlk kelimenin büyük harfle kopya vermesini engelle (özel isimler ve 'I' hariç)
    const tokens = rawWords.map((word, idx) => {
        const displayWord = (idx === 0 && !KEEP_CAPITALIZED.has(word))
            ? word.charAt(0).toLowerCase() + word.slice(1)
            : word;
        return {
            id: `tok_${idx}_` + Math.random().toString(36).substring(2, 7),
            text: displayWord,
            origIdx: idx
        };
    });

    // Kelimeleri karıştır (Kullanıcının dizmesi için)
    scrambleState.placedTokens = [];
    scrambleState.bankTokens = [...tokens].sort(() => Math.random() - 0.5);

    // Eğer şans eseri orijinal sırayla geldiyse ilk iki kelimeyi ters çevir
    if (scrambleState.bankTokens.length > 1) {
        const isIdentical = scrambleState.bankTokens.every((t, i) => t.text === rawWords[i]);
        if (isIdentical) {
            [scrambleState.bankTokens[0], scrambleState.bankTokens[1]] = [scrambleState.bankTokens[1], scrambleState.bankTokens[0]];
        }
    }

    // Buton durumlarını sıfırla
    const checkBtn = document.getElementById("scrambleCheckBtn");
    const nextBtn = document.getElementById("scrambleNextBtn");
    const feedbackBox = document.getElementById("scrambleFeedback");

    if (checkBtn) {
        checkBtn.style.display = "inline-flex";
        checkBtn.disabled = true;
    }
    if (nextBtn) nextBtn.style.display = "none";
    if (feedbackBox) {
        feedbackBox.style.display = "none";
        feedbackBox.innerHTML = "";
    }

    renderScrambleDOM();
}

/**
 * Cevap yuvasını ve kelime bankasını DOM'da günceller
 */
function renderScrambleDOM() {
    const answerSlot = document.getElementById("scrambleAnswerSlot");
    const wordBank = document.getElementById("scrambleWordBank");
    const checkBtn = document.getElementById("scrambleCheckBtn");

    if (!answerSlot || !wordBank) return;

    // 1. Cevap Yuvası (Placed Tokens)
    answerSlot.innerHTML = "";
    if (scrambleState.placedTokens.length === 0) {
        const placeholder = document.createElement("div");
        placeholder.className = "scramble-slot-placeholder";
        placeholder.innerText = "Kelimelere dokunarak cümleyi kur...";
        answerSlot.appendChild(placeholder);
    } else {
        scrambleState.placedTokens.forEach((token, index) => {
            const chip = document.createElement("button");
            chip.type = "button";
            chip.className = "scramble-chip placed";
            chip.innerText = token.text;
            if (!scrambleState.isChecked) {
                chip.onclick = () => onPlacedChipClicked(token);
            }
            answerSlot.appendChild(chip);
        });
    }

    // 2. Kelime Bankası (Bank Tokens)
    wordBank.innerHTML = "";
    scrambleState.bankTokens.forEach((token) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "scramble-chip in-bank";
        chip.innerText = token.text;
        if (!scrambleState.isChecked) {
            chip.onclick = () => onBankChipClicked(token);
        }
        wordBank.appendChild(chip);
    });

    // Kontrol ve Temizle butonlarını güncelle
    if (checkBtn && !scrambleState.isChecked) {
        checkBtn.disabled = (scrambleState.placedTokens.length === 0);
    }
    const resetBtn = document.getElementById("scrambleResetBtn");
    if (resetBtn) {
        resetBtn.style.display = (scrambleState.placedTokens.length > 0 && !scrambleState.isChecked) ? "inline-flex" : "none";
    }
}

/**
 * Bankadaki kelimeye tıklandığında: Cevap yuvasına taşır
 */
function onBankChipClicked(token) {
    if (scrambleState.isChecked) return;
    if (typeof playSound === 'function') playSound('click');

    scrambleState.bankTokens = scrambleState.bankTokens.filter(t => t.id !== token.id);
    scrambleState.placedTokens.push(token);

    renderScrambleDOM();
}

/**
 * Cevap yuvasındaki kelimeye tıklandığında: Bankaya geri bırakır
 */
function onPlacedChipClicked(token) {
    if (scrambleState.isChecked) return;
    if (typeof playSound === 'function') playSound('click');

    scrambleState.placedTokens = scrambleState.placedTokens.filter(t => t.id !== token.id);
    scrambleState.bankTokens.push(token);

    renderScrambleDOM();
}

/**
 * Tüm kelimeleri bankaya geri sıfırlar
 */
function resetScramble() {
    if (scrambleState.isChecked) return;
    if (typeof playSound === 'function') playSound('click');

    scrambleState.bankTokens.push(...scrambleState.placedTokens);
    scrambleState.placedTokens = [];

    renderScrambleDOM();
}

/**
 * Kullanıcının kurduğu cümleyi kontrol eder
 */
function checkScrambleAnswer() {
    if (scrambleState.isChecked || scrambleState.placedTokens.length === 0) return;

    const current = scrambleState.list[scrambleState.currentIndex];
    const userWords = scrambleState.placedTokens.map(t => t.text.toLowerCase());
    const targetWords = scrambleState.targetWords.map(w => w.toLowerCase());

    const isMatch = (userWords.length === targetWords.length) &&
                    userWords.every((w, i) => w === targetWords[i]);

    const answerSlot = document.getElementById("scrambleAnswerSlot");
    const checkBtn = document.getElementById("scrambleCheckBtn");
    const nextBtn = document.getElementById("scrambleNextBtn");
    const feedbackBox = document.getElementById("scrambleFeedback");

    // DOĞRU DİZİLİM
    if (isMatch) {
        scrambleState.isChecked = true;
        scrambleState.isCorrect = true;

        if (typeof playSound === 'function') playSound('correct');

        // Zümrüt yeşili parlama sınıfları
        const placedChips = document.querySelectorAll(".scramble-chip.placed");
        placedChips.forEach(chip => {
            chip.classList.add("chip-correct");
        });

        // Cümleyi otomatik seslendir
        setTimeout(() => {
            if (typeof pronounceSentence === 'function') {
                pronounceSentence(current.english_sentence, 1.0);
            }
        }, 300);

        // Görev & Streak & XP Güncelle
        if (typeof QuestService !== 'undefined') {
            QuestService.recordProgress('voice', 1);
            QuestService.addXP(15);
        }

        if (typeof StreakService !== 'undefined') {
            StreakService.recordActivity('voice', `Cümle Yapbozu (${current.difficulty_level || 'A1'})`);
        }

        // Geri bildirim & Buton geçişi
        if (checkBtn) checkBtn.style.display = "none";
        if (nextBtn) {
            nextBtn.style.display = "inline-flex";
            nextBtn.classList.add("spawn-in");
        }

        if (feedbackBox) {
            feedbackBox.style.display = "flex";
            feedbackBox.className = "scramble-feedback success";
            feedbackBox.innerHTML = `
                <div class="feedback-badge-xp">+15 XP ✨</div>
                <div class="feedback-text">
                    <strong>Harika!</strong> Doğru cümle: "<em>${current.english_sentence}</em>"
                </div>
            `;
        }
    } 
    // YANLIŞ DİZİLİM
    else {
        if (typeof playSound === 'function') playSound('incorrect');

        // Titreme animasyonu
        if (answerSlot) {
            answerSlot.classList.remove("error-shake");
            void answerSlot.offsetWidth; // Reflow
            answerSlot.classList.add("error-shake");
        }

        const placedChips = document.querySelectorAll(".scramble-chip.placed");
        placedChips.forEach(chip => {
            chip.classList.add("chip-incorrect");
        });

        // Hata Defterine kaydet
        if (typeof MistakeService !== 'undefined') {
            MistakeService.recordMistake(current.english_sentence, current.turkish_translation, 'scramble');
        }

        if (feedbackBox) {
            feedbackBox.style.display = "flex";
            feedbackBox.className = "scramble-feedback error";
            feedbackBox.innerHTML = `
                <div class="feedback-text">
                    ⚠️ Kelime sırası uyuşmadı. Kelimelere dokunarak sırayı düzeltebilirsin.
                </div>
            `;
        }

        // 600ms sonra kırmızı efekti kaldır, kullanıcı düzeltmeye devam edebilsin
        setTimeout(() => {
            placedChips.forEach(chip => chip.classList.remove("chip-incorrect"));
        }, 600);
    }
}

/**
 * Sonraki soruya geçer
 */
function nextScrambleSentence() {
    if (typeof playSound === 'function') playSound('click');

    scrambleState.currentIndex++;
    if (scrambleState.currentIndex < scrambleState.list.length) {
        renderScrambleSentence();
    } else {
        // Tüm cümleler bitti -> Sonuç ekranı
        finishScrambleMode();
    }
}

/**
 * Cümle Yapbozu modunu tamamlar
 */
function finishScrambleMode() {
    if (typeof playSound === 'function') playSound('correct');

    const answerSlot = document.getElementById("scrambleAnswerSlot");
    const wordBank = document.getElementById("scrambleWordBank");
    const slotWrap = document.querySelector(".scramble-answer-slot-wrap");
    const bankWrap = document.querySelector(".scramble-bank-section");
    const feedbackBox = document.getElementById("scrambleFeedback");
    const nextBtn = document.getElementById("scrambleNextBtn");

    if (answerSlot) answerSlot.innerHTML = "";
    if (wordBank) wordBank.innerHTML = "";
    if (slotWrap) slotWrap.style.display = "none";
    if (bankWrap) bankWrap.style.display = "none";
    if (nextBtn) nextBtn.style.display = "none";

    if (feedbackBox) {
        feedbackBox.style.display = "flex";
        feedbackBox.className = "scramble-feedback success celebration-card";
        feedbackBox.innerHTML = `
            <div style="font-size: 2.2rem; margin-bottom: 8px;">🎉</div>
            <h3 style="font-size: 1.3rem; font-weight: 800; color: #10b981; margin-bottom: 6px;">Tüm Cümleleri Başarıyla Tamamladın!</h3>
            <p style="color: var(--text-muted); font-size: 0.95rem; margin-bottom: 16px;">
                Cümle kurma refleksin gelişti ve kelime dizilimlerini ustaca kavradın.
            </p>
            <button class="btn btn-primary" onclick="openScrambleMode()" style="margin-right: 8px;">Tekrar Oyna</button>
            <button class="btn btn-secondary" onclick="backToMainMenu()">Ana Menüye Dön</button>
        `;
    }
}

/**
 * Mevcut cümlenin İngilizce telaffuzunu çalar (İpucu)
 */
function scramblePlayAudio() {
    const current = scrambleState.list[scrambleState.currentIndex];
    if (current && typeof pronounceSentence === 'function') {
        pronounceSentence(current.english_sentence, 1.0);
    }
}

/**
 * Ana menüye dönüş
 */
function exitScrambleToMenu() {
    if (typeof playSound === 'function') playSound('click');
    backToMainMenu();
}

// Global window nesnesine bağla
if (typeof window !== 'undefined') {
    window.scrambleState = scrambleState;
    window.openScrambleMode = openScrambleMode;
    window.changeScrambleLevel = changeScrambleLevel;
    window.resetScramble = resetScramble;
    window.checkScrambleAnswer = checkScrambleAnswer;
    window.nextScrambleSentence = nextScrambleSentence;
    window.scramblePlayAudio = scramblePlayAudio;
    window.exitScrambleToMenu = exitScrambleToMenu;
}
