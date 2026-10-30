// =========================================================================
// --- AUDIO SERVICE (WEB AUDIO SYNTHESIZER, TTS & STT) ---
// =========================================================================

// --- WEB AUDIO SYNTHESIZER (SOUND EFFECTS) ---
let audioCtx = null;
let soundEnabled = localStorage.getItem("soundEnabled") !== "false";

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
}

function playSound(type) {
    if (!soundEnabled) return;
    try {
        initAudio();
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        const now = audioCtx.currentTime;

        if (type === 'correct') {
            // Happy cheerful high dual-tone
            const osc1 = audioCtx.createOscillator();
            const osc2 = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            osc1.type = 'sine';
            osc2.type = 'sine';

            osc1.frequency.setValueAtTime(587.33, now); // D5
            osc1.frequency.setValueAtTime(880, now + 0.1); // A5
            osc2.frequency.setValueAtTime(880, now);
            osc2.frequency.setValueAtTime(1174.66, now + 0.1); // D6

            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

            osc1.connect(gain);
            osc2.connect(gain);
            gain.connect(audioCtx.destination);

            osc1.start(now);
            osc2.start(now);
            osc1.stop(now + 0.35);
            osc2.stop(now + 0.35);
        } else if (type === 'incorrect') {
            // Gentle low downward "wrong" blip
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(260, now);
            osc.frequency.exponentialRampToValueAtTime(130, now + 0.25);

            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

            osc.connect(gain);
            gain.connect(audioCtx.destination);

            osc.start(now);
            osc.stop(now + 0.25);
        } else if (type === 'click') {
            // Soft subtle tick for UI
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(1200, now);

            gain.gain.setValueAtTime(0.04, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

            osc.connect(gain);
            gain.connect(audioCtx.destination);

            osc.start(now);
            osc.stop(now + 0.05);
        } else if (type === 'star') {
            // Sparkling star pop sound
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(783.99, now); // G5
            osc.frequency.exponentialRampToValueAtTime(1567.98, now + 0.18); // G6
            gain.gain.setValueAtTime(0.14, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(now);
            osc.stop(now + 0.22);
        } else if (type === 'unlock' || type === 'fanfare') {
            // Triumphant arpeggio for stage unlock / celebration
            const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
            notes.forEach((freq, idx) => {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = 'triangle';
                const t = now + idx * 0.08;
                osc.frequency.setValueAtTime(freq, t);
                gain.gain.setValueAtTime(0.14, t);
                gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start(t);
                osc.stop(t + 0.35);
            });
        }
    } catch (e) {
        console.warn("Audio Context playback error:", e);
    }
}

// --- TEXT-TO-SPEECH (TTS) HELPERS ---
function pronounceWord(word) {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(word);
        utterance.lang = 'en-US';
        utterance.rate = 0.85;
        window.speechSynthesis.speak(utterance);
    } else {
        console.warn("Speech Synthesis is not supported in this browser.");
    }
}

function pronounceSentence(text, rate = 1.0) {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        utterance.rate = rate; // 1.0 (Normal) veya 0.75 (Yavaş)
        window.speechSynthesis.speak(utterance);
    } else {
        console.warn("Speech Synthesis is not supported in this browser.");
    }
}

// Global Window & ES Module Export Compatibility
if (typeof window !== 'undefined') {
    window.playSound = playSound;
    window.pronounceWord = pronounceWord;
    window.pronounceSentence = pronounceSentence;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { playSound, pronounceWord, pronounceSentence };
}
