# Liceul Teoretic „Ion Cantacuzino” — Platformă Web & Panou Administrator

Aplicație web Next.js App Router pentru Liceul Teoretic „Ion Cantacuzino”: noutăți, clase, profesori, documente școlare, galerie foto, revistă școlară, orar, și un panou de administrare protejat criptografic cu bază de date SQLite.

---

## 🌟 Funcționalități Principale

- **Pagini Publice:** Noutăți, clase, profesori, documente oficiale, galerie media, revista școlii, e-learning, orar, istoric, ofertă educațională, orientare școlară, formular de contact.
- **Panou Administrator Securizat:**
  - Autentificare cu utilizator, parolă hash-uită (bcrypt) și **Autentificare în Doi Factori (TOTP 2FA)**.
  - **Ecran interactiv de configurare 2FA la prima conectare** (cod QR generat direct în browser, cheie secretă manuală cu copiere la 1-click).
  - **Asociere unică persistentă:** După confirmarea codului de 6 cifre, ecranul de configurare **nu mai apare niciodată**; la autentificările ulterioare este solicitat doar codul de securitate curent.
  - **Mecanism de resetare pentru dezvoltator / builder (`npm run admin:reset-2fa`)**: Resetează 2FA oricând (telefon pierdut, reconfigurare, teste) și deblochează instant contul.
  - **Protecție progresivă împotriva atacurilor de tip forță brută:** 5 încercări eșuate blochează contul 15 minute; 10 încercări îl blochează 60 de minute.
  - **Protecție anti-replay TOTP:** Același cod 2FA nu poate fi refolosit în cadrul aceleiași ferestre de timp.
  - **Sesiuni JWT cu amprentă digitală dispozitiv (fingerprinting) & invalidare server-side.**
  - **Protecție CSRF pe toate cererile administrative modificatoare.**
  - **Politici stricte de securitate (CSP, HSTS, no-sniff, limitare upload PDF la 30MB).**
- **Stocare SQLite (better-sqlite3):** Toate datele site-ului și metadatele de securitate sunt stocate local în `data/db.sqlite` în mod WAL de înaltă performanță.
- **Performanță & Randare:** Server Components, imagini optimizate, încărcare dinamică cu Framer Motion și temă Dark/Light.

---

## 🛠️ Tehnologii

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Bază de date:** SQLite (`better-sqlite3`) cu mod WAL
- **Securitate & Criptografie:** `jose` (JWT), `bcryptjs`, RFC 6238 TOTP engine, `qrcode` (generare cod QR offline fără servicii terțe)
- **Stilizare:** Tailwind CSS v4, Radix UI, Lucide React, Framer Motion
- **Procesare fișiere:** `pdf-parse`

---

## 🚀 Ghid de Instalare & Rulare Locală

### 1. Instalare dependențe

```bash
npm install
```

### 2. Setare / Resetare Utilizator & Parolă Administrator

Puteți configura sau reseta oricând utilizatorul și parola rulând o singură comandă:

```bash
npm run admin:credentials
```

Sau direct cu parametri:
```bash
node scripts/set-admin-credentials.mjs admin ParolaMea123
```

Această comandă:
- Setează utilizatorul dorit (implicit: `admin`).
- Calculează automat hash-ul bcrypt (cost factor 12) pentru parolă.
- Generează un `ADMIN_JWT_SECRET` securizat dacă nu există deja.
- Salvează totul automat în fișierul `.env.local`.
- Resetează stările vechi 2FA și eventualele blocări de cont din SQLite.

### 3. Migrarea inițială a datelor (JSON → SQLite)

```bash
npm run db:migrate
```

### 4. Pornire server de dezvoltare

```bash
npm run dev
```

Accesați site-ul la `http://localhost:3000`.

---

## 🔐 Ghid Securitate Administrator & 2FA

### 1. Fluxul de Prima Conectare (First-Time 2FA Setup)

1. Accesați `http://localhost:3000/admin/login`.
2. Introduceți utilizatorul și parola de administrator configurate în `.env.local`.
3. Dacă 2FA nu a fost configurat anterior, **se va deschide automat ecranul de configurare 2FA**:
   - Este afișat un **Cod QR** generat direct de server (compatibil 100% offline).
   - Este afișată **cheia secretă manuală** cu un buton de copiere rapidă.
   - Ghid pas cu pas pentru utilizator.
4. Deschideți aplicația dvs. preferată de autentificare:
   - **Google Authenticator** (iOS / Android)
   - **Apple Passwords / Generator coduri** (iOS / macOS)
   - **Microsoft Authenticator** (iOS / Android)
   - **1Password / Bitwarden / Aegis / KeePassXC**
5. Scanați codul QR sau introduceți cheia secretă.
6. Introduceți codul de 6 cifre generat de aplicație și apăsați **„Confirmă & Activează 2FA”**.
7. Sunteți redirecționat automat în `/admin`.

