# ismo1lov.uz — SEO checklist

Bu fayl `ismo1lov` va `ismo1lov.uz` so‘rovlari bo‘yicha saytni Google’da to‘g‘ri ko‘rsatish uchun qadamlar.

> Muhim: SEO saytni topilishiga yordam beradi, lekin birinchi o‘rinni kafolatlamaydi. Google sahifani topishi, indekslashi va foydali deb baholashi kerak. Yangi domen uchun bu odatda bir necha kun yoki hafta oladi.

---

## 1. Kodda nimalar tayyorlandi

- [x] `client/index.html`: sarlavha, description, keywords, author, robots
- [x] Canonical: `https://ismo1lov.uz/`
- [x] Open Graph va Twitter Card meta teglari
- [x] `og-image.png` (1200×630)
- [x] JSON-LD: `Person`, `WebSite`, `ProfilePage`
- [x] `client/public/robots.txt`
- [x] `client/public/sitemap.xml`
- [x] Favicon PNG variantlari va `site.webmanifest`
- [x] React ishlagunga qadar ko‘rinadigan statik HTML fallback (qidiruv botlari va JS o‘chirilgan foydalanuvchilar uchun)
- [x] Hero, About va Footer’da ism-familiya va `ismo1lov` brendining ko‘rinadigan matni
- [x] Ijtimoiy tarmoq profillari JSON-LD `sameAs` va `rel="me"` bilan bog‘landi
- [x] Pastdagi rasmlarga `loading="lazy"` va `decoding="async"`
- [x] Bing va Yandex uchun verification meta teglari uchun joy tayyorlandi
- [x] IndexNow kaliti va `npm run indexnow` skripti qo‘shildi
- [x] `title`, `h1` va birinchi ekranda `ismo1lov` brendi kuchaytirildi
- [x] Favicon 48, 96 va 192 o‘lchamlarda qayta yig‘ildi

### Tekshirish

```bash
npm run check
npm run build
```

Builddan keyin quyidagilar `dist/public/` ichida bo‘lishi kerak:

```text
dist/public/robots.txt
dist/public/sitemap.xml
dist/public/og-image.png
dist/public/site.webmanifest
dist/public/favicon-48x48.png
dist/public/apple-touch-icon.png
```

---

## 2. Netlify’ga deploy qilish

```bash
git add .
git commit -m "Add SEO metadata, robots, sitemap and structured data"
git push origin main
```

Netlify deploy tugagach, quyidagi manzillarni oching:

- `https://ismo1lov.uz/robots.txt`
- `https://ismo1lov.uz/sitemap.xml`
- `https://ismo1lov.uz/og-image.png`

`robots.txt` oddiy matn, `sitemap.xml` XML ko‘rinishida ochilishi kerak. Agar 404 bersa, deploy branch va `netlify.toml` dagi `publish = "dist/public"` to‘g‘riligini tekshiring.

### Schema tekshirish

- Google Rich Results Test: <https://search.google.com/test/rich-results>
- Schema Markup Validator: <https://validator.schema.org/>

---

## 3. Domenni Netlify’ga ulash

Hozir `ismo1lov.uz` DNS’da topilmayapti (NXDOMAIN). Domen ro‘yxatdan o‘tgan bo‘lsa ham, nameserverlar hali sozlanmagan bo‘lishi mumkin.

1. Netlify → **Domain management** → **Add a domain** → `ismo1lov.uz`
2. Domen registratorida:
   - Netlify DNS ishlatilsa — Netlify bergan nameserverlarni qo‘ying.
   - Boshqa DNS ishlatilsa — Netlify ko‘rsatgan `A` / `ALIAS` / `CNAME` yozuvlarini qo‘shing.
3. DNS tarqalishini kuting (odatda 15 daqiqa – 24 soat).
4. Netlify’da **HTTPS** avtomatik yoqilishini tekshiring.
5. Asosiy domen sifatida `ismo1lov.uz` ni tanlang. `www.ismo1lov.uz` esa asosiy domenga 301 redirect bo‘lsin.

