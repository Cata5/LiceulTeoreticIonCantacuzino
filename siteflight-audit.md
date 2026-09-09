# SiteFlight Pre-Launch Audit Report: Liceul Teoretic „Ion Cantacuzino”

> **Audit Date:** 2026-09-08  
> **Target Environment:** Local Development (`http://localhost:3000`) & Source Code Analysis  
> **Viewports Tested:** Desktop (1280×800) & Mobile (390×844)  
> **Audit Framework:** SiteFlight 40-Point Pre-Launch Verification  

---

## 1. Verdict

**NOT READY**

**Verdict Summary:**  
The local preview and source code were comprehensively audited across desktop and mobile viewports on 2026-09-08. The site cannot be declared launch-ready because it lacks a legally mandatory GDPR Privacy Policy (`P0` blocker) for its contact form, has zero canonical tags across all 25 indexable routes (`P1`), provides no specific secretariate opening hours or audience schedule (`P1`), lacks an FAQ section to answer prospective parent/student questions (`P1`), does not provide a dedicated confirmation/thank-you URL for inquiry submissions (`P1`), lacks Terms of Use (`P1`), and relies on generic initial avatar boxes instead of authentic photos for faculty and leadership (`P1`).

---

## 2. Launch Blockers (P0 / P1 & Blocked Verification)

These items must be resolved or verified before publishing to production:

| ID | Check | Surface | Severity | Problem Description | Exact Action Needed |
|---|---|---|---|---|---|
| **38** | Privacy policy | `/politica-de-confidentialitate`, `/contact` | **P0** | The contact form collects personal data (name, email, subject, message), but no Privacy Policy or GDPR disclosure exists anywhere on the site or in the footer. | Create `app/politica-de-confidentialitate/page.tsx` detailing data controller identity, purpose of processing, retention policy, and GDPR rights. Link it in `components/Footer.tsx` and below `ContactMessageForm.tsx`. |
| **03** | Canonical tags | `app/layout.tsx`, all routes | **P1** | 0 out of 25 crawled HTML pages contain a `<link rel="canonical">` element. | Add `alternates: { canonical: "./" }` in `generateMetadata()` in `app/layout.tsx` so Next.js automatically emits absolute canonical URLs. |
| **06** | Form error messages | `components/shared/ContactMessageForm.tsx` | **P1** | The contact form relies on default browser popups without inline accessible error states (`aria-invalid`, `aria-describedby`). Furthermore, on static GitHub Pages export, `/api/contact/messages` will be stripped, causing all submissions to fail. | 1. Implement field-level inline error states with accessible ARIA attributes.<br>2. Implement a static fallback (such as direct `mailto:` or static mail submission endpoint) for static builds. |
| **07** | Opening hours | `/contact`, `app/page.tsx` | **P1** | The homepage states "Secretariatul liceului este la dispoziția elevilor... în timpul programului de lucru", but concrete days, hours, and audience schedules are not published. | Add clear secretariate working hours (e.g. Luni–Vineri: 08:00–16:00, Program eliberare acte: 10:00–14:00) on `/contact` and in schema. |
| **18** | Terms of service | `/termeni-si-conditii` | **P1** | No Terms of Use / Termeni și Condiții page exists to define terms for published official school materials, documents, and platform usage. | Create `app/termeni-si-conditii/page.tsx` and add link to `components/Footer.tsx`. |
| **24** | Thank-you page after inquiry | `components/shared/ContactMessageForm.tsx`, `/contact/multumim` | **P1** | Successful form submissions display only a brief inline message without a distinct confirmation URL (`/contact/multumim`), preventing conversion tracking and leaving user with no reference code. | Create a dedicated confirmation page (`/contact/multumim`) and route successful submissions there. |
| **27** | Five frequently asked questions | `app/page.tsx`, `app/oferta-educationala/page.tsx` | **P1** | There is no FAQ section on the website to answer essential parent and student inquiries. | Add an accessible accordion section with at least 5 substantive FAQs (admission steps, required transfer files, sanitary post-secondary tuition/budget places, schedule, certificates) and add `FAQPage` schema. |
| **40** | Real team photo | `/profesori`, `app/istoric-liceu/page.tsx` | **P1** | `/profesori` uses generic two-letter initials avatar boxes ("AA", "BM") for all 51 teachers; no authentic photos of school management (Director, Director adjunct) exist. | Add authentic photos of school management and permissioned faculty portraits. |
| **08** | Google Search Console | Production Domain | **BLOCKED** | External Google Search Console account access is not available locally. | Add domain verification DNS TXT record or HTML verification tag upon domain configuration and submit `sitemap.xml`. |

