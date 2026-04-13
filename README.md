# Liceul Teoretic Ion Cantacuzino Website

Next.js App Router project for the school website.

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment variables:

- Copy `.env.example` to `.env.local`.
- Set admin authentication values as described in the Admin Security Setup section below.

3. Run the one-time JSON -> SQLite migration:

```bash
npm run db:migrate
```

4. Start development server:

```bash
npm run dev
```

## SQLite storage

- Main local database file: `data/db.sqlite`
- WAL files (auto-generated): `data/db.sqlite-wal`, `data/db.sqlite-shm`
- Reusable DB module: `lib/db.ts`
- Content storage layer: `lib/server/content-store.ts`

At runtime, the app uses SQLite for all content entities (settings, news, projects, classes, teachers, gallery, documents, results, pages).

The migration key is stored in SQLite metadata. Runtime performs a one-time safety check and can import JSON data only when the database is empty and migration was not marked yet.

## Migration commands

Run one-time migration:

```bash
npm run db:migrate
```

Force overwrite existing SQLite content from JSON source files:

```bash
npm run db:migrate -- --force
```

## Common scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run admin:hash -- "your-strong-password"
```

## Admin Security Setup

This project uses secure admin authentication for `/admin` and `/api/admin/*`.

1. Copy `.env.example` to `.env.local`.
2. Generate a bcrypt hash for your admin password:

```bash
npm run admin:hash -- "your-strong-password"
```

Use a password with at least 8 characters.

3. Set these required variables:

```env
# This file is a template only. Copy it to .env.local (or .env.production) for runtime.
# Password used to generate ADMIN_PASSWORD_HASH must be at least 8 characters.
# Escape all '$' characters in bcrypt hash values, example: \$2b\$12\$...
ADMIN_USERNAME=admin
ADMIN_PASSWORD_HASH=\$2b\$12\$replace_with_generated_hash
ADMIN_JWT_SECRET=replace_with_a_long_random_secret_at_least_32_chars
```

Note: escape every `$` in the bcrypt hash with `\$`, otherwise env expansion can break the hash.

Without these values, admin login is intentionally blocked.
