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
    user_id TEXT DEFAULT 'default_user',
    sentence_id TEXT NOT NULL REFERENCES public.sentences(id) ON DELETE CASCADE,
    mode VARCHAR(20) NOT NULL CHECK (mode IN ('listening', 'speaking')),
    accuracy_score INTEGER NOT NULL DEFAULT 0,
    mistake_words JSONB DEFAULT '[]'::jsonb,
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,
    attempts_count INTEGER NOT NULL DEFAULT 1,
    last_practiced_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT unique_sentence_mode UNIQUE (sentence_id, mode)
);

-- 3. Pratik Deneme Kayıtları Geçmişi (Practice Logs - Detaylı Analitik)
CREATE TABLE IF NOT EXISTS public.practice_logs (
    id BIGSERIAL PRIMARY KEY,
    user_id TEXT DEFAULT 'default_user',
    sentence_id TEXT NOT NULL REFERENCES public.sentences(id) ON DELETE CASCADE,
    mode VARCHAR(20) NOT NULL CHECK (mode IN ('listening', 'speaking')),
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

-- İlerleme tablosu: Kullanıcı veya Anonim istemci okuyup yazabilir
CREATE POLICY "Users can manage their own progress" 
ON public.user_progress FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Users can insert practice logs" 
ON public.practice_logs FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view their practice logs" 
ON public.practice_logs FOR SELECT USING (true);

-- Örnek Başlangıç Verileri (Mock Sentences Seed Data)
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
    ('sent_b1_3', 'Could you please explain this grammar rule one more time?', 'Bu dilbilgisi kuralını bir kez daha açıklayabilir misiniz?', 'B1')
ON CONFLICT (id) DO NOTHING;
