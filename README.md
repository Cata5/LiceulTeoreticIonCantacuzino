# Liceul Teoretic Ion Cantacuzino Website

Next.js App Router project for the school website: news, classes, teachers
directory, documents, gallery, results and a school magazine, with a
SQLite-backed admin panel.

## Overview

A production-style website for Liceul Teoretic Ion Cantacuzino. Public pages
publish news, classes, teachers, documents, gallery, the school magazine,
e-learning and the timetable. Content is managed through an admin panel (JWT
sessions, bcrypt-hashed passwords) and stored in SQLite (better-sqlite3),
migrated from a legacy JSON data store by a one-time migration script that
refuses to run over existing data.

## Features

- Content entities: settings, news, classes, teachers, gallery, documents,
  results, pages
- Admin panel with JWT sessions and bcrypt password hashing
- SQLite storage with a guarded JSON → SQLite one-time migration
- Public pages: noutăți, clase, profesori directory, documente, galerie,
  revistă, e-learning, orar, istoric, ofertă educațională, orientare, contact
- Server-rendered pages with loading/error boundaries
- Theme toggle and animated reveals (framer-motion)

## Tech Stack

Next.js 16, React 19, TypeScript, better-sqlite3, JWT (jose), bcryptjs, zod,
Radix UI, framer-motion, pdf-parse

## Local setup

```bash
npm install
```

Configure environment variables (see **Admin Security Setup** below), then run
the one-time JSON → SQLite migration:

```bash
npm run db:migrate
```

Start the development server:

```bash
npm run dev
```

## SQLite storage

- Main local database file: `data/db.sqlite`
- WAL files (auto-generated): `data/db.sqlite-wal`, `data/db.sqlite-shm`
- Reusable DB module: `lib/db.ts`
- Content storage layer: `lib/server/content-store.ts`

At runtime the app uses SQLite for all content entities (settings, news,
projects, classes, teachers, gallery, documents, results, pages). The
migration key is stored in SQLite metadata; the runtime performs a one-time
safety check and imports JSON data only when the database is empty and the
migration was not marked yet.

## Admin Security Setup

- Generate an admin password hash:

```bash
npm run admin:hash
```

- Configure the admin auth values in `.env.local` per the template
  (`ADMIN_*` / JWT signing secret — see `.env.example`).

## Architecture

```
Public pages (noutăți · clase · profesori · galerie …)
    ↑ content-store.ts
SQLite (data/db.sqlite)
    ↑ admin panel (JWT + bcrypt) · migration guard
```

## Status

Active — school-specific content lives in the database and needs seeding for
a fresh deploy.