**Muhim:** canonical, `og:url`, sitemap va JSON-LD hammasi `https://ismo1lov.uz/` (www’siz) ga yozilgan. Agar asosiy domen sifatida `www.ismo1lov.uz` ni tanlasangiz, bu manzillarni ham `www` ga o‘zgartirish kerak. Ikkalasini aralashtirmang.

Tekshirish:

```text
https://ismo1lov.uz/          → sayt ochilishi kerak
http://ismo1lov.uz/           → https ga redirect
https://www.ismo1lov.uz/      → asosiy domenga redirect
```

---

## 4. Google Search Console

1. <https://search.google.com/search-console> ga kiring.
2. **Add property** → **Domain** → `ismo1lov.uz`.
3. Google bergan **DNS TXT** yozuvini domen DNS’iga qo‘shing va **Verify** qiling.
   - Muqobil: **URL prefix** usuli. Unda Google bergan meta tegni `client/index.html` ichidagi izoh joyiga qo‘ying:
     ```html
     <!-- <meta name="google-site-verification" content="YOUR_VERIFICATION_CODE" /> -->
     ```
     So‘ng qayta deploy qiling.
4. **Sitemaps** bo‘limiga o‘ting va yuboring:
   ```text
   https://ismo1lov.uz/sitemap.xml
   ```
5. **URL Inspection** → `https://ismo1lov.uz/` → **Request indexing**.
6. 1–14 kun ichida **Pages** va **Performance** bo‘limlarini kuzatib boring.

Foydali tekshiruvlar:

```text
site:ismo1lov.uz
ismo1lov
ismo1lov.uz
Abdulloh Ismoilov ismo1lov
```

---

## 5. Brauzerlar va boshqa qidiruv tizimlari

Brauzer o‘zi qidiruv indeksini yaratmaydi. Chrome, Firefox, Safari, Edge yoki Opera — barchasi foydalanuvchi tanlagan qidiruv tizimining natijalarini ko‘rsatadi. Shuning uchun “hamma brauzerda ko‘rinish” degani aslida **Google, Bing va Yandex indekslarida bo‘lish** degani:

| Brauzer | Odatiy qidiruv tizimi | Indeks manbai |
| --- | --- | --- |
| Chrome, Safari, Firefox (ko‘p hududlarda), Opera | Google | Google |
| Edge | Bing | Bing |
| Yandex Browser | Yandex | Yandex |
| DuckDuckGo brauzeri | DuckDuckGo | Asosan Bing |
| Brave | Brave Search | Brave’ning o‘z crawleri |

Google Search Console allaqachon sozlangan. Endi Bing va Yandex’ni qo‘shish kerak. Brave uchun alohida yuborish formasi yo‘q — u sitemap va tashqi havolalar orqali o‘zi topadi.

### 5.1 Bing Webmaster Tools (Edge, DuckDuckGo, Yahoo, Copilot)

1. <https://www.bing.com/webmasters> ga kiring.
2. Eng oson yo‘l: **Import from Google Search Console** → `ismo1lov.uz` ni tanlang. Shu bilan sayt avtomatik tasdiqlanadi va sitemap ham ko‘chiriladi.
3. Qo‘lda qo‘shish variantida **Add site** → `https://ismo1lov.uz/` → verification usuli sifatida **Meta tag** ni tanlang.
4. Bing bergan kodni `client/index.html` ichidagi quyidagi qatorga qo‘ying va izohdan chiqaring:
   ```html
   <meta name="msvalidate.01" content="YOUR_BING_CODE" />
   ```
5. Qayta deploy qiling va **Verify** tugmasini bosing.
6. **Sitemaps** → `https://ismo1lov.uz/sitemap.xml` ni yuboring.
7. **URL Submission** → `https://ismo1lov.uz/` ni yuboring.

### 5.2 Yandex Webmaster

