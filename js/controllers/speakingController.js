// =========================================================================
// --- SPEAKING & PRONUNCIATION CONTROLLER (READ & SPEAK) ---
// =========================================================================

        // --- 8.6 SPEAKING & PRONUNCIATION MODE STATE & CONTROLLERS ---
        const speakingState = {
            list: [...mockSentences],
            currentIndex: 0,
            isWeakOnly: false,
            selectedLevel: 'all',
            isRecording: false,
            recognition: null
        };

        function getFilteredSpeakingList(level, isWeakOnly) {
            const baseList = (level && level !== 'all')
                ? mockSentences.filter(s => (s.difficulty_level || '').toUpperCase() === level.toUpperCase())
                : [...mockSentences];
            if (!isWeakOnly) return baseList;
            return PracticeStorage.getWeakSentences(baseList, 'speaking');
        }

        function openSpeakingMode(filterWeak = false, levelOverride = null) {
            playSound('click');
            speakingState.isWeakOnly = filterWeak;
            if (levelOverride !== null) {
                speakingState.selectedLevel = levelOverride;
            }

            const levelSelect = document.getElementById("speakingLevelFilter");
            if (levelSelect) {
                levelSelect.value = speakingState.selectedLevel || 'all';
            }

            if (filterWeak) {
                const weakList = getFilteredSpeakingList(speakingState.selectedLevel, true);
                if (weakList.length === 0) {
                    if (typeof NotificationService !== 'undefined' && NotificationService.showToast) {
                        NotificationService.showToast('Bu seviyede tekrarlanması gereken zayıf cümle bulunmuyor.', '🌟');
                    } else {
                        alert("Tebrikler! Telaffuz modunda zayıf veya tekrarlanması gereken cümleniz bulunmuyor.");
                    }
                    speakingState.isWeakOnly = false;
                    speakingState.list = getFilteredSpeakingList(speakingState.selectedLevel, false);
                } else {
                    speakingState.list = weakList;
                }
            } else {
                speakingState.list = getFilteredSpeakingList(speakingState.selectedLevel, false);
            }

            speakingState.currentIndex = 0;
            switchView("active", "speakingView");
            renderSpeakingSentence();
        }

        function changeSpeakingLevel(level) {
            speakingState.selectedLevel = level || 'all';
            openSpeakingMode(speakingState.isWeakOnly, speakingState.selectedLevel);
        }

        function toggleSpeakingWeakFilter() {
            openSpeakingMode(!speakingState.isWeakOnly, speakingState.selectedLevel);
        }

        function renderSpeakingSentence() {
            const current = speakingState.list[speakingState.currentIndex];
            if (!current) return;

            document.getElementById("speakingLevelTag").innerText = current.difficulty_level || 'A1';
            document.getElementById("speakingCounter").innerText = `Cümle ${speakingState.currentIndex + 1} / ${speakingState.list.length}`;

            const filterBtn = document.getElementById("speakingWeakFilterBtn");
            if (filterBtn) {
                filterBtn.innerText = speakingState.isWeakOnly ? "✓ Zayıf Cümleler (Aktif)" : "🎯 Zayıf Cümleler";
                filterBtn.style.background = speakingState.isWeakOnly ? "rgba(239, 68, 68, 0.25)" : "";
            }

            document.getElementById("speakingTargetEnglish").innerText = current.english_sentence;
            document.getElementById("speakingTargetTurkish").innerText = current.turkish_translation;

            // L1 Türkçe Telaffuz Koçu önizleme ipucu
            const coachPreviewEl = document.getElementById("speakingCoachPreview");
            if (coachPreviewEl) {
                if (typeof L1CoachService !== 'undefined') {
                    const previewTips = L1CoachService.analyzePronunciation([], current.english_sentence);
                    coachPreviewEl.innerHTML = L1CoachService.renderPronunciationTipsHTML(previewTips, true);
                    coachPreviewEl.style.display = previewTips.length > 0 ? "block" : "none";
                } else {
                    coachPreviewEl.innerHTML = "";
                    coachPreviewEl.style.display = "none";
                }
            }

            // Mikrofon durumunu sıfırla
            speakingStopRecord();
            document.getElementById("speakingMicStatus").innerText = "Mikrofona tıklayın ve yukarıdaki cümleyi İngilizce okuyun.";
            document.getElementById("speakingLiveTranscript").innerText = "";

            // Sonuç kutusunu gizle
            const resBox = document.getElementById("speakingResultBox");
            resBox.style.display = "none";
            resBox.innerHTML = "";
        }

        function speakingPlayTarget(rate = 1.0) {
            const current = speakingState.list[speakingState.currentIndex];
            if (current) {
                pronounceSentence(current.english_sentence, rate);
            }
        }

        function speakingToggleRecord() {
            if (speakingState.isRecording) {
                speakingStopRecord();
            } else {
                speakingStartRecord();
            }
        }

        function speakingStartRecord() {
            const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SpeechRec) {
                if (typeof NotificationService !== 'undefined' && NotificationService.showToast) {
                    NotificationService.showToast("Tarayıcınız Web Speech (Ses Tanıma) API'sini desteklemiyor. Chrome veya Edge kullanın.", '🎤');
                }
                return;
            }

            try {
                speakingState.recognition = new SpeechRec();
                speakingState.recognition.lang = 'en-US';
                speakingState.recognition.interimResults = true;
                speakingState.recognition.continuous = false;

                const micBtn = document.getElementById("speakingMicBtn");
                const micStatus = document.getElementById("speakingMicStatus");
                const liveEl = document.getElementById("speakingLiveTranscript");

                speakingState.recognition.onstart = () => {
                    speakingState.isRecording = true;
                    micBtn.classList.add("recording");
                    micStatus.innerText = "Dinleniyor... Lütfen cümleyi net bir şekilde okuyun.";
                    liveEl.innerText = "";
                };

                speakingState.recognition.onresult = (event) => {
                    let interimTranscript = '';
                    let finalTranscript = '';

                    for (let i = event.resultIndex; i < event.results.length; ++i) {
                        const transcriptPart = event.results[i][0].transcript;
                        if (event.results[i].isFinal) {
                            finalTranscript += transcriptPart;
                        } else {
                            interimTranscript += transcriptPart;
                        }
                    }

                    liveEl.innerText = finalTranscript || interimTranscript;

                    if (finalTranscript) {
                        speakingEvaluate(finalTranscript);
                    }
                };

                speakingState.recognition.onerror = (event) => {
                    console.error("Speech Recognition Error:", event.error);
                    micStatus.innerText = `Mikrofon uyarısı: ${event.error === 'not-allowed' ? 'Mikrofon izni verilmedi.' : event.error}`;
                    speakingStopRecord();
                };

                speakingState.recognition.onend = () => {
                    speakingStopRecord();
                };

                speakingState.recognition.start();
            } catch (err) {
                console.error("Failed to start speech recognition:", err);
                speakingStopRecord();
            }
        }

        function speakingStopRecord() {
            if (speakingState.recognition) {
                try {
                    speakingState.recognition.stop();
                } catch (e) {}
            }
            speakingState.isRecording = false;
            const micBtn = document.getElementById("speakingMicBtn");
            if (micBtn) micBtn.classList.remove("recording");
        }

        function speakingResetCurrent() {
            renderSpeakingSentence();
        }

        function speakingEvaluate(spokenText) {
            const current = speakingState.list[speakingState.currentIndex];
            if (!current) return;

            const micStatus = document.getElementById("speakingMicStatus");
            micStatus.innerText = "Telaffuz analiz edildi!";

            const evalResult = SpeechComparator.compareSentences(current.english_sentence, spokenText, { mode: 'speaking' });

            // Inline highlight target sentence (Zero Layout Shift EdTech UX)
            const targetEnglishEl = document.getElementById("speakingTargetEnglish");
            if (targetEnglishEl && evalResult.evaluatedWords.length > 0) {
                targetEnglishEl.innerHTML = evalResult.evaluatedWords.map(w => {
                    if (w.status === 'correct') {
                        return `<span style="color: var(--correct); background: var(--correct-light); padding: 2px 6px; border-radius: 6px; border-bottom: 2px solid var(--correct);">${w.original}</span>`;
                    } else {
                        return `<span style="color: var(--incorrect); background: var(--incorrect-light); padding: 2px 6px; border-radius: 6px; text-decoration: underline wavy var(--incorrect); text-underline-offset: 4px;">${w.original}</span>`;
                    }
                }).join(" ");
            }

            // LocalStorage'a kaydet (DB ile otomatik senkronize olur)
            PracticeStorage.saveProgress({
                sentenceId: current.id,
                mode: 'speaking',
                accuracyScore: evalResult.accuracyScore,
                mistakeWords: evalResult.mistakeWords,
                isCompleted: evalResult.isCompleted
            });

            // Veritabanı loglama (Varsa)
            if (typeof window !== 'undefined' && window.dbService && window.dbService.isReady()) {
                window.dbService.logPracticeAttempt({
                    sentenceId: current.id,
                    mode: 'speaking',
                    userTranscript: spokenText,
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
                    MistakeService.recordMistake(current.english_sentence, current.turkish_translation, 'speaking');
                }
            }

            // Sonuç Kutusu
            const resBox = document.getElementById("speakingResultBox");
            resBox.style.display = "block";

            let scoreClass = 'score-fail';
            if (evalResult.accuracyScore >= 80) scoreClass = 'score-pass';
            else if (evalResult.accuracyScore >= 50) scoreClass = 'score-warn';

            const coachTipsHtml = (typeof L1CoachService !== 'undefined')
                ? L1CoachService.renderPronunciationTipsHTML(
                    L1CoachService.analyzePronunciation(evalResult.evaluatedWords, current.english_sentence),
                    false
                )
                : "";

            resBox.innerHTML = `
                <div class="diff-score-row">
                    <span class="score-circle-tag ${scoreClass}">
                        ${evalResult.isCompleted ? '🌟 Başarılı Telaffuz!' : 'Biraz Daha Pratik Yapmalısın'}
                    </span>
                    <span class="score-circle-tag ${scoreClass}">
                        Doğruluk: %${evalResult.accuracyScore}
                    </span>
                </div>
                <div style="font-size: 0.88rem; font-weight: 600; color: var(--text-muted); margin-bottom: 6px;">
                    Kelime Karşılaştırması:
                </div>
                <div class="word-diff-flow">
                    ${SpeechComparator.renderDiffHTML(evalResult.evaluatedWords)}
                </div>
                <div style="margin-top: 14px; padding-top: 12px; border-top: 1px dashed var(--border-color); font-size: 0.95rem; color: var(--text-muted);">
                    <strong>Algılanan Telaffuz:</strong> "${SpeechComparator.escapeHtml(spokenText)}"
                </div>
                ${coachTipsHtml}
            `;
        }

        function speakingNext() {
            if (speakingState.currentIndex < speakingState.list.length - 1) {
                playSound('click');
                speakingState.currentIndex++;
                renderSpeakingSentence();
            } else {
                if (typeof NotificationService !== 'undefined' && NotificationService.showToast) {
                    NotificationService.showToast('Tebrikler! Telaffuz modundaki tüm cümleleri tamamladınız.', '🎉');
                }
            }
        }

        function speakingPrev() {
            if (speakingState.currentIndex > 0) {
                playSound('click');
                speakingState.currentIndex--;
                renderSpeakingSentence();
            }
        }

        // Initialize particles & ripple event listener on load

// Global Window & ES Module Export Compatibility
if (typeof window !== 'undefined') {
    window.speakingState = speakingState;
    window.openSpeakingMode = openSpeakingMode;
    window.changeSpeakingLevel = changeSpeakingLevel;
    window.toggleSpeakingWeakFilter = toggleSpeakingWeakFilter;
    window.renderSpeakingSentence = renderSpeakingSentence;
    window.speakingPlayTarget = speakingPlayTarget;
    window.speakingToggleRecord = speakingToggleRecord;
    window.speakingStartRecord = speakingStartRecord;
    window.speakingStopRecord = speakingStopRecord;
    window.speakingResetCurrent = speakingResetCurrent;
    window.speakingEvaluate = speakingEvaluate;
    window.speakingNext = speakingNext;
    window.speakingPrev = speakingPrev;
}
