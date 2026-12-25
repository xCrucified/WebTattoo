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
| `RESEND_API_KEY` | Optional: [Resend](https://resend.com) API key for booking emails. Without it, no email is sent |
| `BOOKING_NOTIFY_EMAIL` | Optional: where new booking requests are emailed (comma-separate several) |
| `BOOKING_FROM_EMAIL` | Optional: sender address on a domain verified in Resend, e.g. `Vladizzii Tattoo <booking@vladizzii.com>` |

## Structure

- `app/[lang]/page.tsx`: home page in every language; loads gallery images from the database
- `app/admin`: admin panel for uploading, replacing and deleting gallery images
- `app/actions`: server actions (login and logout, image upload, update and delete)
- `proxy.ts`: picks the language from the address and redirects `/admin` to the login page when there is no valid session
- `lib/auth.ts`: admin session token helpers
- `lib/notify.ts`: booking request emails (Resend)
- `app/actions/booking.ts`: booking requests (save, confirm, cancel)
- `prisma/schema.prisma`: database schema

## Languages

Polish (default, `/`), English (`/en`) and Ukrainian (`/uk`). The visitor's choice is kept in the `site-lang` cookie. The admin panel is in English only.

- Texts: `lib/i18n/dictionaries/pl.ts`, `en.ts`, `uk.ts`. Add a new text to `pl.ts` first; TypeScript then points out where it is missing.
- Language list and names: `lib/i18n/config.ts`
