# Raport de Audit de Securitate și Revizuire a Calității Codului (Code Review)
**Proiect:** Liceul Teoretic „Ion Cantacuzino”  
**Data:** 7 Septembrie 2026  
**Tehnologii:** Next.js 16 (App Router), React 19, TypeScript, SQLite (`better-sqlite3`), JOSE (JWT), bcryptjs, Zod, Tailwind CSS  
**Auditori:** Modul Automatizat / Security Auditor & Code Reviewer

---

## 1. Sumar Executiv

Prezentul raport consolidează rezultatele auditului de securitate și revizuirii structurale a codului sursă pentru platforma web a Liceului Teoretic „Ion Cantacuzino”. 

Aplicația este un sistem hibrid:
1. **Un site public:** cu pagini generate pe server / exportate static pe GitHub Pages (noutăți, clase, profesori, orar, documente, revistă etc.).
2. **O zonă administrativă privată:** protejată prin autentificare JWT cu hash bcrypt, stocare locală SQLite (`data/db.sqlite`), încărcare de fișiere și parsare automată de orare școlare din PDF.

### Sinteză Securitate
- **Nivel general:** Bun / Robust pe suprafețele de atac clasice (SQL Injection, CSRF, Path Traversal și XSS sunt tratate cu măsuri solide de apărare).
- **Vulnerabilități identificate:**
  - **2 HIGH:** Ocolire completă a mecanismului de Rate Limiting prin spoofing de adrese IP (`X-Forwarded-For`) & Risc major de Denial of Service (OOM crash / epuizare spațiu disc) cauzat de permisiunea de upload PDF de 600 MB.
  - **3 MEDIUM:** Lipsa invalidării server-side a token-urilor JWT la Logout, potențial Memory Leak în structura de rate limiting in-memory, ocolire de validare URL prin căi protocol-relative (`//evil.com`).
  - **2 LOW / Hardening:** Politici CSP ce permit `'unsafe-inline'` și surse de imagini arbitrare, inconsistență de validare URL pentru schema de profesori.
- **Aspect pozitiv remarcabil:** Nicio vulnerabilitate critică de tip RCE neautentificat sau SQL Injection direct. Toate interogările SQLite utilizează parametri de legătură (`?`).

### Sinteză Calitate a Codului (Code Quality)
- **Scor mediu al proiectului:** **91.5 / 100 (Calificativ A)** pe întregul depozit (117 fișiere analizate).
- **Probleme critice de mentenanță:**
  - **11 erori ESLint active** legate de noile reguli din React 19 (mutații directe `window.location`, apeluri `setState` sincrone în `useEffect`).
  - **4 fișiere monolitice majore** cu scor de calitate degradat (sub 55/100, inclusiv `orar-parser.ts` la 2,740 linii cu scor 0/100 și `sqlite-content.ts` la 1,531 linii).
  - Folosirea eronată a directivei `export const runtime = "nodejs"` într-o componentă marcată `"use client"` (`app/admin/page.tsx`).

---

## 2. Audit Detaliat de Securitate (Security Audit)

Fiecare constatare de mai jos reprezintă un scenariu concret, demonstrabil și reproductibil din analiza codului sursă, cu impact și recomandare de remediere.

---

### [SEC-01] [HIGH] Ocolirea Rate Limiting-ului și Falsificarea Jurnalului de Audit prin Spoofing `X-Forwarded-For`

