# Vladizzii Tattoo

Portfolio and booking site for Vladizzii Tattoo, built with Next.js (App Router), Tailwind CSS, Prisma (PostgreSQL) and Vercel Blob.

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Environment variables (`.env`)

| Name | Used for |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection for Prisma |
| `BLOB_READ_WRITE_TOKEN` | Uploading and deleting gallery images in Vercel Blob |
| `ADMIN_PASSWORD` | Password for `/admin`; changing it logs out all admin sessions |
| `NEXT_PUBLIC_BACKGROUND_VIDEO_URL` | Optional: replaces the default background video URL |

## Structure

- `app/page.tsx`: home page; loads gallery images from the database
- `app/admin`: admin panel for uploading, replacing and deleting gallery images
- `app/actions`: server actions (login and logout, image upload, update and delete)
- `proxy.ts`: redirects `/admin` to the login page when there is no valid session
- `lib/auth.ts`: admin session token helpers
- `prisma/schema.prisma`: database schema