1. <https://webmaster.yandex.com> ga kiring.
2. **Add site** → `https://ismo1lov.uz/`.
3. **Meta tag** usulini tanlang, kodni `client/index.html` dagi quyidagi qatorga qo‘ying va izohdan chiqaring:
   ```html
   <meta name="yandex-verification" content="YOUR_YANDEX_CODE" />
   ```
4. Deploy qilib, **Verify** qiling.
5. **Indexing → Sitemaps** bo‘limida `https://ismo1lov.uz/sitemap.xml` ni yuboring.
6. **Indexing → URL submission** orqali asosiy sahifani qo‘shing.

### 5.3 IndexNow — Bing va Yandex’ga tezkor xabar

IndexNow — yangi yoki o‘zgargan URL’larni bir vaqtning o‘zida Bing, Yandex, Seznam va Naver’ga yuboradigan protokol. Kalit fayl allaqachon qo‘shilgan:

```text
https://ismo1lov.uz/d149d57ad4c8033da66bfc6acb508fb3.txt
```

Deploydan keyin quyidagi buyruqni ishga tushiring:

```bash
npm run indexnow
```

Skript `client/public/sitemap.xml` dagi barcha URL’larni o‘qib, `https://api.indexnow.org/indexnow` ga yuboradi. Yangi sahifa qo‘shsangiz, avval sitemap’ga qo‘shing, keyin shu buyruqni qayta ishga tushiring.

> Kalit fayl maxfiy emas — u ataylab ochiq bo‘ladi, shunda qidiruv tizimlari sayt egasini tekshira oladi.

### 5.4 Tekshirish

Bir necha kundan keyin qidiruv tizimlarida tekshiring:

```text
Google:  site:ismo1lov.uz
Bing:    site:ismo1lov.uz
Yandex:  site:ismo1lov.uz
```

Bing’da indekslash odatda 1–7 kun, Yandex’da biroz uzoqroq davom etishi mumkin. Brave va DuckDuckGo o‘z crawlerlari orqali asta-sekin qo‘shadi.

---

## 6. Brend so‘rovi uchun eng muhim qadam — tashqi havolalar

`ismo1lov` nomi bo‘yicha birinchi chiqish uchun Google saytni aynan shu nom bilan bog‘lashi kerak. Buning uchun quyidagi profillarda `ismo1lov.uz` havolasi tursin:

- [ ] **GitHub** profilida website: `https://ismo1lov.uz/`
- [ ] GitHub profil README’sida portfolio havolasi
- [ ] **LinkedIn** profilida website: `https://ismo1lov.uz/`
- [ ] **Instagram** bio’sida: `ismo1lov.uz`
- [ ] **Telegram** bio’sida: `https://ismo1lov.uz/`
- [ ] **X (Twitter)** bio’sida: `https://ismo1lov.uz/`
- [ ] **Facebook** profilida website
- [ ] Odilsoft yoki boshqa hamkor saytlarida (mos bo‘lsa) portfolio havolasi
- [ ] O‘zbek developer jamoalari, dev.to, Hashnode yoki shaxsiy maqolalarda havola

Tavsiya etiladigan bio matni:

```text
Abdulloh Ismoilov (ismo1lov) — Full-Stack Developer
React · Next.js · Node.js · TypeScript
Tashkent, Uzbekistan
Portfolio: https://ismo1lov.uz/
GitHub: https://github.com/ismo1lov
LinkedIn: https://www.linkedin.com/in/ismo1lov
```

Spam yoki sotib olingan havolalardan foydalanmang — bu Google ko‘zi bilan saytga zarar yetkazishi mumkin.

### 6.1 `ismo1lov` so‘rovi bo‘yicha chiqmasa

Bu yangi domen uchun normal holat. `ismo1lov.uz` domen sifatida allaqachon indeksda, lekin `ismo1lov` alohida brend so‘rovi sifatida hali sayt bilan mustahkam bog‘lanmagan.

Kodda qilindi:

- `title` boshida `ismo1lov` turadi
- Hero’dagi eyebrow: `Abdulloh Ismoilov · ismo1lov`
- Hero intro va About matnida `ismo1lov` ishlatiladi
- Statik `h1`: `Abdulloh Ismoilov (ismo1lov) — Full-Stack Developer`
- JSON-LD ichida `alternateName` va `WebSite.alternateName` mavjud