- **Fișiere afectate:**
  - [`lib/server/security/request.ts`](file:///f:/Cata/Proiecte/LiceulTeoreticIonCantacuzino/lib/server/security/request.ts#L8-L19)
  - [`app/api/admin/login/route.ts`](file:///f:/Cata/Proiecte/LiceulTeoreticIonCantacuzino/app/api/admin/login/route.ts#L53-L60)
  - [`app/api/contact/messages/route.ts`](file:///f:/Cata/Proiecte/LiceulTeoreticIonCantacuzino/app/api/contact/messages/route.ts#L40-L46)
  - [`lib/server/security/audit-log.ts`](file:///f:/Cata/Proiecte/LiceulTeoreticIonCantacuzino/lib/server/security/audit-log.ts#L69-L85)

#### Descrierea Vulnerabilității
Funcția `getClientIp(request: NextRequest)` citește direct primul segment din antetul HTTP `X-Forwarded-For`:

```typescript
// lib/server/security/request.ts:8-19
export function getClientIp(request: NextRequest) {
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }

  return trimOrUnknown(request.headers.get("x-real-ip"));
}
```

Într-un server Node.js / Next.js de sine stătător (self-hosted fără proxy invers securizat care suprascrie forțat acest antet), antetul `X-Forwarded-For` este controlat în totalitate de clientul HTTP.

#### Scenariu de Atac
1. **Brute-force nelimitat pe Admin Login:**
   - Mecanismul de protecție din `app/api/admin/login/route.ts` impune limita de `LOGIN_ATTEMPT_LIMIT = 5` încercări la `10` minute, folosind cheia `admin:login:${ip}`.
   - Un atacator configurează un script care trimite cereri `POST /api/admin/login` cu parole diferite, adăugând la fiecare cerere: `X-Forwarded-For: 10.0.0.${index}`.
   - Funcția `checkRateLimit` alocă fiecărei cereri o cheie unică de găleată (`admin:login:10.0.0.1`, `admin:login:10.0.0.2` etc.).
   - **Rezultat:** Limita de 5 încercări este ocolită 100%. Atacatorul poate rula dicționare de parole fără nicio întrerupere HTTP 429.
2. **Spam în Baza de Date pe Contact:**
   - La fel, `/api/contact/messages/route.ts` folosește `contact:messages:submit:${ip}`. Atacatorul poate inunda tabelul `contact_messages` cu mii de mesaje generate automat.
3. **Falsificarea Forensic Audit Log:**
   - `audit-log.ts` înregistrează adresa IP returnată de `getClientIp`. Atacatorul poate înscrie orice IP fictiv în `data/_audit/admin-auth.log`, împiedicând investigarea incidentelor.

#### Remediere Recomandată
Trebuie validată proveniența conexiunii sau folosit mecanismul intern de IP din Next.js (`request.ip`), iar în caz de deployment în spatele unui Reverse Proxy (Nginx, Cloudflare), `X-Forwarded-For` trebuie extras doar dacă proxy-ul este de încredere (sau preluat ultimul hop / cel setat de gateway, de exemplu `cf-connecting-ip` în Cloudflare). Suplimentar, pe ruta de login se recomandă rate-limiting și pe baza numelui de utilizator (`admin:login:user:${username}`), nu exclusiv pe IP:

```diff
// În app/api/admin/login/route.ts
+  const usernameKey = parsedPayload?.data?.username ?? "unknown";
   const rateLimit = checkRateLimit({
-    key: `admin:login:${ip}`,
+    key: `admin:login:ip:${ip}`,
     limit: LOGIN_ATTEMPT_LIMIT,
     windowMs: LOGIN_ATTEMPT_WINDOW_MS,
   });
```

---

### [SEC-02] [HIGH] Risc Major de Denial of Service (OOM Crash & Umplere Disc) prin Upload Masiv de 600 MB

- **Fișiere afectate:**
  - [`lib/server/security/constants.ts`](file:///f:/Cata/Proiecte/LiceulTeoreticIonCantacuzino/lib/server/security/constants.ts#L9-L10)
  - [`next.config.ts`](file:///f:/Cata/Proiecte/LiceulTeoreticIonCantacuzino/next.config.ts#L71-L74)
  - [`app/api/admin/upload/route.ts`](file:///f:/Cata/Proiecte/LiceulTeoreticIonCantacuzino/app/api/admin/upload/route.ts#L170-L256)
  - [`app/api/admin/orar/parse/route.ts`](file:///f:/Cata/Proiecte/LiceulTeoreticIonCantacuzino/app/api/admin/orar/parse/route.ts#L118-L141)
  - [`lib/server/orar-parser.ts`](file:///f:/Cata/Proiecte/LiceulTeoreticIonCantacuzino/lib/server/orar-parser.ts#L2480-L2521)

#### Descrierea Vulnerabilității
În constantele aplicației și în configurația de server:
```typescript
// lib/server/security/constants.ts:9-10
export const MAX_PDF_SIZE_BYTES = 600 * 1024 * 1024; // 600 MB!
export const MAX_UPLOAD_BODY_BYTES = MAX_PDF_SIZE_BYTES + 256 * 1024;

// next.config.ts:71-74
const proxyClientMaxBodySize: ProxyBodySizeLimit =
  (process.env.ADMIN_PROXY_CLIENT_MAX_BODY_SIZE as ProxyBodySizeLimit | undefined) ?? "650mb";
```

În handler-ul de upload:
```typescript
// app/api/admin/upload/route.ts:234-235
const arrayBuffer = await file.arrayBuffer(); // Alocă 600 MB
const fileBuffer = Buffer.from(arrayBuffer);   // Alocă alți 600 MB în memorie Node.js
```

Ulterior, ruta `/api/admin/orar/parse/route.ts` citește acest PDF de pe disc și îl trimite către `parseOrarPdf`:
```typescript
// lib/server/orar-parser.ts:2484-2489
const transferableData = new Uint8Array(options.buffer.byteLength);
transferableData.set(options.buffer);
const parser = new PDFParse({ data: transferableData });
```

#### Scenariu de Atac
1. Un fișier PDF legitim pentru un orar de liceu sau o revistă școlară are între 1 MB și cel mult 25 MB.
2. Un utilizator autentificat (sau un cont administrativ compromis) încarcă un fișier PDF compus de 550-600 MB.
3. Node.js procesează cererea multipart:
   - Încarcă `ArrayBuffer` (600 MB).
   - Creează `Buffer` (600 MB) -> Total 1.2 GB memorie heap pentru o singură conexiune.
4. Când se apelează parserul de orar pe acest fișier, `pdfjs-dist` instanțiază structuri interne pentru toate fluxurile de pagini.
5. Memoria procesului Node.js depășește limita standard V8 (1.4 GB - 2 GB) și declanșează un `JavaScript heap out of memory`, prăbușind instanța Next.js (`SIGABRT` / crash complet).
6. Suplimentar, 5-10 astfel de încărcări pot umple complet spațiul de stocare al discului virtual/serverului, blocând tranzacțiile SQLite (`SQLITE_FULL`).

#### Remediere Recomandată
1. Reducerea limitei maxime de PDF la o valoare rezonabilă pentru mediul școlar: **25 MB** (sau maximum 50 MB pentru revistă).
2. Reducerea `proxyClientMaxBodySize` la `35mb`.
3. Verificarea numărului de pagini din PDF înainte de procesarea tabelară în `orar-parser.ts`.

---

### [SEC-03] [MEDIUM] Lipsa Invalidării Server-Side a Token-urilor JWT la Logout

- **Fișiere afectate:**
  - [`app/api/admin/logout/route.ts`](file:///f:/Cata/Proiecte/LiceulTeoreticIonCantacuzino/app/api/admin/logout/route.ts#L12-L32)
  - [`lib/server/security/auth.ts`](file:///f:/Cata/Proiecte/LiceulTeoreticIonCantacuzino/lib/server/security/auth.ts#L38-L88)
  - [`lib/server/security/constants.ts`](file:///f:/Cata/Proiecte/LiceulTeoreticIonCantacuzino/lib/server/security/constants.ts#L4)

#### Descrierea Vulnerabilității
Sesiunea de administrator folosește un JSON Web Token semnat HMAC-SHA256 (`HS256`) cu o durată de viață de 8 ore (`SESSION_DURATION_SECONDS = 28800`).

Când utilizatorul apasă „Deconectare”, endpoint-ul `POST /api/admin/logout` doar instruiește navigatorul să șteargă cookie-urile:
```typescript
// app/api/admin/logout/route.ts:22-23
const response = NextResponse.json({ ok: true }, { headers: noStoreHeaders() });
clearAdminSessionCookies(response);
```
Serverul este complet „stateless” în privința sesiunilor: nu există un tabel de revocare, un identificator unic `jti` invalidat sau un contor de generație de token per administrator în baza de date.

#### Scenariu de Atac
Dacă un token de sesiune este extras (de exemplu, dintr-un clipboard nesecurizat, interceptare în rețea locală non-HTTPS de dev sau un atac XSS pe un alt subdomeniu), atacatorul poate continua să folosească token-ul pentru a trimite cereri direct către API (modificare conținut, ștergere mesaje, upload fișiere) timp de **8 ore**, chiar dacă administratorul legitim s-a deconectat explicit.

#### Remediere Recomandată
1. Adăugarea unui identificator de versiune a sesiunii în tabelul `metadata` sau `settings` din SQLite (ex: `admin_session_version`).
2. Includerea acestei versiuni în payload-ul JWT.
3. La Logout sau schimbarea parolei, incrementarea versiunii în baza de date, invalidând instantaneu toate token-urile emise anterior.

---

### [SEC-04] [MEDIUM] Memory Leak și Risc de DoS în Structura In-Memory de Rate Limiting

- **Fișiere afectate:**
  - [`lib/server/security/rate-limit.ts`](file:///f:/Cata/Proiecte/LiceulTeoreticIonCantacuzino/lib/server/security/rate-limit.ts#L15-L27)

#### Descrierea Vulnerabilității
Mecanismul de rate limiting stochează intrările într-un `Map<string, BucketEntry>` global:
```typescript
// lib/server/security/rate-limit.ts:15-27
const buckets = new Map<string, BucketEntry>();

function cleanupExpiredBuckets(now: number) {
  if (buckets.size < 2500) {
    return;
  }

  for (const [key, entry] of buckets.entries()) {
    if (entry.resetAt <= now) {
      buckets.delete(key);
    }
  }
}
```

#### Scenariu de Atac
Dacă un atacator trimite 10.000 de cereri într-un interval scurt de 2 minute (de exemplu, rotind antetul `X-Forwarded-For`), toate intrările au `resetAt` stabilit în viitor (peste 5 sau 10 minute).
Când `buckets.size` depășește 2500, funcția `cleanupExpiredBuckets` parcurge map-ul, însă **nicio intrare nu este ștearsă** deoarece `entry.resetAt <= now` este fals. Harta continuă să crească neîngrădit în memorie, neexistând o limită superioară strictă (hard cap) sau un algoritm de evacuare de tip LRU (Least Recently Used).

#### Remediere Recomandată
Implementarea unei limite maxime fixe (ex. 5.000 de chei), iar la depășirea acesteia să se șteargă cele mai vechi intrări, indiferent dacă au expirat sau nu.

---

### [SEC-05] [MEDIUM] Ocolirea Validării de URL prin Căi Protocol-Relative (`//evil.com`)

- **Fișiere afectate:**
  - [`lib/server/validation/admin-content.ts`](file:///f:/Cata/Proiecte/LiceulTeoreticIonCantacuzino/lib/server/validation/admin-content.ts#L33-L48)
  - [`lib/admin-editor.ts`](file:///f:/Cata/Proiecte/LiceulTeoreticIonCantacuzino/lib/admin-editor.ts#L100-L120)

#### Descrierea Vulnerabilității
Funcțiile `isSafeUrl` din server și `isSafeAdminUrl` din editorul de administrare conțin logica:
```typescript
function isSafeUrl(value: string) {
  if (value === "#") return true;
  if (value.startsWith("/")) return true; // <-- Permite și "//"
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}
```

Șirul `//evil.com/phishing` începe cu `/`, ceea ce face ca funcția să returneze `true`. În browserele web moderne, `<a href="//evil.com">` sau `<img src="//evil.com">` este interpretat ca URL protocol-relative (`https://evil.com`), permițând injectarea de legături externe neautorizate în câmpurile unde erau permise doar resurse locale relative.

#### Remediere Recomandată
Verificarea strictă ca șirul să nu înceapă cu dublu slash:
```typescript
if (value.startsWith("/") && !value.startsWith("//")) {
  return true;
}
```

---

### [SEC-06] [LOW / Hardening] Directivă Content-Security-Policy Permisivă (`'unsafe-inline'` și Wildcard de Imagini)

- **Fișiere afectate:**
  - [`next.config.ts`](file:///f:/Cata/Proiecte/LiceulTeoreticIonCantacuzino/next.config.ts#L18-L34)

#### Descrierea Vulnerabilității
Configurația CSP include:
1. `script-src 'self' 'unsafe-inline'` chiar și în producție. Permiterea scripturilor inline anulează principalul beneficiu oferit de CSP împotriva Cross-Site Scripting (XSS).
2. `img-src 'self' data: blob: http: https:`. Permiterea oricărei origini `http:` și `https:` permite exfiltrarea de date prin etichete `<img>` (pingback / tracking pixels).

#### Remediere Recomandată
1. Restrângerea `img-src` la domeniile utilizate efectiv (`'self'`, `data:`, `blob:`, `https://images.unsplash.com`).
2. Trecerea pe un sistem bazat pe nonces pentru scripturile din Next.js.

---

### [SEC-07] [LOW] Inconsistență de Schemă: Câmpul `image` din Schema Profesorilor nu este Validat ca URL

- **Fișiere afectate:**
  - [`lib/server/validation/admin-content.ts`](file:///f:/Cata/Proiecte/LiceulTeoreticIonCantacuzino/lib/server/validation/admin-content.ts#L114)

#### Descrierea Vulnerabilității
În timp ce `newsItemSchema`, `projectItemSchema` și `galleryItemSchema` folosesc `safeUrl` pentru imagini, `teacherItemSchema` folosește:
```typescript
image: boundedString(2048).optional(),
```
Aceasta permite salvarea de șiruri arbitrare care nu sunt căi valide de imagine sau URL-uri sigure.

---

## 3. Puncte Forte de Securitate Identificate în Proiect

În cadrul auditului, s-au evidențiat practici excelente de securitate care trebuie menținute:

1. **Protecție Anti-CSRF Puternică:** Implementarea din `lib/server/security/csrf.ts` folosește comparare cu timp constant (`timingSafeEqual`) și impune validarea concomitentă a token-ului din cookie, a antetului HTTP `x-csrf-token` și a valorii conținute în payload-ul criptografic JWT.
2. **Validare Binară a Fișierelor Încărcate:** În `app/api/admin/upload/route.ts`, tipul de fișier nu este verificat doar prin extensie sau `file.type`, ci prin semnături magice binare (magic bytes) pentru PNG, JPEG, GIF, WebP și PDF.
3. **Imunitate la SQL Injection:** Toate operațiunile pe baza de date din `lib/server/sqlite-content.ts` folosesc interogări parametrizate cu `better-sqlite3`. Niciun parametru provenit de la utilizator nu este concatenat în instrucțiuni SQL.
4. **Protecție Anti-SSRF la Optimizarea Imaginilor:** Proxy-ul din `proxy.ts` validează riguros parametrii rutei `/_next/image`, permițând doar imagini locale din foldere prestabilite sau imagini Unsplash cu hostname și parametri ficși.
5. **Prevenirea Path Traversal la PDF-uri:** Ruta de parsare a orarului verifică riguros ca fișierul solicitat să se afle strict în `public/documents/` și să respecte expresia regulată `^[A-Za-z0-9._-]+\.pdf$`.

---

## 4. Revizuire a Calității Codului (Code Review)

### 4.1. Erori Active de Linting (React 19 & React Compiler Rules)
Rularea comenzii `npm run lint` relevă **11 erori active** care împiedică rularea curată a pipeline-ului de integrare continuă (CI):

| Fișier | Linie | Regulă | Cauză și Soluție |
| :--- | :--- | :--- | :--- |
| `components/admin/tabs/MessagesTabEditor.tsx` | 143 | `react-hooks/set-state-in-effect` | Apel direct `setSelectedMessageId(null)` în corpul `useEffect`. Se rezolvă prin derivarea stării în timpul randării. |
| `components/admin/tabs/MessagesTabEditor.tsx` | 197 | `react-hooks/immutability` | Mutație directă `window.location.href = ...` în hook/componentă. Trebuie folosit `router.push('/admin/login')`. |
| `components/admin/tabs/MessagesTabEditor.tsx` | 250 | `react-hooks/immutability` | Aceeași problemă la gestionarea răspunsurilor 401/403. |
| `components/shared/NewsFiltersForm.tsx` | 44, 48 | `react-hooks/set-state-in-effect` | Sincronizare sincronă a stării din props prin `useEffect`. În React 19 se recomandă folosirea stării controlate sau cheie (`key`) pe formular. |
| `components/shared/OrarTableClient.tsx` | 187, 195 | `react-hooks/set-state-in-effect` | Citirea din `localStorage` și setarea sincronă a stării în mount declanșează randări în cascadă. |
| `components/shared/OrarTableClient.tsx` | 197 | `react-hooks/exhaustive-deps` | Dependență lipsă `classQuery` în lista dependențelor `useEffect`. |

---

### 4.2. Fișiere Monolitice și Violări ale Principiului Responsabilității Unice (SRP)

Analizatorul determinist de cod a semnalat 4 fișiere care depășesc masiv pragurile standard de mentenanță (>500 linii, complexitate ciclomatică mare):

#### 1. `lib/server/orar-parser.ts` (2,740 linii — Scor: 0/100, Grad F)
- **Problema:** Fișierul combină decodarea PDF, parsarea de tabele, euristici text, potrivirea denumirilor de clase, asocierea profesorilor, rezolvarea automată a conflictelor de schimburi (Self-Healing Shift Resolver) și sortarea liniilor.
- **Impact:** Mentenanță extrem de dificilă. Orice modificare la un algoritm de detecție poate strica parsarea altor clase.
- **Recomandare:** Divizarea în:
  - `lib/server/orar/pdf-extractor.ts` (comunicarea cu `pdf-parse`)
  - `lib/server/orar/heuristics.ts` (normalizare text, detecție zile și intervale)
  - `lib/server/orar/conflict-resolver.ts` (algoritmul de rezolvare a suprapunerilor)
  - `lib/server/orar/index.ts` (orchestratorul principal)

#### 2. `lib/server/sqlite-content.ts` (1,531 linii — Scor: 36/100, Grad F)
- **Problema:** Conține funcțiile de citire/scriere pentru 10 entități complet diferite (`settings`, `news`, `projects`, `classes`, `teachers`, `gallery`, `documents`, `results`, `pages`, `messages`), fiecare cu maparea sa specifică de date și interogări SQL.
- **Problemă specifică:** Folosirea unui `statementCache` global (`Map<string, Database.Statement>`). Dacă conexiunea la baza de date este reinițializată sau utilizată în teste paralele, declarațiile pregătite pot rămâne legate de instanța veche.
- **Recomandare:** Separarea pe repository-uri dedicate per domeniu (ex: `lib/server/db/news.ts`, `lib/server/db/classes.ts` etc.).

#### 3. `app/admin/page.tsx` (769 linii — Scor: 55/100, Grad F)
- **Problema:** Conține logica întregului panou de administrare: selecția tab-urilor, normalizarea stărilor, salvarea datelor, parsarea cookie-urilor și gestionarea dialogurilor.
- **Eroare arhitecturală:** La linia 26 conține `export const runtime = "nodejs";`, deși componenta are la linia 1 directiva `"use client";`. În Next.js App Router, configurările de runtime sunt permise **doar** pe componente de server sau rute API; pe client sunt ignorate sau generează avertismente de compilare.

---

### 4.3. Atomicitatea Tranzacțiilor la Migrarea Bazei de Date

În [`lib/server/db-migrate.ts`](file:///f:/Cata/Proiecte/LiceulTeoreticIonCantacuzino/lib/server/db-migrate.ts#L116-L120):
```typescript
function applySnapshotToDb(db: Database.Database, snapshot: Record<AdminEntity, unknown>) {
  for (const entity of ADMIN_ENTITIES) {
    writeEntityToDb(db, entity, snapshot[entity]);
  }
}
```
Fiecare apel `writeEntityToDb` deschide propria tranzacție independentă. Dacă inserarea celei de-a 7-a entități eșuează (de exemplu, o eroare de schemă JSON în `documents.json`), primele 6 entități rămân inserate, dar marcajul de migrare nu este scris. La următoarea pornire, starea bazei de date devine inconsistentă.
**Soluție:** Împachetarea întregului `applySnapshotToDb` într-o tranzacție părinte:
```typescript
db.transaction(() => {
  for (const entity of ADMIN_ENTITIES) {
    writeEntityToDb(db, entity, snapshot[entity]);
  }
})();
```

---

## 5. Matricea de Riscuri și Clasificarea Constatărilor

| ID | Categorie | Descriere | Severitate | Efort Remediere |
| :--- | :--- | :--- | :--- | :--- |
| **SEC-01** | Securitate / Auth | Ocolire Rate Limit prin spoofing `X-Forwarded-For` pe `/api/admin/login` | **HIGH** | Scăzut (1-2 ore) |
| **SEC-02** | Securitate / DoS | Limită de upload 600 MB & crash OOM la parsare PDF | **HIGH** | Scăzut (1 oră) |
| **SEC-03** | Securitate / Sesiune | Lipsă invalidare server-side a sesiunii JWT la Logout | **MEDIUM** | Mediu (3-4 ore) |
| **SEC-04** | Securitate / DoS | Memory leak în map-ul de rate limit in-memory | **MEDIUM** | Scăzut (1 oră) |
| **SEC-05** | Securitate / Input | Ocolire validare URL prin adrese protocol-relative (`//`) | **MEDIUM** | Scăzut (30 min) |
| **SEC-06** | Securitate / CSP | Politică CSP permisivă (`'unsafe-inline'` în producție) | **LOW** | Mediu (2 ore) |
| **SEC-07** | Securitate / Date | Lipsă validare de tip `safeUrl` pe imaginile profesorilor | **LOW** | Scăzut (15 min) |
| **REV-01** | Calitate Cod / Lint | 11 erori ESLint și reguli de mutabilitate / efecte React 19 | **MEDIUM** | Mediu (2-3 ore) |
| **REV-02** | Arhitectură | Fișiere monolitice (`orar-parser.ts`, `sqlite-content.ts`) | **MEDIUM** | Ridicat (1-2 zile) |
| **REV-03** | Arhitectură | Directiva `export const runtime` pe componentă `"use client"` | **LOW** | Scăzut (5 min) |
| **REV-04** | Baze de Date | Lipsă tranzacție atomică globală la migrarea din JSON în SQLite | **LOW** | Scăzut (30 min) |

---

## 6. Plan de Acțiune Recomandat (Prioritizat)

### Faza 1: Remedierea Vulnerabilităților Imediate (Ziua 1)
1. **Securizarea Rate Limiting-ului:**
   - Adăugarea cheii pe bază de utilizator la login (`admin:login:user:${username}`).
   - Curățarea interpretării `X-Forwarded-For` în `lib/server/security/request.ts` pentru a nu acorda încredere oarbă oricărui IP trimis de client.
   - Limitarea dimensiunii maxime a map-ului de rate-limit la 5.000 de intrări cu evacuare LRU.
2. **Reducerea Limitei de Upload:**
   - Modificarea `MAX_PDF_SIZE_BYTES` în `lib/server/security/constants.ts` la `25 * 1024 * 1024` (25 MB).
   - Ajustarea `proxyClientMaxBodySize` în `next.config.ts` la `"35mb"`.
3. **Corectarea Validării URL:**
   - Actualizarea funcțiilor `isSafeUrl` și `isSafeAdminUrl` pentru a respinge căile care încep cu `//`.

### Faza 2: Corectarea Erorilor de Calitate și Linting (Zilele 2-3)
1. Rezolvarea celor 11 erori raportate de `npm run lint`:
   - Înlocuirea `window.location.href = ...` cu `router.push("/admin/login")` în `MessagesTabEditor.tsx`.
   - Eliminarea apelurilor sincrone `setState` din `useEffect` în `NewsFiltersForm.tsx` și `OrarTableClient.tsx`.
2. Ștergerea liniei `export const runtime = "nodejs";` din `app/admin/page.tsx`.
3. Împachetarea migrării din `db-migrate.ts` într-o tranzacție `better-sqlite3` atomică.

### Faza 3: Refactorizare Arhitecturală (Etapă Ulterioară)
1. Spargerea modulului `orar-parser.ts` în componente funcționale mici și testabile unitar.
2. Modularizarea `sqlite-content.ts` pe fișiere dedicate per entitate.

---

## 7. Verdict Final

- **Scor Calitate Cod:** 91.5 / 100 (**A-**)
- **Scor Securitate:** **B+**
- **Verdict Final Recomandat:** **Approve with suggestions (Aprobare condiționată de remedierea SEC-01, SEC-02 și a erorilor de linting).**
