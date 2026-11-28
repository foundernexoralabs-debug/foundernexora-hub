# Renor Partners: how it works in this repository

Renor Partners is the program at `renor.app/partners`. Anyone can come with their own thing: an
athlete, a creator, a business, a community, a student, or something else. The applicant sends a
few details; Renor prepares their page, their graphics and their link; nothing goes public until
both sides approve it.

| What | Where |
| --- | --- |
| The program page, `/partners` | `src/app/(custom)/partners/page.tsx`, `src/components/custom/partners-program.tsx` |
| What the program page says | `src/lib/business/partner-program.ts` |
| The application (questions, validation, the email) | `src/lib/business/partner-application.ts`, `src/components/custom/partner-apply.tsx` |
| A partner's page, `/partners/<slug>` | `src/app/(custom)/partners/[slug]/page.tsx`, `src/components/custom/partner.tsx` |
| The data model and the publish gate | `src/lib/business/partners.ts` |
| One file of facts per partner | `src/content/partners/<slug>.ts` |
| The registry: every partner, in joining order | `src/content/partners/registry.ts` |
| The digital pack generator | `scripts/partner-kit/`, output in `partner-kits/<slug>/` |

Applications arrive by email at the site's contact address. The site stores nothing: see
`docs/partners-roadmap.md` for the stored version, which needs founder approval.

## Add a partner in 5 steps

1. **Create the content file.** Copy `src/content/partners/sohail.ts` to
   `src/content/partners/<slug>.ts`. The slug is lowercase letters, digits and hyphens; it becomes
   the address `renor.app/partners/<slug>`. Set `kind` to `athlete`, `creator`, `business`,
   `community`, `student` or `other`, and keep `status: 'draft'`.
2. **Fill in only what the partner sent and agreed to publish.** Everything else stays `null`
   (or `[]` for `projects`): a missing fact renders nothing, on the page and in the graphics.
   Never write the partner's words for them. A photo goes in `public/partners/<slug>/` with
   `permission.grantedBy` and `permission.date` recorded.
3. **Register it.** Import the file in `src/content/partners/registry.ts` and add it to the END
   of `PARTNER_REGISTRY`. Order matters: the first partner of each kind is introduced as
   "Renor's first … partner".
4. **Generate the pack.** Run `npm run partner-kit -- <slug>`. It writes the square and story
   graphics, the QR code (PNG and SVG, decoded and checked) and Renor's logo files to
   `partner-kits/<slug>/`, each graphic with a draft strip. Run it again after any change.
5. **Check, then send for approval.** Run `npm run typecheck`, `npx biome lint .`, `npm test` and
   `npm run build`. Open `/partners/<slug>`: the draft banner lists what is still missing. Send
   the page and the pack to the founder and to the partner.

## The approval rule

A partner is `draft` until **both the founder and the partner** have approved the page and the
graphics. Only then set `status: 'approved'` and regenerate the pack.

| | `draft` | `approved` |
| --- | --- | --- |
| Page at `/partners/<slug>` | Yes, with a "Draft — awaiting approval" banner | Yes, no banner |
| Search engines | `noindex, nofollow` | Indexable |
| `/sitemap.xml` | Never | Yes |
| Listed on `/partners` | Never | Yes |
| Navigation | Never | Never (only `/partners` itself is in the menu) |
| Pack graphics | Draft strip on every graphic | Clean |

The code enforces this, so it cannot be skipped by accident:

- `approvedPartners()` is the only source for the `/partners` list and the sitemap.
- An approved partner without a `publicName`, with a photo that has no recorded permission, or
  with a link that is not `https`, **fails the build**.
- `tests/unit/partners.test.ts` and `tests/unit/partners-program.test.tsx` fail if a draft is
  listed, linked, indexed or added to the navigation.

To take a partner down, set `status: 'draft'` (the page leaves the list, the sitemap and search)
or remove them from the registry (the page returns 404).

## What never goes in this repository

This repository is public. Everything in it can be read by anyone, including its history.

- **Private terms.** No money amounts, payment terms, contract text, dates of payment or
  anything else agreed privately with a partner. The public site states only what every partner
  gets: a page, a digital pack and Renor's logo files.
- **Personal data.** No phone numbers, home or private email addresses, postal addresses, dates of
  birth, ID or passport details, bank or card details.
- **Applications.** Never commit an application email, a screenshot of one, or a list of
  applicants. They stay in the inbox.
- **Unapproved material.** No photo without recorded permission, no quote the partner did not
  write, no claim that a partner uses or endorses a Renor feature.
- **Secrets.** No API keys or tokens, here or anywhere else in the code.

If something like this is committed by mistake, tell the founder straight away: removing it from
the latest commit does not remove it from the history.