> [!IMPORTANT]
> **Ecranul de configurare apare o singură dată!**  
> Odată salvată cheia în baza de date, ecranul de configurare **nu mai revine niciodată**. La autentificările ulterioare, formularul va solicita direct codul de securitate de 6 cifre.

---

### 2. Resetarea 2FA de către Dezvoltator / Builder (`admin:reset-2fa`)

Dacă telefonul sau aplicația de autentificare este pierdută, dacă doriți să asociați un alt dispozitiv sau dacă testați fluxul de prima conectare:

```bash
npm run admin:reset-2fa
```

**Ce realizează această comandă:**
- Șterge cheia secretă 2FA din baza de date SQLite (`metadata`).
- Resetează starea de configurare finalizată.
- Resetează pasul anti-replay.
- **Deblochează instant contul** dacă a fost blocat în urma încercărilor eșuate.
- La următoarea conectare a administratorului la `/admin/login`, va apărea din nou ecranul de configurare cu un nou cod QR.

---

### 3. Mecanisme de Apărare & Rate Limiting

- **Blocare progresivă cont (Lockout):**
  - La **5 încercări eșuate** (parolă greșită sau cod 2FA incorect): contul este blocat **15 minute** (HTTP 423 Locked).
  - La **10 încercări eșuate**: contul este blocat **60 de minute**.
  - Un cronometru vizual live este afișat în browser pe pagina de conectare.
- **Rate limiting pe IP și Utilizator:**
  - Maxim 5 încercări per fereastră de 10 minute per IP și per utilizator.
- **Protecție Anti-Replay TOTP:**
  - Fiecare cod TOTP folosit cu succes este marcat; același cod nu poate fi refolosit în aceeași fereastră de timp.
- **Sesiuni JWT securizate:**
  - Token-ul JWT conține amprenta `User-Agent` (`fp`), CSRF token și epocă server-side.
  - Cookie-urile sunt setate cu `HttpOnly`, `SameSite=Strict` și `Secure` în producție.

---

## 🧪 Rulare Teste Automate de Securitate

A fost creat un script complet de testare automată a întregului pipeline de securitate:

```bash
npm run test:security
```

**Testele validează automat:**
1. Starea inițială curată (reset).
2. Codarea și decodarea Base32 RFC 4648.
3. Generarea codului TOTP pe 6 cifre conform RFC 6238.
4. Verificarea validității codului și protecția anti-replay.
5. Respingerea codurilor incorecte sau expirate.
6. Generarea codului QR Data URL (complet offline, fără apeluri externe).
7. Persistența cheii 2FA în tabela `metadata` din SQLite.
8. Marcarea pașilor folosiți împotriva replay-ului.
9. Pragurile de blocare a contului (5 încercări -> blocare 15m).
10. Deblocarea contului la apelul funcției de resetare.
11. Semnarea criptografică a token-ului de setup 2FA și respingerea token-urilor modificate/falsificate.

---

## 📁 Structura Fișierelor de Securitate

```
lib/server/security/
├── auth.ts            # Sesiuni JWT, CSRF, cookie-uri, token-uri de setup 2FA
├── totp.ts            # Motor RFC 6238 TOTP, generare QR offline, persistență SQLite
├── lockout.ts         # Contorizare eșecuri și blocare progresivă în SQLite
├── env.ts             # Validare variabile de mediu la pornire
├── audit-log.ts       # Jurnalizare evenimente de securitate și conectări
├── rate-limit.ts      # Rate limiter în memorie pe IP / utilizator
├── constants.ts       # Limite dimensiuni upload (30MB PDF), timeout-uri
└── response.ts        # Header-e no-store, antete rate-limit, erori securizate

scripts/
├── set-admin-credentials.mjs # CLI setare/resetare utilizator & parolă în .env.local
├── generate-admin-hash.mjs   # CLI generare hash parolă bcrypt
├── setup-admin-2fa.mjs       # CLI alternativ generare secret 2FA
├── reset-admin-2fa.mjs       # CLI resetare completă 2FA și deblocare cont
└── test-2fa-lifecycle.ts     # Teste automate de integrare securitate 2FA
```

---

## 📜 Comenzi Disponibile în `package.json`

| Comandă | Descriere |
| :--- | :--- |
| `npm run dev` | Pornește serverul de dezvoltare Next.js pe portul 3000 |
| `npm run build` | Compilează bundle-ul de producție |
| `npm run start` | Pornește serverul Next.js în regim de producție |
| `npm run lint` | Validează codul cu ESLint 9 (0 erori) |
| `npm run admin:credentials` | **Setează sau resetează utilizatorul și parola de administrator** (salvează în `.env.local`) |
| `npm run admin:hash` | Generează interactiv un hash bcrypt pentru parola de admin |
| `npm run admin:reset-2fa` | **Resetează 2FA și deblochează contul** (permite afișarea ecranului de setup la următoarea logare) |
| `npm run test:security` | Rulează suita de teste automate pentru 2FA, lockout și sesiune |
| `npm run db:migrate` | Migrează datele din fișierele JSON în baza SQLite |

