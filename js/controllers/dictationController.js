// =========================================================================
// --- DICTATION MODE CONTROLLER (LISTEN & WRITE) ---
// =========================================================================

        // --- 8.5 DICTATION MODE STATE & CONTROLLERS ---
        const dictationState = {
            list: [...mockSentences],
            currentIndex: 0,
            isWeakOnly: false,
            selectedLevel: 'all',
            currentSpeed: 1.0
        };

        function getFilteredDictationList(level, isWeakOnly) {
            const baseList = (level && level !== 'all')
                ? mockSentences.filter(s => (s.difficulty_level || '').toUpperCase() === level.toUpperCase())
                : [...mockSentences];
            if (!isWeakOnly) return baseList;
            return PracticeStorage.getWeakSentences(baseList, 'listening');
        }

        function openDictationMode(filterWeak = false, levelOverride = null) {
            playSound('click');
            dictationState.isWeakOnly = filterWeak;
            if (levelOverride !== null) {
                dictationState.selectedLevel = levelOverride;
            }

            const levelSelect = document.getElementById("dictationLevelFilter");
            if (levelSelect) {
                levelSelect.value = dictationState.selectedLevel || 'all';
            }

            if (filterWeak) {
                const weakList = getFilteredDictationList(dictationState.selectedLevel, true);
                if (weakList.length === 0) {
                    if (typeof NotificationService !== 'undefined' && NotificationService.showToast) {
                        NotificationService.showToast('Bu seviyede tekrarlanması gereken zayıf cümle bulunmuyor.', '🌟');
                    } else {
                        alert("Tebrikler! Dikte modunda zayıf veya tekrarlanması gereken cümleniz bulunmuyor.");
                    }
                    dictationState.isWeakOnly = false;
                    dictationState.list = getFilteredDictationList(dictationState.selectedLevel, false);
                } else {
                    dictationState.list = weakList;
                }
            } else {
                dictationState.list = getFilteredDictationList(dictationState.selectedLevel, false);
            }

            dictationState.currentIndex = 0;
            switchView("active", "dictationView");
            renderDictationSentence(true);
        }

        function changeDictationLevel(level) {
            dictationState.selectedLevel = level || 'all';
            openDictationMode(dictationState.isWeakOnly, dictationState.selectedLevel);
        }

        function toggleDictationWeakFilter() {
            openDictationMode(!dictationState.isWeakOnly, dictationState.selectedLevel);
        }

        function renderDictationSentence(autoPlay = false) {
            const current = dictationState.list[dictationState.currentIndex];
            if (!current) return;

            // UI Elemanları
            const levelTag = document.getElementById("dictationLevelTag");
            if (levelTag) levelTag.innerText = current.difficulty_level || 'A1';

            const counterEl = document.getElementById("dictationCounter");
            if (counterEl) counterEl.innerText = `Cümle ${dictationState.currentIndex + 1} / ${dictationState.list.length}`;
            
            // İlerleme Çubuğu Güncelleme
            const progressFill = document.getElementById("dictationProgressFill");
            if (progressFill && dictationState.list.length > 0) {
                const percent = Math.round(((dictationState.currentIndex + 1) / dictationState.list.length) * 100);
                progressFill.style.width = `${percent}%`;
            }

            // Önceki butonu ilk cümlede pasif
            const prevBtn = document.getElementById("dictationPrevBtn");
            if (prevBtn) {
                prevBtn.disabled = dictationState.currentIndex === 0;
            }

            const filterBtn = document.getElementById("dictationWeakFilterBtn");
            if (filterBtn) {
                filterBtn.innerText = dictationState.isWeakOnly ? "✓ Zayıf Cümleler (Aktif)" : "🎯 Zayıf Cümleler";
                filterBtn.style.background = dictationState.isWeakOnly ? "rgba(239, 68, 68, 0.25)" : "";
            }

            // Input ve İpucu Sıfırla
            const inputEl = document.getElementById("dictationInput");
            if (inputEl) {
                inputEl.value = "";
                inputEl.disabled = false;
            }
            
            const hintBox = document.getElementById("dictationHintBox");
            if (hintBox) {
                hintBox.style.display = "none";
                hintBox.innerText = `💡 Çeviri: ${current.turkish_translation}`;
            }

            // Sonuç kutusu gizle
            const resBox = document.getElementById("dictationResultBox");
            if (resBox) {
                resBox.style.display = "none";
                resBox.innerHTML = "";
            }

            // Otomatik odaklan
            setTimeout(() => {
                if (inputEl) inputEl.focus();
            }, 400);

            // İlk açılışta veya geçişte cümleyi seçilen hızda dinlet
            if (autoPlay) {
                setTimeout(() => {
                    dictationPlayAudio(dictationState.currentSpeed || 1.0);
                }, 450);
            }
        }

        function dictationPlayAudio(rate) {
            const playRate = (typeof rate === 'number') ? rate : (dictationState.currentSpeed || 1.0);
            const current = dictationState.list[dictationState.currentIndex];
            if (current) {
                pronounceSentence(current.english_sentence, playRate);
            }
        }

        function toggleDictationSpeedMenu(e) {
            if (e) {
                e.stopPropagation();
            }
            const menu = document.getElementById("dictationSpeedMenu");
            const btn = document.getElementById("dictationSpeedBtn");
            if (!menu) return;
            const isOpen = menu.classList.toggle("is-open");
            if (btn) {
                btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
            }
        }

        function selectDictationSpeed(speed, e) {
            if (e) {
                e.stopPropagation();
            }
            dictationState.currentSpeed = speed;

            // UI Label Güncelle (1.0x, 0.75x, 0.5x)
            const labelEl = document.getElementById("dictationSpeedLabel");
            if (labelEl) {
                labelEl.innerText = `${speed}x`;
            }

            // Aktif Sınıfı Güncelle
            const items = document.querySelectorAll(".speed-menu-item");
            items.forEach(item => {
                const s = parseFloat(item.getAttribute("data-speed"));
                if (Math.abs(s - speed) < 0.01) {
                    item.classList.add("active");
                } else {
                    item.classList.remove("active");
                }
            });

            // Menüyü Kapat
            const menu = document.getElementById("dictationSpeedMenu");
            if (menu) menu.classList.remove("is-open");
            const btn = document.getElementById("dictationSpeedBtn");
            if (btn) btn.setAttribute("aria-expanded", "false");

            // Seçilen hızda cümleyi anında dinlet
            dictationPlayAudio(speed);
        }

        // Dropdown dışına tıklandığında menüyü kapat
        if (typeof document !== 'undefined') {
            document.addEventListener("click", (e) => {
                const box = document.getElementById("dictationSpeedBox");
                if (box && !box.contains(e.target)) {
                    const menu = document.getElementById("dictationSpeedMenu");
                    if (menu && menu.classList.contains("is-open")) {
                        menu.classList.remove("is-open");
                        const btn = document.getElementById("dictationSpeedBtn");
                        if (btn) btn.setAttribute("aria-expanded", "false");
                    }
                }
            });
        }

        function toggleDictationHint() {
            const hintBox = document.getElementById("dictationHintBox");
            if (hintBox.style.display === "none") {
                hintBox.style.display = "block";
            } else {
                hintBox.style.display = "none";
            }
        }

        function dictationClearInput() {
            const inputEl = document.getElementById("dictationInput");
            inputEl.value = "";
            inputEl.focus();
        }

        function handleDictationKey(e) {
            if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                dictationCheck();
            }
        }

        function dictationCheck() {
            const current = dictationState.list[dictationState.currentIndex];
            if (!current) return;

            const inputVal = document.getElementById("dictationInput").value.trim();
            if (!inputVal) {
                if (typeof NotificationService !== 'undefined' && NotificationService.showToast) {
                    NotificationService.showToast('Lütfen duyduğunuz cümleyi kutuya yazın.', '✍️');
                }
                return;
            }

            const evalResult = SpeechComparator.compareSentences(current.english_sentence, inputVal, { mode: 'dictation' });

            // LocalStorage'a kaydet (DB ile otomatik senkronize olur)
            PracticeStorage.saveProgress({
                sentenceId: current.id,
                mode: 'listening',
                accuracyScore: evalResult.accuracyScore,
                mistakeWords: evalResult.mistakeWords,
                isCompleted: evalResult.isCompleted
            });

            // Veritabanı loglama (Varsa)
            if (typeof window !== 'undefined' && window.dbService && window.dbService.isReady()) {
                window.dbService.logPracticeAttempt({
                    sentenceId: current.id,
                    mode: 'listening',
                    userTranscript: inputVal,
                    accuracyScore: evalResult.accuracyScore,
                    evaluatedDiff: evalResult.evaluatedWords
                });
            }

            // Ses Efekti
            if (evalResult.isCompleted) {
                playSound('correct');
                if (typeof QuestService !== 'undefined') {
                    QuestService.recordProgress('voice', 1);
                }
            } else {
                playSound('incorrect');
                if (typeof MistakeService !== 'undefined') {
                    MistakeService.recordMistake(current.english_sentence, current.turkish_translation, 'dictation');
                }
            }

            // Sonuç Gösterimi
            const resBox = document.getElementById("dictationResultBox");
            resBox.style.display = "block";

            let scoreClass = 'score-fail';
            if (evalResult.accuracyScore >= 80) scoreClass = 'score-pass';
            else if (evalResult.accuracyScore >= 50) scoreClass = 'score-warn';

            resBox.innerHTML = `
                <div class="diff-score-row">
                    <span class="score-circle-tag ${scoreClass}">
                        ${evalResult.isCompleted ? '🎉 Harika!' : 'Tekrar Denemelisin'}
                    </span>
                    <span class="score-circle-tag ${scoreClass}">
                        Doğruluk: %${evalResult.accuracyScore}
                    </span>
                </div>
                <div style="font-size: 0.9rem; font-weight: 600; color: var(--text-muted); margin-bottom: 6px;">
                    Kelime Karşılaştırması:
                </div>
                <div class="word-diff-flow">
                    ${SpeechComparator.renderDiffHTML(evalResult.evaluatedWords)}
                </div>
                <div style="margin-top: 14px; padding-top: 12px; border-top: 1px dashed var(--border-color); font-size: 0.95rem; color: var(--text-main);">
                    <strong>Doğru Cümle:</strong> "${current.english_sentence}"<br>
                    <strong style="color: var(--text-muted);">Türkçe Çeviri:</strong> ${current.turkish_translation}
                </div>
            `;

            setTimeout(() => {
                resBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 100);
        }

        function dictationNext() {
            if (dictationState.currentIndex < dictationState.list.length - 1) {
                playSound('click');
                dictationState.currentIndex++;
                renderDictationSentence(true);
            } else {
                if (typeof NotificationService !== 'undefined' && NotificationService.showToast) {
                    NotificationService.showToast('Tebrikler! Dikte modundaki tüm cümleleri tamamladınız.', '🎉');
                }
            }
        }

        function dictationPrev() {
            if (dictationState.currentIndex > 0) {
                playSound('click');
                dictationState.currentIndex--;
                renderDictationSentence(true);
            }
        }


// Global Window & ES Module Export Compatibility
if (typeof window !== 'undefined') {
    window.dictationState = dictationState;
    window.openDictationMode = openDictationMode;
    window.changeDictationLevel = changeDictationLevel;
    window.toggleDictationWeakFilter = toggleDictationWeakFilter;
    window.renderDictationSentence = renderDictationSentence;
    window.dictationPlayAudio = dictationPlayAudio;
    window.toggleDictationHint = toggleDictationHint;
    window.dictationClearInput = dictationClearInput;
    window.handleDictationKey = handleDictationKey;
    window.dictationCheck = dictationCheck;
    window.dictationNext = dictationNext;
    window.dictationPrev = dictationPrev;
    window.toggleDictationSpeedMenu = toggleDictationSpeedMenu;
    window.selectDictationSpeed = selectDictationSpeed;
}
