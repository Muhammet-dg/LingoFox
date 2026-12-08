-- =============================================================================
-- LingoFox Relational Database Schema (PostgreSQL / Supabase)
-- =============================================================================
-- Bu SQL kodlarını Supabase Dashboard -> SQL Editor sekmesine yapıştırıp
-- "RUN" butonuna basarak tablolarınızı ve indexlerinizi saniyeler içinde oluşturabilirsiniz.

-- 1. Cümleler Tablosu (Sentences)
CREATE TABLE IF NOT EXISTS public.sentences (
    id TEXT PRIMARY KEY,
    english_sentence TEXT NOT NULL,
    turkish_translation TEXT NOT NULL,
    difficulty_level VARCHAR(10) NOT NULL CHECK (difficulty_level IN ('A1', 'A2', 'B1', 'B2', 'C1', 'ENG')),
    category VARCHAR(50) DEFAULT 'general',
    audio_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Kullanıcı İlerleme Tablosu (User Progress & Mastered Sentences)
CREATE TABLE IF NOT EXISTS public.user_progress (
    id BIGSERIAL PRIMARY KEY,
    user_id TEXT NOT NULL,
    sentence_id TEXT NOT NULL REFERENCES public.sentences(id) ON DELETE CASCADE,
    mode VARCHAR(20) NOT NULL CHECK (mode IN ('listening', 'speaking')),
    accuracy_score INTEGER NOT NULL DEFAULT 0,
    mistake_words JSONB DEFAULT '[]'::jsonb,
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,
    attempts_count INTEGER NOT NULL DEFAULT 1,
    last_practiced_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT unique_user_sentence_mode UNIQUE (user_id, sentence_id, mode)
);

-- 3. Pratik Deneme Kayıtları Geçmişi (Practice Logs - Detaylı Analitik)
-- Not: Arcade modları (speed_match, typing_rush, foxman, scramble) sentetik session ID kullandığı için
-- sentence_id üzerinde katı FK kısıtı tutulmaz.
CREATE TABLE IF NOT EXISTS public.practice_logs (
    id BIGSERIAL PRIMARY KEY,
    user_id TEXT NOT NULL,
    sentence_id TEXT NOT NULL,
    mode VARCHAR(20) NOT NULL CHECK (mode IN ('listening', 'speaking', 'speed_match', 'typing_rush', 'foxman', 'scramble')),
    user_transcript TEXT,
    accuracy_score INTEGER NOT NULL,
    evaluated_diff JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Hızlı Sorgulama İçin İndeksler
CREATE INDEX IF NOT EXISTS idx_sentences_level ON public.sentences(difficulty_level);
CREATE INDEX IF NOT EXISTS idx_progress_user_mode ON public.user_progress(user_id, mode);
CREATE INDEX IF NOT EXISTS idx_progress_weak ON public.user_progress(user_id, is_completed, accuracy_score);
CREATE INDEX IF NOT EXISTS idx_logs_user_time ON public.practice_logs(user_id, created_at DESC);

-- Row Level Security (RLS) Güvenlik Ayarları
ALTER TABLE public.sentences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_logs ENABLE ROW LEVEL SECURITY;

-- Herkes cümleleri okuyabilir (Public Read)
CREATE POLICY "Public sentences are viewable by everyone" 
ON public.sentences FOR SELECT USING (true);

-- İlerleme ve log tabloları: Kullanıcı yalnızca kendi (Supabase Auth / Anonymous Auth) kayıtlarını yönetebilir.
-- Not: Supabase Dashboard -> Authentication -> Providers -> Anonymous Sign-Ins etkinleştirilmelidir.
DROP POLICY IF EXISTS "Users can manage their own progress" ON public.user_progress;
CREATE POLICY "Users can manage their own progress" 
ON public.user_progress FOR ALL
USING (auth.uid()::text = user_id)
WITH CHECK (auth.uid()::text = user_id);

DROP POLICY IF EXISTS "Users can insert practice logs" ON public.practice_logs;
CREATE POLICY "Users can insert practice logs" 
ON public.practice_logs FOR INSERT
WITH CHECK (auth.uid()::text = user_id);

DROP POLICY IF EXISTS "Users can view their practice logs" ON public.practice_logs;
CREATE POLICY "Users can view their practice logs" 
ON public.practice_logs FOR SELECT
USING (auth.uid()::text = user_id);

-- Örnek Başlangıç Verileri (A1 - C1 Seed Data - sentences.js ile uyumlu)
INSERT INTO public.sentences (id, english_sentence, turkish_translation, difficulty_level)
VALUES 
    ('sent_a1_1', 'Good morning, how are you today?', 'Günaydın, bugün nasılsın?', 'A1'),
    ('sent_a1_2', 'I would like a cup of coffee, please.', 'Lütfen bir fincan kahve rica ediyorum.', 'A1'),
    ('sent_a1_3', 'Where is the nearest train station?', 'En yakın tren istasyonu nerede?', 'A1'),
    ('sent_a1_4', 'Nice to meet you, my name is Alex.', 'Tanıştığımıza memnun oldum, benim adım Alex.', 'A1'),
    ('sent_a2_1', 'She loves reading books in the quiet library.', 'Sessiz kütüphanede kitap okumayı çok sever.', 'A2'),
    ('sent_a2_2', 'We went to the beach last weekend and had great fun.', 'Geçen hafta sonu sahile gittik ve çok eğlendik.', 'A2'),
    ('sent_a2_3', 'Can you help me carry these heavy bags?', 'Bu ağır çantaları taşımama yardım edebilir misin?', 'A2'),
    ('sent_b1_1', 'Learning a new language opens many doors in life.', 'Yeni bir dil öğrenmek hayatta birçok kapı açar.', 'B1'),
    ('sent_b1_2', 'He decided to travel around the world after graduating.', 'Mezun olduktan sonra dünyayı dolaşmaya karar verdi.', 'B1'),
    ('sent_b1_3', 'If it rains tomorrow, we will postpone our outdoor concert.', 'Yarın yağmur yağarsa açık hava konserimizi erteleyeceğiz.', 'B1'),
    ('sent_b1_4', 'Could you please explain this grammar rule one more time?', 'Bu dilbilgisi kuralını lütfen bir kez daha açıklayabilir misiniz?', 'B1'),
    ('sent_b2_1', 'Effective teamwork requires mutual trust and clear responsibilities.', 'Etkili ekip çalışması karşılıklı güven ve net sorumluluklar gerektirir.', 'B2'),
    ('sent_b2_2', 'Had we known about the delay earlier, we would have taken another route.', 'Gecikmeyi daha erken bilseydik başka bir güzergâh kullanırdık.', 'B2'),
    ('sent_c1_1', 'Critical thinking enables individuals to distinguish reliable evidence from bias.', 'Eleştirel düşünme, bireylerin güvenilir kanıtları önyargıdan ayırt etmesini sağlar.', 'C1'),
    ('sent_c1_2', 'Fluency in a second language stems from active production rather than passive memorization.', 'İkinci bir dilde akıcılık, pasif ezberden ziyade aktif üretimden kaynaklanır.', 'C1')
ON CONFLICT (id) DO NOTHING;
