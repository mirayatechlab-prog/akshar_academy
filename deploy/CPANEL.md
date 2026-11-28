# Deploy Akshar Academy to cPanel

Target: https://aksharacademy.mirayatech.in

This deployment requires Node.js hosting (Setup Node.js App, Application Manager, or an equivalent supported Node.js service), HTTPS, persistent storage, and **one Node.js app process**. Uploading the frontend alone will not provide the admin panel or image uploads.

## 1. Create the subdomain and enable HTTPS

In cPanel → Domains → Create A New Domain, enter `aksharacademy.mirayatech.in`. Disable sharing the main domain's document root. Give this subdomain its own document root, such as `public_html/aksharacademy`.

Ensure the `aksharacademy` DNS record points to the cPanel hosting server. If the domain's DNS is managed elsewhere, update the record at that provider; use the server IP shown by your hosting provider. Leave other domain records unchanged.

Issue an SSL certificate using your host's AutoSSL interface (SSL/TLS Status, or SSL/TLS Certificates → Wizard in newer cPanel interfaces), then enable Force HTTPS Redirect for this subdomain. Verify HTTPS works before testing login; production admin cookies require it.

## 2. Upload the production package

Build locally:

```sh
npm run package:cpanel
```

Upload `release/aksharacademy-cpanel.zip` through File Manager to `/home/CPANEL_USERNAME/akshar-academy` and extract **there**. Substitute your actual cPanel username throughout this guide. Keep this application directory outside `public_html` and outside the subdomain's public document root.

The archive includes the built frontend, Node server, initial content, and a Passenger-compatible `app.js` startup file. It contains no local passwords, `node_modules`, saved content, or uploaded photos. The SMTP library is bundled under `server/vendor/nodemailer`, including its licence, so no production npm install is required. Do not run the source project's build command on this production package; it is already built.

If migrating edits already made locally, copy your existing content file and uploads to the storage location in step 3 separately, once. For later releases, preserve the live content file and uploads rather than replacing them.

## 3. Configure the Node application

For **Setup Node.js App**, create an application with:

| Setting | Value |
| --- | --- |
| Node version | 22.12 or newer, preferably the latest available 22.x or 24.x |
| Application mode | Production |
| Application root | `akshar-academy` (relative to the cPanel home directory) |
| Application URL | `aksharacademy.mirayatech.in`, path `/` |
| Application startup file | `app.js` |

For **Application Manager**, register the same application root and domain with base URL `/` and production mode. The package deliberately uses the conventional `app.js` CommonJS entry point; it dynamically imports the ESM server. The hosting provider must make Node.js 22.12+ available to Passenger. Host-managed environments can differ, so verify the selected runtime rather than relying on a system-wide default.

Add these environment variables in the Node app configuration:

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `APP_ORIGIN` | `https://aksharacademy.mirayatech.in` |
| `ADMIN_PASSWORD` | A new unique strong password of at least 12 characters |
| `CONTENT_FILE` | `/home/CPANEL_USERNAME/akshar-academy-data/content.json` |
| `UPLOAD_DIR` | `/home/CPANEL_USERNAME/akshar-academy-data/uploads` |

Create `/home/CPANEL_USERNAME/akshar-academy-data` with File Manager, owned and writable by your cPanel user. The server creates the content file and uploads folder when you save content or upload a photo. These must not be publicly served directories. Back them up regularly. The supplied `.env.production.example` is a reference only; the startup script does not load it. Configure the variables in cPanel.

**Single-process requirement:** this implementation keeps login sessions and current content in memory and saves content to one JSON file. Ask your host to limit this application to one Passenger process. Do not enable clustering or autoscaling. The global Apache Passenger setting is `PassengerMaxInstancesPerApp 1`, which requires the hosting provider's configuration; do not paste it into `.htaccess`. Do not change settings for other hosted applications. If the provider cannot offer a single-process configuration, shared session/content coordination must be implemented before deploying this version.