Qo‘shimcha qilish kerak:

- GitHub, LinkedIn, Telegram, Instagram, X va Facebook bio’larida aynan `ismo1lov` va `https://ismo1lov.uz/` bo‘lsin.
- Tashqi havolalarning anchor matni `ismo1lov` yoki `Abdulloh Ismoilov (ismo1lov)` bo‘lsin.
- `ismo1lov` deb qidirganda Google uni `ismoilov` deb avtomatik tuzatishi mumkin. `"ismo1lov"` (qo‘shtirnoq bilan) va `ismo1lov portfolio` so‘rovlarini ham tekshiring.
- Search Console → **URL Inspection** → `https://ismo1lov.uz/` → **Request indexing**.
- 1–3 hafta kuting; yangi brend so‘rovi uchun bu normal.

### 6.2 Favicon qidiruv natijasida ko‘rinmasa

- `/favicon.ico`, `/favicon-48x48.png`, `/favicon-96x96.png` va `/icon-192.png` 200 status va `image/*` content type qaytarishi kerak.
- Google favicon’ni alohida crawler bilan oladi; yangilanish bir necha kun yoki hafta olishi mumkin.
- Favicon kvadrat va kamida 48×48 bo‘lishi kerak. Hozir 48, 96 va 192 o‘lchamlar tayyor.
- `site.webmanifest` `application/manifest+json` MIME turida berilishi kerak — `netlify.toml` da sozlandi.
- Favicon URL’lari `robots.txt` bilan bloklanmagan bo‘lsin.
- O‘zgarishlardan keyin Search Console → **URL Inspection** orqali asosiy sahifani qayta indekslashga yuboring.

---

## 7. Keyingi bosqich: kontent

Hozir sayt bitta sahifali. Vaqt o‘tishi bilan quyidagilar SEO’ni kuchaytiradi:

- Har bir loyiha uchun alohida sahifa (masalan, `/work/lumina`) va unikal title/description
- Har bir loyiha haqida qisqa case study: muammo, yechim, texnologiyalar, natija
- O‘zbek va ingliz tilidagi maqolalar yoki qisqa yozuvlar
- Har bir yangi sahifani `sitemap.xml` ga qo‘shish

Yangi sahifa qo‘shsangiz, o‘sha sahifaning canonical’i va sitemap yozuvi ham `https://ismo1lov.uz/...` bo‘lishi kerak.

---

## 8. Natijani qanday kutish kerak

- `ismo1lov` — brend so‘rovi, raqobat past. To‘g‘ri indekslansa, birinchi sahifada chiqish ehtimoli yuqori.
- `ismo1lov.uz` — domen so‘rovi, odatda saytning o‘zi birinchi chiqadi.
- Yangi domenlar uchun indekslash 1–4 hafta olishi mumkin.
- Birinchi o‘rin kafolatlanmaydi: Google sayt sifatini, kontentni va tashqi havolalarni baholaydi.
- Search Console’da **Indexing → Pages** bo‘limida sahifa “Indexed” bo‘lganini tekshiring.
- Agar 2–3 haftadan keyin ham indeks bo‘lmasa, URL Inspection’da crawl xatolarini ko‘ring.

---

## 9. Tez-tez uchraydigan xatolar

- [ ] Netlify preview domenini (`*.netlify.app`) Google’ga yubormaslik — faqat yakuniy domen.
- [ ] `www` va `www`siz versiyalarni aralashtirmaslik.
- [ ] `robots.txt` ichida `Disallow: /` qoldirmaslik.
- [ ] Sitemap’da eski yoki mavjud bo‘lmagan URL’larni qoldirmaslik.
- [ ] Bir nechta `canonical` yoki bir nechta `h1` qoldirmaslik.
- [ ] `noindex` meta tegini tasodifan qo‘shmaslik.
- [ ] Domen ulangach, HTTPS ishlashini tekshirish.