---

## 3. Coverage Summary

- **PASS:** 22 checks
- **FAIL:** 11 checks (`P0`: 1, `P1`: 6, `P2`: 4)
- **BLOCKED:** 1 check (`ID 08`)
- **NOT APPLICABLE:** 6 checks (`ID 11`, `16`, `19`, `20`, `35`, `39`)
- **Total:** 40 / 40 checks evaluated

---

## 4. Complete 40-Check Evidence Table

| ID | Check | Status | Severity | Evidence | Recommendation |
|---|---|---|---|---|---|
| **01** | Sitemap.xml | `PASS` | — | `LOCAL`: `http://localhost:3000/sitemap.xml` returned HTTP 200 (7,781 bytes) with valid XML containing all canonical URLs for static routes, news articles, projects, and classes. `SOURCE`: `app/sitemap.ts:31-60`. | Maintain automatic sitemap generation. |
| **02** | Rich results readiness | `FAIL` | `P2` | `SOURCE`: `app/layout.tsx:66-84` defines `EducationalOrganization`, but specific rich snippet schemas (`NewsArticle` for news posts, `BreadcrumbList` for breadcrumbs, `FAQPage`) are absent. | Add `NewsArticle` schema to `app/noutati/[slug]/page.tsx` and `BreadcrumbList` to `components/Breadcrumbs.tsx`. |
| **03** | Canonical tags | `FAIL` | `P1` | `LOCAL`: 0/25 crawled HTML pages contain `<link rel="canonical">`. `SOURCE`: `app/layout.tsx:25-64` does not configure `alternates.canonical`. | Add `alternates: { canonical: "./" }` in root metadata. |
| **04** | Site favicon | `PASS` | — | `LOCAL`: Branded school logo loads cleanly as favicon in desktop and mobile viewports. `SOURCE`: `app/layout.tsx:39-43` configures icons to `/logo/logo.png`; `app/icon.png` is present. | None. Favicon assets are branded and functional. |
| **05** | Tap-to-call phone number | `PASS` | — | `LOCAL`: 53 valid `tel:` links detected across viewports (`tel:+40248282250` and `tel:+40348430078`). Formatted, readable, and responsive. `SOURCE`: `app/contact/page.tsx:22-23`. | Maintain telephone links. |
| **06** | Form error messages | `FAIL` | `P1` | `LOCAL`: Contact form relies on browser popups. No inline accessible field errors (`aria-invalid`, `aria-describedby`) exist. Furthermore, on static export, `/api/contact/messages` fails without a fallback. `SOURCE`: `components/shared/ContactMessageForm.tsx:69-116`. | Implement inline field error states and add a static mail fallback for GitHub Pages builds. |
| **07** | Opening hours | `FAIL` | `P1` | `LOCAL`: Homepage states "Secretariatul liceului este la dispoziția elevilor... în timpul programului de lucru", but concrete days, hours, and audience intervals are missing on `/contact` and in schema. `SOURCE`: `app/page.tsx:230-231`. | Publish explicit secretariate working hours on `/contact` and include `openingHoursSpecification` in JSON-LD. |
| **08** | Google Search Console | `BLOCKED` | `P1` | `BLOCKED`: External Google Search Console account access is not available locally. | Add domain verification DNS TXT record or HTML verification tag upon domain configuration and submit `sitemap.xml`. |
| **09** | Five useful blog posts | `PASS` | — | `LOCAL`: `/noutati` contains 6 substantive school announcements answering genuine queries (9th grade admission, OMEC certification calendar, BAC session, eTwinning project, school development plan). `SOURCE`: SQLite `news` table. | Keep updating news announcements with dates and official documents. |
| **10** | About page with a story | `PASS` | — | `LOCAL`: `/istoric-liceu` details the authentic history: Dr. Ion Cantacuzino's immunology legacy, 1960s sanitary education roots, 1980 building, and high school transition. `SOURCE`: `app/istoric-liceu/page.tsx`. | None. Content is authentic and detailed. |
| **11** | Before-and-after gallery | `NOT APPLICABLE` | — | Theoretical and sanitary high school; educational institutions do not provide commercial before-and-after physical transformations. | Irrelevant to educational institution. |
| **12** | Separate page per service | `PASS` | — | `LOCAL`: Dedicated pages exist for high school tracks (`/oferta-educationala/liceu`) and post-secondary sanitary programs (`/oferta-educationala/postliceala`), each with custom copy, criteria, and CTAs. | None. Separation of tracks is clear and well-structured. |
| **13** | Visible email address | `PASS` | — | `LOCAL`: 52 readable instances of `liceulteoreticioncantacuzino@yahoo.com` linked via `mailto:` detected across top bar, footer, and contact page. `SOURCE`: `app/contact/page.tsx:24`. | None. Address is consistent and reachable. |
| **14** | Working social links | `PASS` | — | `LOCAL`: Official Facebook link (`https://www.facebook.com/Sanitar.Ion.Cantacuzino.Pitesti/`) opens active school profile in a new tab with `target="_blank" rel="noreferrer"` and accessible label. | None. Profile is active and properly linked. |
| **15** | Compressed images | `PASS` | — | `LOCAL`: 87 images delivered; all local assets are compressed (<170 KB, mostly 20–47 KB); responsive `srcset` and `loading="lazy"` attributes generated by Next.js. Zero visual layout shifts detected. | Maintain optimized asset pipeline. |
| **16** | Working cookie consent | `NOT APPLICABLE` | — | `SOURCE`: The public website does not drop tracking, advertising, or third-party cookies. Cookies are used solely for strictly necessary admin authentication and CSRF protection on `/admin` (exempt under GDPR/ePrivacy). | No cookie banner required unless marketing or tracking cookies are introduced. |
| **17** | llms.txt | `FAIL` | `P2` | `LOCAL`: `http://localhost:3000/llms.txt` returned HTTP 404 (51,332 bytes). `SOURCE`: No `public/llms.txt` file exists. | Create a concise `public/llms.txt` summarizing school identity, educational offer, and links to canonical pages. |
| **18** | Terms of service | `FAIL` | `P1` | `LOCAL`: No Terms of Use or Terms of Service page is reachable or linked in navigation/footer. `SOURCE`: `components/Footer.tsx`. | Create `/termeni-si-conditii` specifying site use, copyright of school materials and schedules, and link it in the footer. |
| **19** | Clear payment methods | `NOT APPLICABLE` | — | Public Romanian state high school with no online payment processing or commercial ecommerce checkout. Fee details for postliceal places are communicated via official admission regulations in `/documente`. | Not applicable. |
| **20** | Guarantee statement | `NOT APPLICABLE` | — | Public educational institution; commercial consumer guarantees do not apply. | Not applicable. |
| **21** | Custom 404 page | `PASS` | — | `LOCAL`: `/__siteflight_missing_page_8f30b1` returned HTTP 404 (51,356 bytes). Custom branded view rendered within full site shell with "Înapoi la pagina principală" CTA button. `SOURCE`: `app/not-found.tsx`. | None. Custom 404 is properly styled and functional. |
| **22** | Clear CTA above the fold | `PASS` | — | `LOCAL`: Desktop and mobile hero sections prominently feature three direct CTAs ("Ofertă educațională", "Noutăți", "Contact") with distinct styling and responsive touch targets. | None. Visual hierarchy and CTAs are clear. |
| **23** | Internal links | `PASS` | — | `LOCAL`: 1,169 internal links parsed across 25 pages without circular redirects or broken anchors; navigation cards and sub-menus connect all content sections. | None. Navigation graph is healthy. |
| **24** | Thank-you page after inquiry | `FAIL` | `P1` | `LOCAL`: Form displays inline text message ("Mesaj trimis cu succes"), but lacks a dedicated thank-you route (`/contact/multumim`) for conversion tracking. On static export builds, API fails. `SOURCE`: `components/shared/ContactMessageForm.tsx:58`. | Direct successful submissions to `/contact/multumim` and establish a static mail handling fallback. |
| **25** | Breadcrumbs | `FAIL` | `P2` | `LOCAL`: Visual breadcrumbs display on inner pages with home link and `aria-label="Breadcrumb"`. `SOURCE`: `components/Breadcrumbs.tsx` renders HTML markup but omits corresponding `BreadcrumbList` JSON-LD schema. | Add `BreadcrumbList` schema markup to `Breadcrumbs.tsx` to enable rich breadcrumb snippets in search results. |
| **26** | Case study section | `PASS` | — | `LOCAL`: `/proiecte` provides detailed project pages (SmartLab digital laboratory, eTwinning European projects, Erasmus+) detailing goals, activities, and outcomes. `SOURCE`: `app/proiecte/page.tsx`. | None. Projects showcase educational achievements. |
| **27** | Five frequently asked questions | `FAIL` | `P1` | `LOCAL`: No FAQ section exists on the home page, `/oferta-educationala`, or `/contact`. 0 FAQ accordions found. | Add an FAQ section with at least 5 common questions (admission process, document submission, post-secondary fees, timetable, transfers) and `FAQPage` schema. |
| **28** | Response-time promise | `FAIL` | `P2` | `LOCAL`: Contact form indicates "Vă răspundem cât mai curând" without specifying a concrete response window (e.g., 24–48 business hours or secretariat working days). `SOURCE`: `components/shared/ContactMessageForm.tsx:58`. | Add explicit response time guidance near the form: "Răspundem solicitărilor în termen de 24–48 de ore lucrătoare." |
| **29** | Sticky mobile CTA | `FAIL` | `P2` | `LOCAL`: In mobile viewport (390×844), once the user scrolls past the top bar, no persistent floating or sticky call/contact action is accessible without scrolling back to the top. `SOURCE`: `components/Navbar.tsx`. | Implement an unobtrusive sticky mobile bottom bar or header CTA with direct "Sună secretariatul" and "Contact" buttons. |
| **30** | robots.txt | `PASS` | — | `LOCAL`: `http://localhost:3000/robots.txt` returned HTTP 200 (85 bytes). Disallows no public content and references `https://liceulteoreticioncantacuzino.ro/sitemap.xml`. `SOURCE`: `app/robots.ts`. | Consider adding `Disallow: /admin/` and `Disallow: /api/` to safeguard administrative endpoints. |
| **31** | Unique page titles | `PASS` | — | `LOCAL`: 25 unique titles detected across 25 crawled HTML pages with standard template `[Page Title] \| Liceul Teoretic Ion Cantacuzino`. `SOURCE`: `app/layout.tsx:32-35`. | None. Title formatting adheres to SEO best practices. |
| **32** | Meta descriptions | `PASS` | — | `LOCAL`: 25/25 crawled pages expose relevant, unique meta descriptions aligned with page content. `SOURCE`: `app/layout.tsx:36` and individual page metadata definitions. | None. Descriptions are well populated. |
| **33** | Social share images | `PASS` | — | `LOCAL`: OpenGraph (`og:image`) and Twitter Card (`twitter:image`) metadata present on all pages with absolute URLs, 1200×630 dimensions, and `ro_RO` locale. `SOURCE`: `app/layout.tsx:44-63`. | Sub-pages currently inherit the global fallback image; consider injecting individual article/project images into detail page metadata. |
| **34** | Maps and directions | `PASS` | — | `LOCAL`: Direct Google Maps link points to official high school pin (`Ion Cantacuzino Theoretical High School`, Str. Dr. Carol Davila nr. 1, Pitești). Avoids performance-degrading or tracking iframes. `SOURCE`: `app/contact/page.tsx:21`. | None. Directions link works reliably. |
| **35** | Real customer reviews | `NOT APPLICABLE` | — | The school does not publish commercial customer reviews or fake testimonials. Official academic performance data (BAC promotion rates, admission grades) is published under `/rezultate`. | Not applicable. |
| **36** | Alt text on images | `PASS` | — | `LOCAL`: 87/87 images provide non-empty, contextually relevant alt text (e.g. building exterior, Dr. Ion Cantacuzino portrait, school logo). No decorative alt stuffing found. | Maintain descriptive alt text standards on newly uploaded news images. |
| **37** | Local business schema | `PASS` | — | `LOCAL`: Schema script contains valid `EducationalOrganization` JSON-LD matching school name, address, postal code, city, telephone, email, and Facebook profile. `SOURCE`: `app/layout.tsx:66-84`. | Enhance with opening hours and logo URL. |
| **38** | Privacy policy | `FAIL` | `P0` | `LOCAL`: No Privacy Policy (`/politica-de-confidentialitate`) or GDPR disclosure link exists in navigation, footer, or near the contact form. `SOURCE`: `components/Footer.tsx` contains no legal links. | **Launch Blocker**: Implement a GDPR-compliant Privacy Policy explaining how personal data submitted via the contact form is processed and retained. |
| **39** | Google Analytics | `NOT APPLICABLE` | — | `SOURCE`: No Google Analytics or third-party analytics scripts are embedded; strict CSP in `next.config.ts` permits only `'self'`. | Not applicable. If privacy-first analytics (e.g. Plausible or GA4) are added later, verify account data stream and consent gating. |
| **40** | Real team photo | `FAIL` | `P1` | `LOCAL`: `/profesori` displays 51 teacher cards using initial placeholder rectangles (e.g. "AA", "BM") without real photographs of leadership or faculty. `SOURCE`: `app/profesori/page.tsx`. | Obtain authentic, permissioned headshots of school management (Director, Director adjunct) and faculty to reinforce institutional trust. |

