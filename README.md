# Hikaye ile Kelime

Next.js + Neon Postgres + Anthropic API. İngilizce/İsveççe kelime çalışma uygulaması; her doküman bir hikaye olur.

## Kurulum
1. **Neon**: neon.com'da proje aç, `db/schema.sql` içeriğini SQL Editor'da çalıştır, bağlantı adresini (connection string) kopyala.
2. **Anthropic**: console.anthropic.com'dan API anahtarı al ve kredi yükle.
3. `.env.example` dosyasını `.env.local` olarak kopyala ve doldur (`ADMIN_PASSWORD` için uzun bir şifre seç).
4. `npm install` ve `npm run dev` → http://localhost:3000

## Doküman ekleme
`/admin` → şifre → dokümanı yapıştır → **İşle** → önizlemeyi kontrol et → **Kaydet**.

## Vercel'e yayın
1. Projeyi GitHub'a at, vercel.com'da **Import** et.
2. Environment Variables: `DATABASE_URL`, `ANTHROPIC_API_KEY`, `ADMIN_PASSWORD` (isteğe bağlı `ANTHROPIC_MODEL`).
3. Deploy. Telefonda tarayıcı menüsünden "Ana ekrana ekle".

## Notlar
- `/api/import` en fazla 60 sn çalışacak şekilde ayarlı. Planının fonksiyon süresi limitine takılırsa
  `ANTHROPIC_MODEL=claude-haiku-5-5` ile daha hızlı çalıştır ya da Vercel'de süre limitini kontrol et.
- Öğrenme ilerlemesi şimdilik tarayıcıda (localStorage) tutulur. Giriş sistemi sonra eklenebilir.
- PWA için `public/` altına simge (icon) eklemek gerekir; şimdilik yok.
