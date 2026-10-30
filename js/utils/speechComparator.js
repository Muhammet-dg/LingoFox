// =========================================================================
// --- SPEECH COMPARATOR & STRING DIFFING ALGORITHM ---
// =========================================================================

        // --- 8.2 SPEECH COMPARATOR & DIFFING ALGORITHM ---
        class SpeechComparator {
            static normalizeWord(word) {
                return (word || "")
                    .toLowerCase()
                    .replace(/[.,/#!$%^&*;:{}=\-_`~()?"'’]/g, "")
                    .trim();
            }

            static tokenize(sentence) {
                return (sentence || "")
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

            static compareSentences(originalSentence, userInput) {
                const targetTokens = this.tokenize(originalSentence);
                const inputTokens = this.tokenize(userInput || "");

                const n = targetTokens.length;
                const m = inputTokens.length;

                if (n === 0) {
                    return { accuracyScore: 0, isCompleted: false, evaluatedWords: [], mistakeWords: [] };
                }

                // DP Matrisi (LCS)
                const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));

                for (let i = 1; i <= n; i++) {
                    for (let j = 1; j <= m; j++) {
                        const target = targetTokens[i - 1].clean;
                        const input = inputTokens[j - 1].clean;
                        const dist = this.levenshteinDistance(target, input);
                        const isMatch = target === input || (target.length > 3 && dist <= 1);

                        if (isMatch) {
                            dp[i][j] = dp[i - 1][j - 1] + 1;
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

                while (i > 0 || j > 0) {
                    if (i > 0 && j > 0) {
                        const target = targetTokens[i - 1].clean;
                        const input = inputTokens[j - 1].clean;
                        const dist = this.levenshteinDistance(target, input);
                        const isMatch = target === input || (target.length > 3 && dist <= 1);

                        if (isMatch) {
                            evaluatedWords.unshift({
                                original: targetTokens[i - 1].raw,
                                spoken: inputTokens[j - 1].raw,
                                status: 'correct'
                            });
                            i--;
                            j--;
                            continue;
                        }
                    }

                    if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
                        // Fazladan kelime
                        j--;
                    } else if (i > 0 && (j === 0 || dp[i][j - 1] < dp[i - 1][j])) {
                        // Atlanan veya yanlış telaffuz edilen kelime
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

                const correctCount = evaluatedWords.filter(w => w.status === 'correct').length;
                const accuracyScore = Math.round((correctCount / n) * 100);

                return {
                    accuracyScore,
                    isCompleted: accuracyScore >= 80,
                    evaluatedWords,
                    mistakeWords
                };
            }

            static renderDiffHTML(evaluatedWords) {
                return evaluatedWords.map(w => {
                    if (w.status === 'correct') {
                        return `<span class="word-tag correct">✓ ${w.original}</span>`;
                    } else {
                        return `<span class="word-tag incorrect" title="Hatalı veya atlandı">✗ ${w.original}</span>`;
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