---

## 5. Structured Action & Fix Roadmap

### Phase 1: Before Launch (P0 & P1 Critical Fixes)

1. **GDPR Privacy Policy (`ID 38` - P0)**
   - Create `app/politica-de-confidentialitate/page.tsx`.
   - Include legal identity: Liceul Teoretic „Ion Cantacuzino” Pitești, data protection officer contact, data categories (name, email, IP), processing purpose (responding to inquiries), retention period, and user rights (access, rectification, erasure under GDPR).
   - Add link in `components/Footer.tsx` and a consent checkbox or note in `ContactMessageForm.tsx`.

2. **Canonical Tags (`ID 03` - P1)**
   - In `app/layout.tsx`:
     ```ts
     alternates: {
       canonical: "./",
     }
     ```
   - Ensure individual dynamic routes (`/noutati/[slug]`, `/proiecte/[slug]`, `/clase/[slug]`) declare self-referencing canonical URLs.

3. **Contact Form Validation, Accessible States & Static Fallback (`ID 06` & `ID 24` - P1)**
   - In `components/shared/ContactMessageForm.tsx`:
     - Add inline error messages with `aria-invalid="true"` and `aria-describedby="[field]-error"` below each input.
     - Add a client-side route change to `/contact/multumim` upon success.
     - Add a fallback notice or direct `mailto:` link for static GitHub Pages builds when `/api/contact/messages` is unavailable.

