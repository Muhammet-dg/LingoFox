// =========================================================================
// --- MOCK SENTENCES FOR DICTATION & SPEAKING MODES ---
// =========================================================================


        // --- 8.1 MOCK SENTENCES DATA (A1 - B1 LEVEL) ---
        const mockSentences = [
            {
                id: "sent_a1_1",
                english_sentence: "Good morning, how are you today?",
                turkish_translation: "Günaydın, bugün nasılsın?",
                difficulty_level: "A1"
            },
            {
                id: "sent_a1_2",
                english_sentence: "I would like a cup of coffee, please.",
                turkish_translation: "Lütfen bir fincan kahve rica ediyorum.",
                difficulty_level: "A1"
            },
            {
                id: "sent_a1_3",
                english_sentence: "Where is the nearest train station?",
                turkish_translation: "En yakın tren istasyonu nerede?",
                difficulty_level: "A1"
            },
            {
                id: "sent_a1_4",
                english_sentence: "Nice to meet you, my name is Alex.",
                turkish_translation: "Tanıştığımıza memnun oldum, benim adım Alex.",
                difficulty_level: "A1"
            },
            {
                id: "sent_a2_1",
                english_sentence: "She loves reading books in the quiet library.",
                turkish_translation: "Sessiz kütüphanede kitap okumayı çok sever.",
                difficulty_level: "A2"
            },
            {
                id: "sent_a2_2",
                english_sentence: "We went to the beach last weekend and had great fun.",
                turkish_translation: "Geçen hafta sonu sahile gittik ve çok eğlendik.",
                difficulty_level: "A2"
            },
            {
                id: "sent_a2_3",
                english_sentence: "Can you help me carry these heavy bags?",
                turkish_translation: "Bu ağır çantaları taşımama yardım edebilir misin?",
                difficulty_level: "A2"
            },
            {
                id: "sent_b1_1",
                english_sentence: "Learning a new language opens many doors in life.",
                turkish_translation: "Yeni bir dil öğrenmek hayatta birçok kapı açar.",
                difficulty_level: "B1"
            },
            {
                id: "sent_b1_2",
                english_sentence: "He decided to travel around the world after graduating.",
                turkish_translation: "Mezun olduktan sonra dünyayı dolaşmaya karar verdi.",
                difficulty_level: "B1"
            },
            {
                id: "sent_b1_3",
                english_sentence: "If it rains tomorrow, we will stay at home.",
                turkish_translation: "Yarın yağmur yağarsa evde kalacağız.",
                difficulty_level: "B1"
            }
        ];


// Global Window & ES Module Export Compatibility
if (typeof window !== 'undefined') {
    window.mockSentences = mockSentences;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { mockSentences };
}
