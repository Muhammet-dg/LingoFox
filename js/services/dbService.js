// =========================================================================
// --- LINGOFOX DATABASE SERVICE (SUPABASE / POSTGRESQL CONNECTOR) ---
// =========================================================================

class DatabaseService {
    constructor() {
        this.client = null;
        this.isConnected = false;
        this.userId = null;
    }

    /**
     * Veritabanı istemcisini başlatır
     */
    async init() {
        try {
            await autoLoadEnvFile();

            if (!DB_CONFIG.SUPABASE_URL || !DB_CONFIG.SUPABASE_ANON_KEY) {
                console.info("LingoFox DB: Supabase anahtarları henüz girilmemiş. Uygulama LocalStorage (Çevrimdışı Mod) ile çalışıyor.");
                return false;
            }

            if (typeof window.supabase === 'undefined') {
                console.warn("LingoFox DB: Supabase kütüphanesi yüklenemedi. İnternet bağlantınızı kontrol edin.");
                return false;
            }

            // Supabase Client Oluştur
            this.client = window.supabase.createClient(DB_CONFIG.SUPABASE_URL, DB_CONFIG.SUPABASE_ANON_KEY);
            this.userId = DB_CONFIG.getAnonymousUserId();
            this.isConnected = true;
            console.log("🚀 LingoFox DB: Supabase (PostgreSQL) veritabanına başarıyla bağlanıldı!");
            return true;
        } catch (error) {
            console.error("LingoFox DB Bağlantı Hatası:", error);
            this.isConnected = false;
            return false;
        }
    }

    /**
     * Veritabanının aktif olup olmadığını kontrol eder
     */
    isReady() {
        return this.isConnected && this.client !== null;
    }

    /**
     * Kullanıcı ilerlemesini buluta (user_progress tablosuna) upsert (ekle/güncelle) eder
     */
    async syncProgress({ sentenceId, mode, accuracyScore, mistakeWords, isCompleted }) {
        if (!this.isReady()) return null;

        try {
            const payload = {
                sentence_id: sentenceId,
                mode: mode,
                accuracy_score: accuracyScore,
                mistake_words: mistakeWords || [],
                is_completed: isCompleted,
                last_practiced_at: new Date().toISOString()
            };

            const { data, error } = await this.client
                .from('user_progress')
                .upsert(payload, { onConflict: 'sentence_id,mode' })
                .select();

            if (error) {
                console.warn("DB İlerleme Senkronizasyon Hatası:", error.message);
                return null;
            }
            return data;
        } catch (err) {
            console.warn("DB Senkronizasyon İstisnası:", err);
            return null;
        }
    }

    /**
     * Buluttaki kullanıcı ilerlemesini çeker
     */
    async fetchUserProgress() {
        if (!this.isReady()) return null;

        try {
            const { data, error } = await this.client
                .from('user_progress')
                .select('*');

            if (error) {
                console.warn("DB Veri Çekme Hatası:", error.message);
                return null;
            }
            return data;
        } catch (err) {
            console.warn("DB Veri Çekme İstisnası:", err);
            return null;
        }
    }

    /**
     * Yapılan her telaffuz veya dikte denemesini detaylı log olarak kaydeder
     */
    async logPracticeAttempt({ sentenceId, mode, userTranscript, accuracyScore, evaluatedDiff }) {
        if (!this.isReady()) return null;

        try {
            const { data, error } = await this.client
                .from('practice_logs')
                .insert([{
                    sentence_id: sentenceId,
                    mode: mode,
                    user_transcript: userTranscript,
                    accuracy_score: accuracyScore,
                    evaluated_diff: evaluatedDiff || []
                }]);

            if (error) {
                console.warn("DB Log Kayıt Hatası:", error.message);
            }
            return data;
        } catch (err) {
            console.warn("DB Log İstisnası:", err);
            return null;
        }
    }

    /**
     * Cümleler tablosundan canlı verileri çeker (Mock verilerin yerine dinamik cümle listesi)
     */
    async fetchSentences(level = null) {
        if (!this.isReady()) return null;

        try {
            let query = this.client.from('sentences').select('*');
            if (level && level !== 'all') {
                query = query.eq('difficulty_level', level.toUpperCase());
            }
            const { data, error } = await query;
            if (error) throw error;
            return data;
        } catch (err) {
            console.warn("Cümleler DB'den çekilemedi, yerel liste kullanılacak:", err.message);
            return null;
        }
    }
}

// Singleton Örneği Oluştur
const dbService = new DatabaseService();

// Sayfa yüklendiğinde otomatik başlat
if (typeof window !== 'undefined') {
    window.dbService = dbService;
    window.addEventListener('DOMContentLoaded', () => {
        dbService.init();
    });
}
