# Rao Nasir · Engineering Portfolio

Rao Nasir is a Senior Full-Stack Developer based in Lahore, Pakistan. This portfolio presents his work in PHP and Laravel, Vue.js, FinTech, payment infrastructure, SaaS, and third-party integrations.

The site uses plain HTML, CSS, browser JavaScript, and a small Node build. HTML pages and the sitemap are generated into `dist/`. Vercel Functions provide the GitHub feed and contact form.

## Local development

Use Node 24 and npm. `.node-version` pins the release used by CI.

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
npm run test:seo
npm run test:e2e
npm run test:lighthouse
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
| `SITE_URL` | Optional HTTPS canonical origin for a custom domain. Defaults to the portfolio’s current Vercel address. Set it in Vercel Production after the new host serves the portfolio over HTTPS. |
| `PORTFOLIO_ANALYTICS` | Controls Vercel Web Analytics and Speed Insights after opt-in. The existing Vercel production origin enables both scripts by default. Set `0` to disable the Vercel integrations or `1` to enable them on another production domain with both features configured. Preview builds omit optional analytics. |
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
3. Deploy the branch to a preview. Check the homepage, a case study, an article, `/sitemap.xml`, `/robots.txt`, and `/api/github`. Use isolated preview credentials for test inquiries.
4. Promote the validated deployment to production. If you changed domains, submit the generated sitemap for the new production origin.

[Vercel project configuration](https://vercel.com/docs/project-configuration/vercel-json) · [Vercel Functions](https://vercel.com/docs/functions/runtimes/node-js) · [Resend email API](https://resend.com/docs/api-reference/emails/send-email) · [Upstash Redis REST API](https://upstash.com/docs/redis/features/restapi)

### Search and conversion measurement

The [release and measurement guide](docs/release-and-measurement.md) covers Search Console, Bing, optional analytics, the consented event definitions, the deployment checklist, custom-domain cutover, and rollback.

## Verification

- `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` are the local release checks. The type check covers application JavaScript using TypeScript and Node 24 declarations.
- The SEO tests build into temporary `dist/` directories and audit generated page titles, descriptions, canonicals, headings, structured data, social images, internal links, sitemap eligibility, and preview directives. `/feed.xml` contains published articles. `/llms.txt` is an optional public directory for AI discovery.
- The AI Workflow Router at `/services/ai-integration/#workflow-router` uses fictional, labeled examples and runs entirely in the browser. Its deterministic rules do not store or transmit input and require no provider configuration.
- The guided inquiry and brief builder live on `/contact/`. Generating or transferring a brief stays in the current tab. Only the contact form’s Send action submits an inquiry. The portfolio quick links open from the navigation, footer, or with `Alt+Shift+K`.
- The Trading & Market-Data Engineering Lab at `/labs/trading-market-data/` generates synthetic data and keeps paper orders in browser memory.
- Contact tests simulate Google Sheets, Upstash, and Resend. Verify live form delivery on the target preview because it depends on provider credentials and permissions. Search ownership, submitted sitemaps, analytics reporting, and field Core Web Vitals also require target accounts or traffic.

### Portfolio assistant

Rao’s AI Assistant opens on the homepage after load. An unused chat clears when visitors move past the opening section. The floating button opens it on any page. Closing it remembers the dismissal within the tab.

- Add or edit question wording, topic placement, searchable phrases and translated examples in [assistant-questions.js](content/assistant-questions.js). Each question points to an answer ID.
- Update reviewed answers, follow-up links and public contact actions in [assistant.js](content/assistant.js). Update translations in [assistant-translations.js](content/assistant-translations.js) and interface labels in [assistant-copy.js](assets/assistant-copy.js). The assistant supports English, Urdu, Spanish, German, French and Arabic. Specialist answers without a translation use English.
- Publish an approved rate or enable a verified public project URL in [assistant-config.js](content/assistant-config.js). Leave pricing blank to offer a personalized quote. Update case-study evidence in [projects.js](content/projects.js). Update availability, contact links, CV and booking in [profile.js](content/profile.js).
- Run `npm run build` to regenerate the versioned JSON. Fuse.js searches locally. Up to 20 recent questions and their answer references stay in browser storage. The recruiter and client drafts remain in memory. Continue to Contact transfers a draft once through session storage for review. Visitors explicitly send from the existing form or open a draft in their email app or WhatsApp.
- Assistant analytics reuse the site’s optional consent. They send only allowlisted event names. Chat text, company names and draft responses stay out of those events.


### Browser and performance checks

Install the browsers pinned by the lockfile with `npx playwright install chromium firefox webkit`. On a Linux runner, add `--with-deps`. The smoke tests exercise desktop Chromium, Firefox, and WebKit, plus mobile Chromium and WebKit. To run one project, use `npm run test:e2e -- --project=chromium`.

If Firefox reports a missing profile on macOS 27, run it with an isolated app-data directory using `CFFIXED_USER_HOME="$(mktemp -d)" npm run test:e2e -- --project=firefox`. The CI runner uses Linux.

Browser and Lighthouse checks build their own temporary static site. The fixture server never loads `.env` or production API handlers. Contact responses are generated locally, browser tests block external requests, and Lighthouse disables external HTTPS requests and network name resolution.

The axe checks fail on serious or critical WCAG A/AA violations in key pages and interactive states. Visual checks enforce layout bounds and attach cropped desktop and mobile images for review, with synthetic values, timestamps, and GitHub data masked where present. They use layout assertions so browser and OS rasterization differences do not cause spurious failures.

Lighthouse checks the median of three runs each for the homepage and contact page. It checks performance, accessibility, best practices, LCP, CLS, and total blocking time against explicit budgets. Reports, screenshots, and failure traces are under `test-results/`. CI uploads these diagnostics and caches npm packages. It installs the lockfile-pinned browser builds for each run.

## Routes and file inventory

- **Site source** lives in the root `index.html` template, the JavaScript and Markdown in `content/`, the renderers in `scripts/`, and the CSS, browser JavaScript, and media in `assets/`. The root `robots.txt` is a build input.
- **Runtime source** lives in `api/` for the Vercel functions, `server/` for shared contact logic, and `scripts/dev.js` for the local server. Local verification uses `test/`, `eslint.config.js`, and `jsconfig.json`.
- **Generated HTML** includes `/`, the `/work/` project directory and 12 project pages, `/services/` and eight service pages, `/blog/` and five published articles, `/remote-work/`, `/labs/trading-market-data/`, `/contact/`, `/privacy/`, and `/404.html`. Trailing-slash routes are written as directory `index.html` files.
- **Generated metadata and discovery files** come from `scripts/build.js` and `scripts/seo.js`. The build writes page-specific canonical URLs, robots directives, social tags, and structured data alongside `sitemap.xml`, `feed.xml`, and the resolved `robots.txt`. Production builds also emit `llms.txt`. The sitemap lists indexable URLs. Preview builds mark pages `noindex`, emit an empty sitemap, and omit its reference from `robots.txt`.
- **Generated assets** include copies of the client CSS and JavaScript under `assets/v/<hash>/`, along with unversioned copies and the media, fonts, favicon, and current résumé. The build excludes the original portrait PNG, legacy screenshots, and legacy résumé from its copies.
- **Local build directories** are `.dist-build/` for staging and `dist/` for the finished Vercel output. Both are ignored by Git, along with the installed `node_modules/` directory.
