# Rao Nasir · Engineering Portfolio

Rao Nasir is a Senior Software Engineer based in Lahore, Pakistan. This portfolio presents his work in PHP and Laravel, FinTech, payment infrastructure, SaaS, and third-party integrations.

The site uses plain HTML, CSS, browser JavaScript, and a small Node build. HTML pages and the sitemap are generated into `dist/`. Vercel Functions provide the GitHub feed and contact form.

## Local development

Use Node 24 and npm.

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
```

The dev server serves the site and both API routes at `http://127.0.0.1:4173/`. Restart it after changing source files or run `npm run build` to refresh the static output while the server runs. Set `PORT` to use a different local port.

Copy `.env.example` to `.env` for local API testing. The portfolio works without credentials, with public GitHub data or a profile fallback and direct email and LinkedIn links for inquiries.

Configure Google Sheets below to collect inquiries locally. The loopback dev server uses an in-memory rate limit when the shared Redis settings are incomplete. It uses Upstash when all shared rate-limit settings are present.

## Update the portfolio

| File | Content |
| --- | --- |
| [Profile and credentials](content/profile.js) | Identity, public links, location, availability, calendar booking, metrics, career timeline, education, certificates, and awards |
| [Services and integrations](content/services.js) | Service summaries, integrations, AI tools, FAQ, and approved testimonials |
| [Service pages](content/service-pages.js) and [business solutions](content/business-solutions.js) | Detailed service briefs, related case studies and articles, and business solution cards |
| [Projects and case studies](content/projects.js) | Project overviews, verified contributions, metrics, screenshots, and live links |
| [Architecture](content/architecture.js) | Seven illustrative diagrams, their primary flows, and supporting systems |
| [Blog index](content/articles.js) and [Markdown articles](content/articles/) | Publication metadata and complete article bodies |
| [Contact form fields](server/contact-fields.js) | Inquiry validation, project categories, budget bands, and rate limits |

- Publish a metric by confirming its value, scope, and source. Career impact uses résumé-reported engineering and transaction figures. CardEye figures describe the platform and are attributed to Developers Studio’s public case study.
- Keep briefs with limited scope marked as project overviews. The build keeps those URLs available and excludes them from search indexing. Publish a full case study after confirming scope, personal contributions, and publication permissions.
- Store approved screenshots, profile images, and authorized logos in `assets/media/`. Set the fourth entry of an integration record to the local logo path when approved. The portfolio uses monograms for integrations without approved logos. The portrait uses optimized WebP versions of the supplied `assets/media/my-pic.png`.
- Add approved testimonials with `approved`, `name`, and `quote`. Optional fields are `title`, `company`, `country`, `image`, `rating`, `platform`, and `link`. The section appears after its first approved entry.
- Set `profile.available`, `profile.engagements`, and optionally `profile.bookingUrl` to update the availability display and the meeting CTA.
- To publish an article, add its metadata with `published: true` and a matching Markdown file with H2 sections. Use `updated` only after a substantive revision. Set `socialImage` to a published 1200 × 630 JPEG when a custom card is available. Article routes, tables of contents, RSS, metadata, and the sitemap update at build time. Fenced PHP and SQL examples receive syntax highlighting.

## Save inquiries to Google Sheets

1. Create a private spreadsheet with a tab named `Inquiries`. Paste this header line into cell A1.

   ```text
   Submission ID	Received at	Full name	Email address	Company name	Country	Project type	Estimated budget (USD)	Project description
   ```

