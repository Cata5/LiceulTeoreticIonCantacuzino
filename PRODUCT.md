# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary audience is the whole school community, served equally: current
students, parents, teachers, and the broader Pitești/Argeș public. Students
check the timetable, e-learning, news, and class pages. Parents follow news,
documents, and results. Prospective students and parents research the
educational offer and school history. Teachers and staff manage content
through the admin panel and reference the teacher directory. A second
operating audience is school administration / the site maintainer, who edits
news, classes, teachers, gallery, documents, results, and pages.

## Product Purpose

The official public website of Liceul Teoretic Ion Cantacuzino in Pitești,
published via a static GitHub Pages build. It presents the school to the
community, distributes current official information (news, documents, results,
timetable), showcases its offer and identity, and gives staff a private,
JWT-protected admin panel for editing all content — stored in SQLite with a
JWT/bcrypt auth layer and content managed in Romanian. A working static
deployment is the success condition for the public site; admin requires a
server runtime (dev or self-hosted).

## Positioning

A community-facing school site grounded in a real institutional story: the
successor of the Argeș sanitary-education school founded around the 1960s, known
as the Grup Scolar „Ion Cantacuzino" from 1994 and officially the Liceul
Teoretic „Ion Cantacuzino" since 2011. Its spiritual patron, Ion Cantacuzino,
is a founder of Romanian immunology; the site's hero carries the school's
own star metaphor ("Fii precum o stea, având propria ta lege și propria ta
traiectorie"). Nothing in content should undercut this institutional accuracy.

## Operating Context

Public: a Romanian high-school community site, read on desktop and mobile in
Romanian, light and dark themes. Content updates happen through the admin
panel by staff. The timetable is derived from uploaded schedule PDFs via an
in-app parser, alongside school-class metadata and contact messages that
arrive via the contact page and are reviewed in the admin panel. Deployment:
GitHub Actions builds a static export to GitHub Pages under the repo's base
path, stripping admin and API routes from that export; the same codebase runs
the full admin experience under `next dev` or a self-hosted server. Content
lives in `data/db.sqlite`, migrated one-time from legacy JSON files in
`data/`.

## Capabilities and Constraints

Confirmed public pages: home, ofertă educațională (liceu / postliceală),
noutăți with search/category/pagination, proiecte (+ detail pages), profesori
directory, clase (+ detail pages), documente, galerie, revistă, e-learning,
orar, rezultate (BAC / admitere / concursuri), extrascolare, istoric, orientare,
smartlab, contact.

Content entities: settings (navbar/site/footer), news, classes, teachers,
gallery, documents (incl. magazine issues and timetable), results, pages,
projects, contact messages. Admin: JWT sessions, bcrypt-hashed passwords, audit
and auth logging, file uploads, JSON node editing.

- Static GitHub Pages export removes `app/admin` and `app/api`, plus sitemap
  and robots, at build time — the live preview cannot authenticate or save.
- Site content is seeded/placeholder today: stats are not yet authoritative
  (a 52 vs. 80+ teacher-count discrepancy exists across sources), and the og
  image is a generic Unsplash photo. Real facts in place: name, address,
  phone, email, Facebook page, and the history content.
- The GitHub Pages build uses a repository base path; asset paths are resolved
  at runtime, and local image URLs in stored content follow the base-path
  scheme.
- Production headers enforce a strict Content-Security-Policy, frame
  restrictions, and other security headers.
- The site runs entirely in Romanian; dates, copy, and metadata are ro_RO.

## Brand Commitments

- School name: Liceul Teoretic „Ion Cantacuzino".
- Logo assets shipped in `public/logo/` in light and dark variants, used
  differently on desktop and mobile.
- Site/domain: liceulteoreticioncantacuzino.ro; email
  liceulteoreticioncantacuzino@yahoo.com; phone (+40 248) 282 250; address
  Str. Dr. Carol Davila nr. 1, Cartier Gavana III, Pitești, Argeș 110286;
  official Facebook page (Sanitar.Ion.Cantacuzino.Pitesti).
- Patron: Ion Cantacuzino, physician and immunologist, framed as a scientific
  and spiritual founder of the institution's identity.
- The hero tagline is the school's own star metaphor; keep it truthful to the
  school, never invented testimonials or inflated claims.

## Evidence on Hand

Real, in the repository: school identity and history
(`app/istoric-liceu/page.tsx`), contact details and social links
(`lib/site.ts`, settings), logo assets (`public/logo/`), the nav/footer link
structure, and the admin/auth implementation (JWT, bcrypt, audit logs).
Placeholder to be replaced with authoritative school data: the home stats grid
(`data/temp/pages.json`: Elevi 1,200+, Promovabilitate BAC 91%, Proiecte 15,
and a teacher count that disagrees — 52 in pages.json vs 80+ in the
`lib/content.ts` fallback), the generic Unsplash og image, and any seed news.
Must not be fabricated in future work: statistics, results figures, or proof
of the school's performance beyond what staff confirm.

## Product Principles

1. Public trust first: official information must stay accurate, current, and
   attributable to the school; never invent data or claims.
2. Serve all audiences equally: no community member (student, parent, teacher,
   or citizen) is secondary, and no surface should optimize one at another's
   expense.
3. Content is product: the site is a publishing medium, so the admin workflow
   and the data model are as important as the rendered pages.
4. Institutional heritage with modern expectations: honor the school's
   sanitary-school legacy and Ion Cantacuzino identity while presenting it to a
   contemporary, mobile-first parent and student audience.
5. Static-public, dynamic-admin split is real: anything the public build loses
   at export must not break the reading experience; the admin surface lives on
   the server runtime where auth exists.