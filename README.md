This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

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