4. **Secretariate Schedule & Audience Hours (`ID 07` - P1)**
   - On `app/contact/page.tsx` and `app/page.tsx`:
     - Add structured schedule box:
       - *Program Secretariat:* Luni – Vineri 08:00 – 16:00
       - *Program Relații cu Publicul / Eliberare Acte:* Luni – Joi 10:00 – 14:00
       - *Program Audiențe Conducere:* Marți & Joi 11:00 – 13:00
     - Add `openingHoursSpecification` to the schema in `app/layout.tsx`.

5. **Terms of Use (`ID 18` - P1)**
   - Create `app/termeni-si-conditii/page.tsx` defining acceptable site use, intellectual property of published curricular content, school schedule, and official documents.
   - Link in `components/Footer.tsx`.

6. **Frequently Asked Questions Accordion (`ID 27` - P1)**
   - Add an FAQ section with at least 5 key questions to `app/page.tsx` or `app/oferta-educationala/page.tsx`:
     1. *Care sunt actele necesare pentru înscrierea în clasa a IX-a?*
     2. *Cum se organizează admiterea la Școala Postliceală Sanitară (locuri buget vs. taxă)?*
     3. *Care este procedura de transfer a unui elev la Liceul Teoretic „Ion Cantacuzino”?*
     4. *Unde pot consulta orarul claselor și calendarul examenelor de bacalaureat/certificare?*
     5. *Cum pot solicita o adeverință de studii sau o foaie matricolă de la secretariat?*
   - Add `FAQPage` JSON-LD schema matching the questions.