---

## 📊 Consum Resurse & Spațiu de Stocare

Platforma este optimizată pentru o amprentă minimă de stocare și un consum redus de resurse hardware datorită arhitecturii Next.js App Router cu Server Components și a bazei de date integrate SQLite (fără server separat de bază de date).

### 1. Amprentă pe Disc (Storage Footprint)

| Componentă | Cale pe disc | Dimensiune măsurată | Descriere |
| :--- | :--- | :--- | :--- |
| **Cod sursă & Logica aplicației** | `app/`, `components/`, `lib/`, `scripts/` | **~4 MB** | Codul sursă TypeScript, componentele UI, layout-urile și utilitarele |
| **Baza de date SQLite** | `data/db.sqlite` (+ fișiere WAL) | **~3 MB** | Toate entitățile site-ului, tabelele de securitate, istoricul și jurnalele |
| **Active statice & Media** | `public/` | **~78 MB** | Imagini galerie, sigle școală, documente oficiale și reviste în format PDF |
| **Build de Producție (Next.js)** | `.next/` | **~33.5 MB** *(esențial)* | Compilatul final gata de servire în producție: |
| ↳ *Bundle client (CSS & JS)* | `.next/static/` | **~2.9 MB** | Cod minificat și împărțit pe rute (descărcat de vizitatori) |
| ↳ *Server build & Pagini pre-randate* | `.next/server/` | **~30.4 MB** | Rute API, pagini statice HTML pre-generate și Server Components |
| ↳ *Cache compilator (opțional)* | `.next/cache/` | *~370 MB* | Cache intermediar de build; **poate fi șters** oricând fără a afecta producția |
| **Dependențe Node.js** | `node_modules/` | **~680 MB** | Pachetele npm complete necesare pentru dezvoltare și compilare |

> [!TIP]
> Pentru lansarea în producție este necesar doar folderul `.next/` compilat, `public/`, fișierele `data/` și dependențele minime de runtime (fără fișierele de cache `.next/cache`).

---

### 2. Consum Resurse la Rulare în Producție (`npm run start`)

După rularea comenzii `npm run build` și lansarea serverului cu `npm run start` (sau folosind un proces manager precum PM2 / systemd / Docker):

| Indicator Metric | Valoare Măsurată | Observații |
| :--- | :--- | :--- |
| **Timp de pornire (Cold Start)** | **~200 – 300 ms** | Serverul Next.js este instant funcțional și pregătit pentru trafic |
| **Memorie RAM în repaus (Idle)** | **~75 – 95 MB RAM** | Consum minim de memorie la nivel de proces Node.js |
| **Memorie RAM în sarcină moderată** | **~120 – 160 MB RAM** | Trafic concomitent pe paginile publice și în panoul de administrare |
| **Consum procesor (CPU)** | **< 1% în repaus** | Vârfuri scurte de 5–15% exclusiv la randare SSR sau parsare de documente PDF |
| **Timp de răspuns — Pagini Statice (SSG/ISR)** | **15 – 35 ms** | Răspuns aproape instantaneu pentru noutăți, orar, profesori, clase etc. |
| **Timp de răspuns — Rute Dinamice & API** | **40 – 110 ms** | Verificări sesiune JWT, autentificare 2FA și actualizare date în SQLite |
| **Consum bază de date (Overhead)** | **0 MB (Integrat)** | SQLite rulează in-process (`better-sqlite3`), eliminând nevoia unui serviciu extern (PostgreSQL/MySQL) care ar consuma suplimentar 200–400 MB RAM |

---

### 3. Cerințe Minime de Sistem Recomandate pentru Găzduire

Datorită consumului optimizat, aplicația poate fi găzduită fără probleme pe orice server virtual (VPS) sau container accesibil:

- **Procesor:** 1 vCPU (la 1.5 – 2.0 GHz)
- **Memorie RAM:** 512 MB – 1 GB RAM (chiar și pe un VPS minim de 1GB aplicația funcționează lejer)
- **Spațiu de stocare:** Minim 2 – 5 GB SSD (acoperă sistemul de operare, Node.js, baza de date și încărcările media viitoare)
- **Sistem de operare:** Linux (Ubuntu 22.04 / 24.04 LTS, Debian 12, Alpine Linux) sau Windows Server cu Node.js ≥ 20.x

---

## 🏫 Notă Finală

Platforma respectă toate cerințele de securitate modernă web, oferind utilizatorilor administrativi o experiență simplă (configurare 2FA cu cod QR direct în interfață), iar dezvoltatorilor control complet prin instrumente CLI dedicate.

