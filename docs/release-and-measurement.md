# Portfolio release and measurement

The current canonical origin is the portfolio’s Vercel address. Use the HTTPS production origin shown in the built canonical tag when creating search properties. All dashboard steps below are manual.

## Google Search Console and Bing

1. In Google Search Console, create a URL-prefix property for the exact production origin. Verify that property as an owner. For HTML-tag verification, copy the tag’s `content` value to `GOOGLE_SITE_VERIFICATION` in the Vercel **Production** build environment. Deploy the change, confirm the tag is in the production homepage HTML, then select **Verify**. If you choose a Domain property, follow the DNS verification instructions instead. [Google ownership verification](https://support.google.com/webmasters/answer/9008080)
2. Submit `/sitemap.xml` in **Sitemaps**. Open the live `robots.txt` and check that its sitemap directive points to the same HTTPS origin. Recheck the Sitemaps report for processing errors. [Sitemaps report](https://support.google.com/webmasters/answer/7451001)
3. In **URL Inspection**, inspect the homepage, `/work/cardeye/`, `/work/repairdesk/`, the key service pages, and `/remote-work/`. Use the live test when troubleshooting, compare the declared and Google-selected canonical once available, and request indexing for important new or substantially updated URLs. [URL Inspection](https://support.google.com/webmasters/answer/9012289)
4. Review **Page indexing** for unexpected exclusions and confirm that representative canonical URLs are being indexed. Limited project overviews intentionally use `noindex` and are excluded from the sitemap. Use URL Inspection to investigate examples with unexpected outcomes. [Page indexing report](https://support.google.com/webmasters/answer/7440203)
5. In **Performance → Search results**, compare periods by **Queries**, **Countries**, and **Pages**. Review impressions, clicks, and CTR for the homepage, service pages, case studies, and remote-work page. Filter by the USA, Canada, UK, relevant EU countries, Australia, and UAE where there is enough data. Review those trends alongside confirmed contact submissions before judging lead conversion. [Search performance reports](https://support.google.com/webmasters/answer/10268906)
6. In Bing Webmaster Tools, import the verified Google property or add and verify the production site manually. For the HTML meta-tag method, set `BING_SITE_VERIFICATION` to the tag’s `content` value in Vercel Production, deploy, and verify. Confirm the sitemap was imported or submit it in **Sitemaps**, then review URL Inspection and Search Performance. [Bing ownership verification](https://www.bing.com/webmasters/help/add-and-verify-site-12184f8b) · [Bing sitemaps](https://www.bing.com/webmasters/help/Sitemaps-3b5cf6ed)

## Optional analytics

- **Vercel.** In the production project, enable Web Analytics and Speed Insights if wanted, then redeploy and verify their first-party endpoints. The existing Vercel production origin enables both client integrations by default after opt-in. Set `PORTFOLIO_ANALYTICS=1` to enable those scripts on a custom production origin, or `0` to disable the Vercel integrations. Set `PORTFOLIO_VERCEL_CUSTOM_EVENTS=1` only if the project’s Web Analytics plan supports custom events. Speed Insights measures web performance. [Web Analytics setup](https://vercel.com/docs/analytics/quickstart) · [Speed Insights setup](https://vercel.com/docs/speed-insights/quickstart) · [Custom event plan requirements](https://vercel.com/docs/analytics/custom-events)
- **GA4.** Create a property and a web stream for the production origin, set its `G-…` ID as `GA4_MEASUREMENT_ID` in the Vercel Production build environment, and redeploy. Leave advertising integrations disabled and turn off Enhanced Measurement for outbound clicks, file downloads, and form interactions to avoid parallel automatic events. The GA4 stream setting is independent of `PORTFOLIO_ANALYTICS`. After opting in on the live site, check Realtime or DebugView. Mark `contact_submit_success` as the lead key event. If you previously used `generate_lead`, update any current conversion reports or key-event settings to use the new name. [GA4 property and stream setup](https://support.google.com/analytics/answer/9304153) · [Enhanced Measurement](https://support.google.com/analytics/answer/9216061) · [Custom events and key events](https://support.google.com/analytics/answer/12229021)

The scripts are loaded only after opt-in. Declining disables collection for subsequent visits, and builds marked as Vercel preview or development omit optional analytics. Events use fixed names without visitor input, project brief text, form values, or link destinations as event properties. The GA4 page URL and the URL fields sent through Vercel’s filters omit query strings and fragments.

| Event | What it measures |
| --- | --- |
| `hero_case_studies_click` | Activation of the homepage hero’s **View Case Studies** link |
| `contact_start` | First visitor edit or selection in the inquiry form after consent, once per page |
| `contact_submit_success` | A successful response to an enhanced contact form submission |
| `cv_download` | Activation of a local CV download link |
| `linkedin_click` and `github_click` | Activation of a LinkedIn profile or GitHub page link |
| `case_study_view` | An indexable case study opened with consent, once per page |
| `ai_lab_open` and `trading_lab_open` | A visit to the AI integration page or Trading Lab with consent, once per page |
| `project_brief_complete` | First successful local brief generation after consent, once per page |

The previous `download_cv`, `linkedin_profile`, and `github_profile` names have also been replaced by the corresponding names above. Review any saved reports that use those names. The standard form can still submit without JavaScript. Its success is confirmed by the form endpoint and is outside the client-side event count.

## Deployment checklist

### Before deployment

- [ ] Check `git status --short`. Use a clean release checkout, record the release commit, and record the current known-good Vercel deployment ID or URL.
- [ ] Review the environment variable inventory in [README.md](../README.md) and [.env.example](../.env.example). Confirm the target environment and keep provider credentials server-side.
- [ ] Run `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, and `npm run test:seo`. Run the browser and Lighthouse checks or confirm the GitHub quality workflow passed.
- [ ] Inspect generated `dist/sitemap.xml` for HTTPS URLs on the intended canonical origin and confirm it excludes `noindex` pages. Inspect `dist/robots.txt` for the matching sitemap URL and API disallow rule.

### Preview and production

- [ ] Deploy a preview on Vercel. Manually open the homepage, featured case studies, a service, the CV, both labs, and the contact form. Check navigation and validation. Confirm preview pages have `noindex` and preview `robots.txt` omits the sitemap reference.
- [ ] With authorized, isolated **Preview** credentials, submit one labelled test inquiry to a test spreadsheet or inbox and verify the result. Use the intended rate-limit configuration. Keep production delivery credentials out of the preview test setup.
- [ ] Deploy the validated release to production. Confirm the intended production environment and canonical origin before promotion.
- [ ] Open the live homepage, featured work, contact, CV, sitemap, and robots URLs. Inspect status, canonical links, metadata and preview exclusions. Verify configured providers in their dashboards.
- [ ] Test analytics consent on the live production release using a fresh browser profile. Check for provider requests before opt-in, after declining, after allowing, and after withdrawing consent. Confirm that the expected requests start only after allowing and stop on subsequent navigation after withdrawal. If testing a successful lead event, use the test setup before promotion or an explicitly authorized controlled production test.
- [ ] Submit the live sitemap in the verified Search Console property and inspect priority URLs. Check the Bing sitemap if Bing is configured.

## Optional custom-domain cutover

1. Add the verified domain in Vercel and complete DNS and HTTPS setup with the domain administrator. First confirm the new host is serving the intended production deployment and deep URLs while the old canonical configuration is still in place.
2. Once the new production domain is live, set `SITE_URL` to its HTTPS origin and redeploy production. The build regenerates canonical links, sitemap and robots URLs, Open Graph URLs and image URLs, and structured-data URLs. Update the social images if they show the previous hostname. Recheck analytics settings and note that consent is stored per origin.
3. Configure a permanent, host-specific redirect from the old Vercel canonical host to the corresponding paths on the new host. Use a Vercel domain redirect if offered for the old host. Otherwise, use a host-matched permanent redirect in Vercel configuration after verifying the domain and deploying the new canonical. Keep the redirect limited to the old canonical hostname so it cannot match the new host or previews. Route legacy URLs directly to their canonical destinations where practical. [Vercel domain redirects](https://vercel.com/docs/domains/working-with-domains/deploying-and-redirecting) · [Host-matched redirect configuration](https://vercel.com/docs/project-configuration/vercel-json#redirects)
4. Check both origins and several paths, including `/`, a case study, a service, the CV, and a URL with a harmless query parameter. Inspect the first `Location` header and follow the chain. Old canonical URLs should return 301 or 308 and reach the equivalent HTTPS destination in one hop, with neither loops nor unintended query loss.

   ```sh
   curl -sSI "https://OLD-HOST/work/cardeye/?migration_check=1"
   curl -sSIL --max-redirs 3 "https://OLD-HOST/work/cardeye/?migration_check=1"
   curl -sSI "https://NEW-VERIFIED-HOST/work/cardeye/"
   ```

5. Verify the new Search Console property and Bing site, submit the new sitemap, and inspect priority URLs. Use Google’s Change of Address tool if the move is eligible and both properties are verified. Keep the old origin redirecting long term. [Google site moves](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes)

## Rollback

1. Identify the affected release commit and the previous healthy deployment. Confirm both from deployment history and inspect the exact release changes in Git.
2. With Vercel deployment access, use **Instant Rollback** on the known-good production deployment if eligible. Check its build-time settings, form behavior, canonical origin, and redirects afterward. If the incident includes a domain migration, inspect the domain redirect settings independently and restore the prior routing only if required. [Vercel rollback](https://vercel.com/docs/instant-rollback)
3. In a clean branch, revert only the affected portfolio release commits, newest first if there are several. For a merge commit, inspect its parents and confirm the mainline before reverting. Review the revert diff and run the release checks before merging and redeploying. Preserve unrelated commits, local work, and production data, including contact rows and provider records.
4. Repeat the post-deploy checks against the restored production release and confirm which deployment serves the live domain.

## Access required

| Task | Required access |
| --- | --- |
| Local tests, generated metadata, and mocked consent checks | Repository only |
| Property creation, ownership verification, sitemap submission, indexing, and search reports | Google Search Console property access with the required permissions, and Bing Webmaster Tools site access |
| Environment variables, preview and production deployment, Vercel analytics, or rollback | Vercel project permissions |
| Controlled form delivery | Authorized test Sheets, Resend, and Upstash configuration as applicable |
| GA4 setup and verification | GA4 property and web-stream permissions |
| Optional custom-domain activation and redirects | DNS or registrar access plus Vercel domain permissions |

## Assistant conversion events

When optional analytics are configured and the visitor consents, the assistant records `assistant_open`, `assistant_category_select`, `assistant_question_select`, `assistant_hire_click`, `assistant_contact_click`, `assistant_interview_request`, `assistant_project_start` and `assistant_quote_request`. The résumé download uses the existing `cv_download` event. Interview and quote events measure clicks. The existing `contact_submit_success` event measures a successful form submission. Assistant events contain event names only.