2. In Google Cloud, enable the Google Sheets API and create a service account with a JSON key. Share the spreadsheet with the `client_email` from that file as an **Editor**. [Enable the Sheets API](https://console.cloud.google.com/apis/library/sheets.googleapis.com) · [Create a service account](https://developers.google.com/workspace/guides/create-credentials#service-account)
3. Set `CONTACT_STORAGE=google-sheets` to require a saved row before the form acknowledges an inquiry. Set `GOOGLE_SHEETS_SPREADSHEET_ID` to the part of the spreadsheet URL between `/d/` and `/edit`. Set `GOOGLE_SHEETS_SERVICE_ACCOUNT_JSON` to the downloaded JSON contents. In a local `.env` file, wrap the JSON in single quotes. In Vercel, paste the JSON directly as the variable value. Use `GOOGLE_SHEETS_TAB` if you named the tab differently.
4. Restart `npm run dev`, submit a test inquiry, and confirm that a row appears. On Vercel, set the shared rate-limit variables before deploying and test against your preview.

The endpoint stores the submission ID, UTC timestamp, and validated form fields before acknowledging the inquiry. It writes visitor input as plain values and uses the submission ID to detect retries. When Resend is also configured, it sends an optional email after the Sheet confirms the row. To use Sheets alone, leave `RESEND_API_KEY` and `CONTACT_FROM` empty. For email-only delivery, leave `CONTACT_STORAGE` and both Sheets credentials empty. [Google Sheets append API](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets.values/append)

## Environment variables

| Variable | When needed |
| --- | --- |
| `SITE_URL` | Optional HTTPS canonical origin for a custom domain. Defaults to the portfolio’s current Vercel address. Set it in the Vercel build environment before publishing to a new domain. |
| `PORTFOLIO_ANALYTICS` | Optional. The existing Vercel production site enables Web Analytics and Speed Insights after opt-in. Set `0` to disable or `1` to enable on another production domain with both features configured. Preview builds omit analytics. |
| `PORTFOLIO_VERCEL_CUSTOM_EVENTS` | Optional. Set `1` when the Vercel Web Analytics plan supports custom events. |
| `GA4_MEASUREMENT_ID` | Optional public GA4 web stream ID starting with `G-`. The tag loads after the visitor opts in. |
| `GOOGLE_SITE_VERIFICATION` | Optional Search Console HTML tag content value for the production homepage. |
| `BING_SITE_VERIFICATION` | Optional Bing Webmaster Tools HTML tag content value for the production homepage. |
| `GITHUB_TOKEN` | Optional, server-only. Use a token limited to public resources for pinned repositories and the contribution calendar. Public REST repositories and events work without it. |
| `CONTACT_STORAGE` | Set to `google-sheets` to require Google Sheets storage. |
| `GOOGLE_SHEETS_SPREADSHEET_ID` | Required for Google Sheets storage. Use the spreadsheet ID. |
| `GOOGLE_SHEETS_TAB` | Optional tab name. Defaults to `Inquiries`. |
| `GOOGLE_SHEETS_SERVICE_ACCOUNT_JSON` | Required for Google Sheets storage. Use the server-side service account JSON. |
| `RESEND_API_KEY` | Optional with Sheets. Required for Resend notifications and email-only delivery. |
| `CONTACT_FROM` | Required when using Resend. Set it to a sender on a verified domain for production. |
| `CONTACT_TO` | Optional destination mailbox. Defaults to the profile email. |
| `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` | Required for form delivery on Vercel unless the integration supplies both `KV_REST_API_URL` and `KV_REST_API_TOKEN`. Use the writable REST token. |
| `CONTACT_RATE_LIMIT_SECRET` | Required for the shared rate limiter. Use a long random value, for example the output of `openssl rand -hex 32`. |

The contact endpoint validates input, enforces same-origin submissions, checks a honeypot, and applies shared 15-minute limits using keyed hashes of IP and email. It coordinates simultaneous retries in production with an expiring Redis lock. Email notifications use Resend idempotency keys and the visitor’s email as the reply address. Keep provider credentials in `.env` locally and server-side environment settings on Vercel.

If the deployed form returns an unavailable message, check the project's **Production** environment variables and redeploy after any changes. The local `.env` applies to local development. Filter Vercel Runtime Logs for `/api/contact` and `[contact]` to identify the failing configuration or provider stage.

## Vercel deployment

1. Open the existing portfolio project in Vercel and confirm the repository root is the project root. Use framework preset **Other**, Node **24.x**, build command `npm run build`, and output directory `dist`. The build and output settings are in [vercel.json](vercel.json).
2. Add production and preview variables for the features you want to enable. Keep provider keys in Vercel’s server-side environment settings.
3. Deploy the branch to a preview. Check the homepage, a case study, an article, `/sitemap.xml`, `/robots.txt`, and `/api/github`. Submit a test inquiry after setting up Sheets and Upstash. Check the inbox too if you configured Resend.
4. Promote the validated deployment to production. If you changed domains, submit the generated sitemap for the new production origin.

[Vercel project configuration](https://vercel.com/docs/project-configuration/vercel-json) · [Vercel Functions](https://vercel.com/docs/functions/runtimes/node-js) · [Resend email API](https://resend.com/docs/api-reference/emails/send-email) · [Upstash Redis REST API](https://upstash.com/docs/redis/features/restapi)

### Search Console, Bing and analytics

1. In **Google Search Console**, create a URL-prefix property for the current HTTPS production origin. Choose the HTML tag and set its content value as `GOOGLE_SITE_VERIFICATION` in the Vercel production build environment. After deployment, verify ownership, submit `/sitemap.xml`, and use URL Inspection to check the homepage and key service, case study, and article URLs. Request indexing for important new or updated pages. Use the indexing, performance, and Core Web Vitals reports to track coverage, queries, impressions, and field data. [Google verification guide](https://support.google.com/webmasters/answer/9008080) · [Sitemap guide](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
2. In **Bing Webmaster Tools**, add the same HTTPS site, import the verified Google property or add the Bing HTML tag content value as `BING_SITE_VERIFICATION`, and redeploy if the tag is needed. Submit `/sitemap.xml` in Sitemaps. Use URL Inspection and Search Performance for crawl status, impressions, and queries. [Bing site verification guide](https://www.bing.com/webmasters/help/add-and-verify-site-12184f8b)
3. For **GA4**, create a web stream for the production origin and set `GA4_MEASUREMENT_ID` in Vercel. Leave advertising integrations disabled and turn off automatic measurement for outbound clicks, file downloads, and form interactions when using the site’s explicit events. After deployment, opt in from **Analytics preferences** and verify activity in Realtime or DebugView. Mark `generate_lead` as a key event if you want successful JavaScript form submissions counted as leads. [GA4 setup guide](https://support.google.com/analytics/answer/9304153)
4. Keep Vercel Web Analytics and Speed Insights enabled in the project dashboard if they are configured. Opt in to verify pageviews and performance collection. Enable custom event delivery separately where the plan supports it. Conversion events carry a fixed event name and exclude form field values. [Vercel analytics setup](https://vercel.com/docs/analytics/quickstart) · [Custom events](https://vercel.com/docs/analytics/custom-events)
5. Use Vercel Deployment Protection for private previews. Generated preview pages also contain `noindex` and production canonical URLs. When adding a custom domain, verify it in Vercel, set `SITE_URL` to the new HTTPS origin, rebuild, and configure a permanent redirect from the previous domain in the project’s Domains settings. Refresh the host printed on the social images and verify the new domain with both search tools. [Vercel domain redirects](https://vercel.com/docs/domains/working-with-domains/deploying-and-redirecting)

## Verification

- `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` are the local release checks. The type check covers application JavaScript using TypeScript and Node 24 declarations.
- The SEO tests cover production canonicals, social metadata, indexable sitemap entries, verification tags, versioned assets, and preview directives. `/feed.xml` contains published articles. `/llms.txt` is an optional public directory for AI discovery.
- Contact tests simulate Google Sheets, Upstash, and Resend. Verify live form delivery on the target preview because it depends on provider credentials and permissions. Search ownership, submitted sitemaps, analytics reporting, and field Core Web Vitals also require target accounts or traffic.

## Routes and file inventory

- **Generated pages** include the homepage, 12 `/work/<slug>/` pages, the `/blog/` archive, five `/blog/<slug>/` articles, and a custom 404. The build generates `sitemap.xml` and resolves the canonical origin in `robots.txt`.
- **New content** includes `content/architecture.js`, `content/articles.js`, `content/profile.js`, `content/projects.js`, `content/services.js`, and the five files in `content/articles/`.
- **New rendering and server files** include `scripts/advanced.js`, `scripts/blog.js`, `scripts/build.js`, `scripts/contact.js`, `scripts/dev.js`, `scripts/site.js`, `scripts/ui.js`, `server/contact-fields.js`, `server/dev-contact-rate-limit.js`, `server/google-sheets.js`, `api/contact.js`, and `api/github.js`.
- **New frontend files** include `assets/analytics.js`, `assets/contact.js`, `assets/favicon.svg`, `assets/github.js`, `assets/theme.js`, the two files in `assets/fonts/`, and six optimized images in `assets/media/`.
- **New configuration and tests** include `.env.example`, `.gitignore`, `eslint.config.js`, `vercel.json`, `test/contact.test.js`, `test/github.test.js`, and `test/google-sheets-contact.test.js`.
- **Modified files** include `README.md`, `index.html`, `assets/script.js`, `assets/style.css`, `package.json`, `package-lock.json`, and `robots.txt`.
- **Removed files** include the old static `sitemap.xml` and four sensitive screenshots under `assets/slider-images/`. The build only copies the approved asset directories and CV.
- **Dependencies** include development-only ESLint, markdown-it, and Highlight.js, and the server-side Google authentication library. The frontend uses native controls and local assets. The previous Bootstrap, Bootstrap Icons, and Google Fonts CDN requests were removed, alongside the unused npm wrappers for Vercel analytics and speed insights. The optional first-party Vercel script integration remains available.
