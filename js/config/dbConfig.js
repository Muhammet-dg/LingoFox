// =========================================================================
// --- LINGOFOX DATABASE & ENVIRONMENT CONFIGURATION ---
// =========================================================================

/**
 * Veritabanı ve API anahtarlarının ortam değişkenlerinden (environment variables) yönetimi.
 * Kurulum için proje kök dizinindeki `.env.example` dosyasını `.env` olarak kopyalayıp
 * kendi Supabase bilgilerinizi girin (yerel web sunucusu çalışırken otomatik okunur).
 * İsteğe bağlı olarak üretim ortamında `window.__LINGOFOX_ENV__` üzerinden de enjekte edilebilir.
 */

const DB_CONFIG = {
    // Supabase URL (.env dosyasından veya window.__LINGOFOX_ENV__ üzerinden yüklenir)
    SUPABASE_URL: "",

    // Supabase Anon Public Key (.env dosyasından veya window.__LINGOFOX_ENV__ üzerinden yüklenir)
    SUPABASE_ANON_KEY: "",

    // URL formatını otomatik düzelt (Sonundaki /rest/v1 veya fazladan slash'leri temizler)
    cleanUrl: function(url) {
        if (!url) return '';
        return url.trim().replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
    },

    // Anonim kullanıcı kimliği (Oturum açmamış kullanıcılar için LocalStorage tabanlı sabit UUID)
    getAnonymousUserId: function() {
        let anonId = localStorage.getItem('lingofox_anon_user_id');
        if (!anonId) {
            anonId = 'anon_' + Math.random().toString(36).substring(2, 11) + '_' + Date.now();
            localStorage.setItem('lingofox_anon_user_id', anonId);
        }
        return anonId;
    }
};

/**
 * Ortam değişkenlerindeki değerlerin yer tutucu (placeholder) olup olmadığını kontrol eder
 */
function isPlaceholderValue(val) {
    if (!val) return true;
    const lower = val.toLowerCase();
    return (
        lower.includes('your-project-id') ||
        lower.includes('your-anon-key') ||
        lower.includes('your-supabase-anon-key') ||
        lower.endsWith('...')
    );
}

/**
 * Geliştirme ortamında (http://localhost...) .env dosyasını veya
 * tanımlıysa window.__LINGOFOX_ENV__ nesnesini otomatik olarak okur
 */
async function autoLoadEnvFile() {
    // 1. Öncelikle runtime'da enjekte edilmiş ortam değişkenleri varsa oku
    if (typeof window !== 'undefined' && window.__LINGOFOX_ENV__) {
        const env = window.__LINGOFOX_ENV__;
        if (env.SUPABASE_URL && !isPlaceholderValue(env.SUPABASE_URL)) {
            DB_CONFIG.SUPABASE_URL = DB_CONFIG.cleanUrl(env.SUPABASE_URL);
        }
        if (env.SUPABASE_ANON_KEY && !isPlaceholderValue(env.SUPABASE_ANON_KEY)) {
            DB_CONFIG.SUPABASE_ANON_KEY = env.SUPABASE_ANON_KEY.trim();
        }
    }

    try {
        // Güvenlik: .env dosyası yalnızca yerel geliştirme sunucusunda (localhost / 127.0.0.1) okunur.
        // Canlı/üretim ortamlarında tarayıcıdan ./.env isteği yapılmaz (window.__LINGOFOX_ENV__ kullanılmalıdır).
        const host = (typeof window !== 'undefined' && window.location) ? window.location.hostname : '';
        const protocol = (typeof window !== 'undefined' && window.location) ? window.location.protocol : '';
        const isLocalDev = protocol !== 'file:' && (host === 'localhost' || host === '127.0.0.1' || host === '[::1]');

        if (!isLocalDev) {
            DB_CONFIG.SUPABASE_URL = DB_CONFIG.cleanUrl(DB_CONFIG.SUPABASE_URL);
            return DB_CONFIG;
        }

        const response = await fetch('./.env', { cache: 'no-store' });
        if (response.ok) {
            const text = await response.text();
            const lines = text.split('\n');
            lines.forEach(line => {
                const trimmed = line.trim();
                if (trimmed && !trimmed.startsWith('#')) {
                    const eqIndex = trimmed.indexOf('=');
                    if (eqIndex > 0) {
                        const key = trimmed.substring(0, eqIndex).trim();
                        const val = trimmed.substring(eqIndex + 1).trim().replace(/^(['"])(.*)\1$/, '$2');
                        if (key === 'SUPABASE_URL' && !isPlaceholderValue(val)) {
                            DB_CONFIG.SUPABASE_URL = DB_CONFIG.cleanUrl(val);
                        }
                        if (key === 'SUPABASE_ANON_KEY' && !isPlaceholderValue(val)) {
                            DB_CONFIG.SUPABASE_ANON_KEY = val;
                        }
                    }
                }
            });
            console.log("✓ LingoFox: .env yapılandırması başarıyla yüklendi.");
        }
    } catch (err) {
        console.warn("LingoFox: .env dosyası otomatik okunamadı, çevrimdışı (LocalStorage) veya mevcut yapılandırma ile devam ediliyor.");
    }

    DB_CONFIG.SUPABASE_URL = DB_CONFIG.cleanUrl(DB_CONFIG.SUPABASE_URL);
    return DB_CONFIG;
}

// Global Window nesnesine bağla
if (typeof window !== 'undefined') {
    window.DB_CONFIG = DB_CONFIG;
    window.autoLoadEnvFile = autoLoadEnvFile;
}
