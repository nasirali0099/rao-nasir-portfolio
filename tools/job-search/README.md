# Private job-search workflow

Use this tracker locally for Rao Nasir’s search from Lahore, Pakistan (UTC+5). The files in this tools directory are blank templates, generic search queries, and local review code. Keep actual leads, recruiter contact details, application dates, private notes, and tailored documents in `.job-search/` at the repository root or in a private folder outside the repository.

The optional reviewer reads a local JSON file. Job links are reference data. Open postings, submit applications, write messages, and send follow-ups yourself. Use public postings or ordinary signed-in access when authorized. Follow each source’s terms and use its own search UI. [Saved search templates](searches.md)

## Daily workflow

1. **Discover.** Run a saved search manually and save promising public listings with their source, original job URL, and posting date when available.
2. **Verify employer.** Find the role on the employer’s careers page or verify that the employer links to the ATS listing. Confirm the company and that the vacancy is still open.
3. **Verify geography.** Read the location, eligible countries, employment arrangement, required working hours, and work-authorization terms. Remote alone leaves eligibility at `Unknown / verify`. Confirm that the employer accepts someone based in Pakistan for the intended arrangement. Ask the employer manually if the listing leaves the scope unclear. Record the date and the posting section or confirmation that supports the decision.
4. **Match skills.** Compare required and nice-to-have skills against your documented PHP, Laravel, Vue, FinTech, payments, REST API, and SaaS work. Use the AI or market-data portfolio demonstrations when relevant and label them accordingly. Review the optional score as a sorting aid and assess requirements in context.
5. **Tailor CV and cover note.** Pick the two or three evidence points most relevant to the role. Keep the tailored files with the private lead. Use the actual role requirements for your wording.
6. **Apply manually.** Mark `Apply` only after verifying eligibility and work authorization for the intended arrangement. Open the employer’s application form and submit it yourself.
7. **Record.** After submitting, set `Applied` and record the actual date. Add only enough contact information and notes to manage the application.
8. **Follow up.** Review due dates, prepare any follow-up, and send it manually. Record the outcome or close the lead.

## Lead fields

Copy a blank row from [leads.template.json](leads.template.json) into `.job-search/leads.json`. The file is a JSON array. Use `YYYY-MM-DD` for dates and a blank string when a date or public detail is unavailable. For public salary, preserve the posted range, currency, and period.

| Fields | What to record |
| --- | --- |
| `company`, `role`, `job_url`, `source`, `posted_date` | Confirmed employer, listing title, original public URL, discovery source, and published date |
| `country`, `remote_region`, `timezone`, `employment_type` | Employer location, eligible region as stated, required hours or overlap, and intended arrangement |
| `salary_public` | Salary only when publicly posted |
| `laravel_relevance`, `vue_relevance`, `fintech_relevance`, `payments_relevance`, `ai_relevance`, `trading_relevance` | Your assessment using `High`, `Medium`, `Low`, or `Unknown` |
| `required_skills`, `nice_to_have_skills` | Separate lists of the skills stated in the posting |
| `work_authorization`, `work_authorization_verified` | The employer’s stated requirements or clarification for the arrangement. Set the boolean to true only after confirming the requirement is satisfied for that arrangement. |
| `international_contractor_eligibility` | Use `Unknown / verify`, `Confirmed for Pakistan`, or `Not offered` |
| `eligibility`, `eligibility_checked_on`, `eligibility_evidence` | Overall decision, date of the check, and source or confirmation supporting it |
| `status`, `applied_date`, `follow_up_date` | Application stage and follow-up dates |
| `contact`, `notes` | Private contact and application notes |

Use one of these eligibility values.

| Eligibility | Meaning |
| --- | --- |
| Worldwide | The employer explicitly supports worldwide applicants and you confirmed that Pakistan is in scope for the role. |
| Pakistan eligible | The employer explicitly accepts applicants based in Pakistan. |
| International contractor possible | The employer may offer a contractor arrangement. Verify it for Pakistan before marking `Apply`. |
| Region restricted | The location or hiring region excludes Pakistan. If Pakistan is confirmed, use `Pakistan eligible`. |
| US-only | The posting limits applicants to the US. |
| Unknown / verify | The eligible countries or work arrangement are unclear, including generic “remote” wording. |

Statuses are `Discovered`, `Verify eligibility`, `Apply`, `Applied`, `Follow up`, `Interview`, `Offer`, and `Closed`. The reviewer flags `Apply` and later application stages unless you record a dated eligibility check, evidence, and verified work authorization. When eligibility depends on contracting, use `Contract` or `Freelance` for `employment_type` and `Confirmed for Pakistan` for `international_contractor_eligibility` before proceeding. The reviewer checks your entries. Employer confirmation remains a manual step.

## Optional local review and score

From the repository root, run:

```sh
node tools/job-search/review-leads.js
node tools/job-search/review-leads.js /path/to/private/leads.json
```

The default path is `.job-search/leads.json`. The score prioritizes Laravel, PHP, FinTech, payments, REST APIs, Vue, SaaS, and verified remote eligibility. AI integration, Docker, AWS, TypeScript, Python, and market data or trading add smaller boosts. A skill in the nice-to-have list earns a smaller boost than one in the role or required skills. Manually marked high or medium relevance also contributes to the corresponding topic. Missing optional skills do not block an application. An eligibility hold applies independently of the score.

The reviewer prints a summary in the terminal and leaves the input unchanged. It excludes contacts, notes, authorization evidence, and URLs from that summary. Company and role can still be private. If you redirect output to a file, put it in the private folder.

## Keep your records private

- Keep filled data and tailored files only in `.job-search/` or outside the repository. Commit the blank template and generic tools only.
- Before committing, check `git status --short` and `git diff --cached --name-only`. Use `git check-ignore -v .job-search/leads.json` to confirm the ignore rule. Avoid force-adding the private folder. Ignore rules do not retroactively remove records that were already tracked.
- The build assembles `dist/` from an explicit list of site files. The private folder is also ignored by Git and excluded from Vercel uploads through `.vercelignore`. Keep exports, notes, and tailored applications out of `assets/`, `content/`, and `dist/`. [Vercel file exclusions](https://vercel.com/docs/deployments/vercel-ignore)
