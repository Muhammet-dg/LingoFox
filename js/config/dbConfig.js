// =========================================================================
// --- LINGOFOX DATABASE & ENVIRONMENT CONFIGURATION ---
// =========================================================================

/**
 * Veritabanı ve API anahtarlarının istemci tarafında yönetimi.
 * Anahtarlarınızı iki yöntemle girebilirsiniz:
 * 1. Doğrudan .env dosyasına yazarak (local web server / npx serve çalışırken otomatik okunur).
 * 2. Veya aşağıdaki değişkenlere doğrudan tırnaklar içerisine yazarak.
 */

const DB_CONFIG = {
    // Supabase URL (Örn: https://xyzcompany.supabase.co)
    SUPABASE_URL: "",
    
    // Supabase Anon Public Key (sb_publishable_... veya JWT)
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
 * Geliştirme ortamında (http://localhost...) .env dosyasını otomatik olarak okur
 */
async function autoLoadEnvFile() {
    try {
        // file:/// protokolünde tarayıcı güvenlik kısıtlaması nedeniyle fetch engellenebilir
        if (window.location.protocol === 'file:') {
            DB_CONFIG.SUPABASE_URL = DB_CONFIG.cleanUrl(DB_CONFIG.SUPABASE_URL);
            return DB_CONFIG;
        }

        const response = await fetch('/.env');
        if (response.ok) {
            const text = await response.text();
            const lines = text.split('\n');
            lines.forEach(line => {
                const trimmed = line.trim();
                if (trimmed && !trimmed.startsWith('#')) {
                    const eqIndex = trimmed.indexOf('=');
                    if (eqIndex > 0) {
                        const key = trimmed.substring(0, eqIndex).trim();
                        const val = trimmed.substring(eqIndex + 1).trim();
                        if (key === 'SUPABASE_URL' && val && !val.includes('your-project-id')) {
                            DB_CONFIG.SUPABASE_URL = DB_CONFIG.cleanUrl(val);
                        }
                        if (key === 'SUPABASE_ANON_KEY' && val && !val.includes('your-anon-key')) {
                            DB_CONFIG.SUPABASE_ANON_KEY = val;
                        }
                    }
                }
            });
            console.log("✓ LingoFox: .env yapılandırması başarıyla yüklendi.");
        }
    } catch (err) {
        console.warn("LingoFox: .env dosyası otomatik okunamadı, hazır yapılandırma ile devam ediliyor.");
    }

    DB_CONFIG.SUPABASE_URL = DB_CONFIG.cleanUrl(DB_CONFIG.SUPABASE_URL);
    return DB_CONFIG;
}

// Global Window nesnesine bağla
if (typeof window !== 'undefined') {
    window.DB_CONFIG = DB_CONFIG;
    window.autoLoadEnvFile = autoLoadEnvFile;
}