Start or restart the application through cPanel. Passenger manages the listening port; do not expose port 3001 publicly or run a second `npm start` process in parallel.

## 4. Enable Gmail enquiry notifications

In the Node.js application's environment variables, add:

| Variable | Value |
| --- | --- |
| `ENQUIRIES_FILE` | `/home/CPANEL_USERNAME/akshar-academy-data/enquiries.json` |
| `SMTP_HOST` | `smtp.gmail.com` |
| `SMTP_PORT` | `465` |
| `SMTP_SECURE` | `true` |
| `SMTP_USER` | `arunkumarpatel2225@gmail.com` |
| `SMTP_PASS` | A Google App Password for this Gmail account |
| `MAIL_FROM` | `arunkumarpatel2225@gmail.com` |
| `ENQUIRY_EMAIL` | `arunkumarpatel2225@gmail.com` |

For this account, replace `CPANEL_USERNAME` with `mirayate`. Keep the current application folder's exact spelling (e.g. `/home/mirayate/Akshar-academy`) when updating the app files.

Enable Google 2-Step Verification, then create an App Password at https://myaccount.google.com/apppasswords . Google instructions: https://support.google.com/accounts/answer/185833 . Enter this password **only in cPanel's server environment variables**. Do not share it in chat, add it to frontend code, or use your regular Google password. Restart the Node application after saving the settings.

If mail does not send, ask the host whether outbound TLS connections to `smtp.gmail.com:465` are allowed. The inbox shows email failures and lets you retry. Enquiries are still saved when email is unavailable. Pending notifications resume when the application runs; after three failed attempts, use **Retry email**. Check Gmail spam if SMTP accepted a message but it is absent from the inbox.

## 5. Verify the deployment

- Open `https://aksharacademy.mirayatech.in/` and check that the images and layout load.
- Open `/api/content`; it should return JSON rather than HTML.
- Open `/admin` and sign in with the production password.
- Publish an announcement and verify it in a private browser window.
- Upload a teacher/topper photo and save the record; verify it publicly.
- Submit an admission enquiry through the contact form. Check that its reference appears in Admin → Admission enquiries and an email arrives in the configured Gmail account.
- Restart the application, sign in again, and check that the announcement, photo, and admission enquiry are still present.

Application restarts invalidate sessions, so signing in again after a restart is expected.

## Updates

Build a new package locally and replace application files in `akshar-academy`. Preserve the cPanel environment variables and all files in `akshar-academy-data`, including `enquiries.json` and uploads. Restart through the Node app interface. With Passenger deployments that use a restart file, create or touch `tmp/restart.txt` inside the application directory.

## Troubleshooting

- **No Node.js app feature:** ask the hosting provider whether Node.js 22.12+ applications are supported. This Node backend cannot run on PHP/static-only hosting.
- **Request origin rejected:** ensure `APP_ORIGIN` is exactly `https://aksharacademy.mirayatech.in`, without a trailing slash, then restart.
- **Login repeatedly expires or content differs between requests:** check that only one app process is running.
- **Permission errors on save/upload:** confirm the content and uploads directories are writable by the app's user.
- **HTTP 413 on a photo below 5 MB:** ask the host to allow request bodies of at least 5 MB through Apache/Passenger.
- **ESM startup error:** use the packaged `app.js`, not `server/index.js`, as the Passenger startup file.
- **App startup fails:** check the app's error log and all required environment variables.

## References

- cPanel Node application guide: https://docs.cpanel.net/knowledge-base/web-services/how-to-install-a-node.js-application/
- CloudLinux Node.js Selector: https://docs.cloudlinux.com/cloudlinuxos/cloudlinux_os_components/
- cPanel domain creation: https://docs.cpanel.net/cpanel/domains/domains/create-a-new-domain/132/
- Passenger process configuration: https://www.phusionpassenger.com/docs/references/config_reference/apache/
