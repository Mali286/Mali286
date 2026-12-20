# FitSepet – telefonlar arası senkronizasyon kurulumu

Senkronizasyon ücretsiz bir Supabase projesi kullanır. Kurulum bir kez yapılır.

1. https://supabase.com → **Start your project** → GitHub ile giriş yap.
2. **New project**: ad `fitsepet`, güçlü bir veritabanı şifresi (bir yere kaydet), bölge **Central EU (Frankfurt)**. Plan: Free.
3. Proje açılınca sol menü **SQL Editor** → **New query** → `supabase/sync.sql` dosyasının tamamını yapıştır → **Run**.
4. **Authentication → Sign In / Providers → Email**: açık olsun. "Confirm email" açık kalabilir.
5. **Authentication → Emails → Magic Link** şablonunun gövdesine kodu ekle (uygulama e-postadaki 6 haneli kodu ister):
   `<p>FitSepet giriş kodun: <strong>{{ .Token }}</strong></p>`
   Aynısını **Confirm signup** şablonuna da ekle.
6. **Authentication → URL Configuration → Site URL**: `https://mali286.github.io/Mali286/`
7. **Project Settings → API** (veya **Data API**): **Project URL** ve **anon / publishable key** değerlerini kopyala ve
   `js/backend-config.js` içine yaz:
   ```js
   window.FITSEPET_BACKEND={url:'https://XXXX.supabase.co',publishableKey:'eyJ... / sb_publishable_...',community:false};
   ```
   Bu iki değer herkese açık olacak şekilde tasarlanmıştır; veriler satır düzeyi güvenlik (RLS) ile korunur.
   **service_role / secret key'i asla buraya yazma.**

Not: Supabase'in ücretsiz e-posta gönderimi saatte birkaç e-postayla sınırlıdır; kişisel kullanım için yeterlidir.
Daha fazlası için Authentication → SMTP Settings'ten kendi e-posta servisin bağlanabilir.
