// =========================================================================
// --- SPEECH COMPARATOR & STRING DIFFING ALGORITHM ---
// =========================================================================

        // --- 8.2 SPEECH COMPARATOR & DIFFING ALGORITHM ---
        class SpeechComparator {
            static CONTRACTIONS = {
                "i'm": "i am",
                "i've": "i have",
                "i'll": "i will",
                "i'd": "i would",
                "you're": "you are",
                "you've": "you have",
                "you'll": "you will",
                "you'd": "you would",
                "he's": "he is",
                "she's": "she is",
                "it's": "it is",
                "we're": "we are",
                "we've": "we have",
                "we'll": "we will",
                "they're": "they are",
                "they've": "they have",
                "they'll": "they will",
                "don't": "do not",
                "doesn't": "does not",
                "didn't": "did not",
                "can't": "cannot",
                "won't": "will not",
                "isn't": "is not",
                "aren't": "are not",
                "wasn't": "was not",
                "weren't": "were not",
                "haven't": "have not",
                "hasn't": "has not",
                "hadn't": "had not",
                "couldn't": "could not",
                "wouldn't": "would not",
                "shouldn't": "should not",
                "mustn't": "must not",
                "let's": "let us",
                "that's": "that is",
                "there's": "there is",
                "here's": "here is",
                "what's": "what is",
                "who's": "who is",
                "where's": "where is"
            };

            static escapeHtml(str) {
                return String(str || "")
                    .replace(/&/g, "&amp;")
                    .replace(/</g, "&lt;")
                    .replace(/>/g, "&gt;")
                    .replace(/"/g, "&quot;")
                    .replace(/'/g, "&#39;");
            }

            static expandContractions(sentence) {
                const normalized = String(sentence || "").replace(/[’‘`]/g, "'");
                return normalized
                    .split(/\s+/)
                    .map(token => {
                        const leading = (token.match(/^[^A-Za-z']+/) || [""])[0];
                        const trailing = (token.match(/[^A-Za-z']+$/) || [""])[0];
                        const core = token.slice(leading.length, token.length - trailing.length);
                        const lower = core.toLowerCase();
                        if (this.CONTRACTIONS[lower]) {
                            return leading + this.CONTRACTIONS[lower] + trailing;
                        }
                        return token;
                    })
                    .join(" ");
            }

            static normalizeWord(word) {
                return (word || "")
                    .toLowerCase()
                    .replace(/[.,/#!$%^&*;:{}=\-_`~()?"'’‘]/g, "")
                    .trim();
            }

            static tokenize(sentence) {
                return this.expandContractions(sentence || "")
                    .trim()
                    .split(/\s+/)
                    .map(w => ({
                        raw: w,
                        clean: this.normalizeWord(w)
                    }))
                    .filter(t => t.clean.length > 0);
            }

            static levenshteinDistance(s1, s2) {
                const len1 = s1.length;
                const len2 = s2.length;
                const dp = Array.from({ length: len1 + 1 }, () => Array(len2 + 1).fill(0));

                for (let i = 0; i <= len1; i++) dp[i][0] = i;
                for (let j = 0; j <= len2; j++) dp[0][j] = j;

                for (let i = 1; i <= len1; i++) {
                    for (let j = 1; j <= len2; j++) {
                        const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
                        dp[i][j] = Math.min(
                            dp[i - 1][j] + 1,
                            dp[i][j - 1] + 1,
                            dp[i - 1][j - 1] + cost
                        );
                    }
                }
                return dp[len1][len2];
            }

            static matchType(target, input, mode) {
                if (target === input) return 'correct';
                const dist = this.levenshteinDistance(target, input);
                if (mode === 'dictation') {
                    if (target.length > 3 && dist === 1) return 'typo';
                    return null;
                }
                // Speaking mode: mild STT tolerance only on longer words (>=5 chars)
                if (target.length >= 5 && dist === 1) return 'correct';
                return null;
            }

            static compareSentences(originalSentence, userInput, options = {}) {
                const mode = options && options.mode ? options.mode : 'speaking';
                const targetTokens = this.tokenize(originalSentence);
                const inputTokens = this.tokenize(userInput || "");

                const n = targetTokens.length;
                const m = inputTokens.length;

                if (n === 0) {
                    return { accuracyScore: 0, isCompleted: false, evaluatedWords: [], mistakeWords: [], extraWords: 0 };
                }

                // DP Matrisi (weighted LCS: exact match=2, typo=1)
                const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));

                for (let i = 1; i <= n; i++) {
                    for (let j = 1; j <= m; j++) {
                        const mType = this.matchType(targetTokens[i - 1].clean, inputTokens[j - 1].clean, mode);
                        if (mType) {
                            const gain = mType === 'correct' ? 2 : 1;
                            dp[i][j] = Math.max(dp[i - 1][j - 1] + gain, dp[i - 1][j], dp[i][j - 1]);
                        } else {
                            dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
                        }
                    }
                }

                // Backtracking
                let i = n;
                let j = m;
                const evaluatedWords = [];
                const mistakeWords = [];
                let extraWords = 0;

                while (i > 0 || j > 0) {
                    if (i > 0 && j > 0) {
                        const mType = this.matchType(targetTokens[i - 1].clean, inputTokens[j - 1].clean, mode);
                        const gain = mType === 'correct' ? 2 : (mType === 'typo' ? 1 : 0);

                        if (mType && dp[i][j] === dp[i - 1][j - 1] + gain) {
                            evaluatedWords.unshift({
                                original: targetTokens[i - 1].raw,
                                spoken: inputTokens[j - 1].raw,
                                status: mType
                            });
                            if (mType === 'typo') {
                                mistakeWords.unshift(targetTokens[i - 1].raw);
                            }
                            i--;
                            j--;
                            continue;
                        }
                    }

                    if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
                        // Fazladan girilen kelime
                        extraWords++;
                        j--;
                    } else if (i > 0 && (j === 0 || dp[i][j - 1] < dp[i - 1][j])) {
                        // Atlanan veya yanlış telaffuz/yazım edilen kelime
                        const missed = targetTokens[i - 1].raw;
                        evaluatedWords.unshift({
                            original: missed,
                            spoken: null,
                            status: 'incorrect'
                        });
                        mistakeWords.unshift(missed);
                        i--;
                    }
                }

                const weightedCorrect = evaluatedWords.reduce((sum, w) => {
                    if (w.status === 'correct') return sum + 1;
                    if (w.status === 'typo') return sum + 0.5;
                    return sum;
                }, 0);

                const denom = n + (extraWords * 0.5);
                const accuracyScore = Math.max(0, Math.min(100, Math.round((weightedCorrect / denom) * 100)));

                return {
                    accuracyScore,
                    isCompleted: accuracyScore >= 80,
                    evaluatedWords,
                    mistakeWords,
                    extraWords
                };
            }

            static renderDiffHTML(evaluatedWords) {
                return (evaluatedWords || []).map(w => {
                    const safeOrig = this.escapeHtml(w.original);
                    const safeSpoken = this.escapeHtml(w.spoken || "");
                    if (w.status === 'correct') {
                        return `<span class="word-tag correct">✓ ${safeOrig}</span>`;
                    } else if (w.status === 'typo') {
                        return `<span class="word-tag typo" title="Yazım hatası (yazılan: ${safeSpoken})">~ ${safeOrig}</span>`;
                    } else {
                        return `<span class="word-tag incorrect" title="Hatalı veya atlandı">✗ ${safeOrig}</span>`;
                    }
                }).join(" ");
            }
        }


// Global Window & ES Module Export Compatibility
if (typeof window !== 'undefined') {
    window.SpeechComparator = SpeechComparator;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SpeechComparator };
}
