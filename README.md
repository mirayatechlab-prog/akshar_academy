# Akshar Academy

React and TypeScript website with a Node.js content server and private admin panel.
Use Node.js 22.12 or newer.

## Local development

1. Run `npm ci`.
2. Copy `.env.example` to `.env.local` and set a unique `ADMIN_PASSWORD` of at least 12 characters.
3. Run `npm run server` in one terminal and `npm run dev` in another.
4. Visit `http://localhost:3000`. Open `/admin` and sign in with the configured password.

Vite forwards `/api` requests to the content server on port 3001. If you change the server port, update the proxy in `vite.config.ts` too.

## Managing content

At `/admin` you can publish or hide the announcement, add/update/delete teachers, maintain Class 10/12 yearly results, and manage the topper wall. Teacher, topper-wall, and board-topper photos can be uploaded directly (JPEG, PNG, or WebP, up to 5 MB), replaced, or removed. The editor shows a preview; use **Save and publish** to publish the selected photo. Existing HTTPS image URLs and root-relative asset paths also work. Each save publishes immediately. Open visitor tabs refresh content every minute and when focused.

Content starts from `src/data/defaultContent.json`. Published content is saved atomically to `data/content.json` (or `CONTENT_FILE`). The server rejects duplicate result years within a class, invalid percentages, and stale saves from another admin session. Reload the admin page after a conflict. Keep a backup of the content file and uploaded images. Uploads are stored in an `uploads` folder beside `CONTENT_FILE`, or in `UPLOAD_DIR` when configured, and served through `/api/images`. They are kept outside the build folder so rebuilding does not delete them. Replacing or removing a photo leaves the old file on disk to avoid breaking other records that use it; cancelled edits may also leave unused uploads.

Sessions expire after eight hours and when the server restarts. The admin password stays on the server; no credentials are included in the browser bundle. Login is rate limited. Anyone with the admin password can edit all managed content.

## Interactive Learning Lab

The home page's Learning Lab offers four keyboard-accessible, mobile-friendly activities: a balanced water reaction with molecule counts, ideal projectile motion with a flight-position slider, plant/animal cell diagrams with selectable structures, and a quadratic graph with adjustable coefficients. Each activity has a reset button and a short explanation. Physics assumes level launch/landing and no air resistance; cell diagrams are simplified. The lab loads as a separate frontend chunk and needs no external service or additional runtime dependency.

## Admission enquiries and Gmail notifications

The contact form saves enquiries to a private `enquiries.json` beside `CONTENT_FILE` (override with `ENQUIRIES_FILE`). It returns a server-generated reference only after saving. Repeated submissions with the same request ID do not create duplicate enquiries. Admin → Admission enquiries shows contact details, messages, status, and email notification status. You can mark requests contacted/closed, retry failed emails, or delete records. Keep this file outside the public web root and include it in private backups.

Set `SMTP_USER` to `arunkumarpatel2225@gmail.com`, `SMTP_PASS` to a Google App Password, and `ENQUIRY_EMAIL` to the notification recipient. Defaults are Gmail SMTP on port 465 with TLS. `MAIL_FROM` defaults to `SMTP_USER`; set it to the same Gmail address. Optional settings are documented in `.env.example`. Do not use a regular Google password or put credentials in any `VITE_` variable.

Google App Passwords require 2-Step Verification: https://support.google.com/accounts/answer/185833 . Gmail sending guidance: https://nodemailer.com/guides/using-gmail . Some accounts do not offer App Passwords; use an approved SMTP provider in that case.

Submissions remain saved when email is unconfigured or fails. A durable queue makes up to three automatic attempts with increasing delays while the app runs. After fixing settings, restart the app and use **Retry email** for records that exhausted their attempts. **Accepted by email server** means SMTP accepted the message, not guaranteed inbox delivery; check spam and delivery logs as needed. A crash after SMTP acceptance but before saving that status can cause a duplicate notification on retry. No live email is sent by the automated tests.

## Production

```sh
npm run lint
npm test
npm start
```

`npm test` builds the site and checks authentication, content validation, publishing, persistence, and public-page rendering.

The Node server serves both `dist` and `/api`, with `/admin` supported as a direct URL. Place it behind HTTPS, set `APP_ORIGIN` to the exact public origin (e.g. `https://academy.example.com`), and provide `ADMIN_PASSWORD` via your hosting secrets or `.env.local`. Production session cookies require HTTPS. Default port is 3001; configure `PORT` if needed.

Mount a persistent writable volume and set `CONTENT_FILE` to a file on that volume. Keep the uploads folder on that volume too (the default location beside `CONTENT_FILE` does this automatically). Use a **single server instance** with this file storage implementation. Multiple instances require a shared database and session store. Static-only hosting cannot run the admin API. `npm run preview` previews the static build only; it does not run the content server. Without the API, the public page shows the bundled sample content.

## cPanel deployment

Run `npm run package:cpanel` to create `release/aksharacademy-cpanel.zip`. See [the cPanel deployment guide](deploy/CPANEL.md) for `aksharacademy.mirayatech.in`. The hosting plan must support Node.js and a single app process.

## Current limitations

Demo requests require manual confirmation; submitting an enquiry does not reserve a confirmed time slot. Faculty profiles, SSC achievers, admission posters and video were imported from the supplied Akshar_Academy_content folder on 28 November 2026. The HSC Board 2026 poster confirms Yuvrajsinh Jadeja (Class 12 Science), 94.23 PR, featured prominently in the results section and the Class 12 topper list. Scores marked PR are percentile ranks; marks, grades, school names and years follow the workbook. The board-performance chart keeps its year controls and spotlight but uses each year’s highest documented percentile rank from the topper records, including tied leaders. SSC has supplied records for 2022–2026; HSC Science has a supplied record for 2026 only. Sample yearly cohort statistics have been removed. Admin may add verified cohort pass rates; documented PR results take precedence for the same class/year. Individual portrait filenames determine faculty photo assignments; the team poster appears to swap Jayraj and Tushar’s photos. Hitesh Sir’s portrait was isolated from the supplied science admission poster using the built-in image editor. Existing saved admin content takes precedence over bundled defaults; back it up and update it through the admin panel when deploying to an existing installation. Other marketing copy and testimonials still need academy verification.

The two 11:33 AM SSC posters supplied on 28 November add seven 2025 achievers: Roshni Rajput (88.22 PR), Lakshita Parmar (88.01 PR), Harshit Prajapati (87.17 PR), Soham Thakkar (87.8 PR), કિન્ના સલાટ (87.38 PR; name retained in Gujarati), Shrey Parekh (87.38 PR), and Tanvi Valand (80.56 PR). Portraits use the original poster pixels with CSS framing. The English poster lists Charvi as 90.80 PR and Shyam as 89.40 PR; their existing workbook values (90.87 and 89.46) remain pending academy verification.
