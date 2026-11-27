-- Neon > SQL Editor'da bir kez çalıştır
CREATE TABLE IF NOT EXISTS stories (
  id         SERIAL PRIMARY KEY,
  title      TEXT NOT NULL,
  level      TEXT NOT NULL DEFAULT 'A2',
  data       JSONB NOT NULL,   -- { words: [...], story: { en: [...], sv: [...] } }
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