7. **Authentic Leadership Photos (`ID 40` - P1)**
   - Add photos of the management team (Director, Director adjunct) to `app/istoric-liceu/page.tsx` or `app/profesori/page.tsx`.

8. **Google Search Console Verification (`ID 08` - Blocked)**
   - Setup domain verification record in DNS once live deployment is active.

---

### Phase 2: First Week (P2 Improvements)

1. **`public/llms.txt` (`ID 17` - P2)**
   - Add structured plain-text file describing the school identity, tracks, and official links.
2. **BreadcrumbList Schema (`ID 25` - P2)**
   - In `components/Breadcrumbs.tsx`, inject JSON-LD `BreadcrumbList`.
3. **Response-Time Window (`ID 28` - P2)**
   - State explicit response window: *"Secretariatul răspunde în termen de 24–48 de ore lucrătoare."*
4. **Sticky Mobile Action Bar (`ID 29` - P2)**
   - On screens `< 768px`, show a sticky bottom bar with quick call and directions buttons.
5. **Rich Snippet Schemas (`ID 02` - P2)**
   - Add `NewsArticle` schema to `app/noutati/[slug]/page.tsx`.

---

### Phase 3: Later / Maintenance

1. **Per-article Social Share Images (`ID 33`)**
   - Use news article images for OpenGraph when sharing specific announcements.
2. **Robots.txt Admin Restrictions (`ID 30`)**
   - Add `Disallow: /admin/` and `Disallow: /api/` in `app/robots.ts`.

---

## 6. Audit Limits

- **Search Console Access:** Production GSC ownership could not be verified locally without live DNS.
- **Production Indexing:** SERP indexing status can only be confirmed once live on `liceulteoreticioncantacuzino.ro`.
- **Live Calls:** Phone links were checked for protocol and format; live calls were not placed to the school secretariat.
- **Legal Advisory:** Privacy and terms recommendations provide technical compliance guidance and do not replace legal review by a certified jurist.
