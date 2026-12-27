# Renor Partners: roadmap (proposal)

Status: **proposal for the founder.** Nothing below is built, and nothing here is promised on the
public site. Each phase lists what it needs the founder to approve before any work starts.

## Where it stands today (built, draft for approval)

- `/partners` explains the program, lists approved partners only and takes applications.
- Applications go by email: the page writes the email in the visitor's browser and their own
  email app sends it to the contact address. The site has no application store, because the only
  server-side store it has (the report inbox) is not switched on in production and there is no
  email-sending service.
- Partners of any kind share one data model, one page and one pack generator (`docs/partners.md`).

## Phase A: applications stored, with an admin review list

**What:** the form posts to `/api/partner-applications`; each application is validated, stored
privately with a reference number, and shown in a private review list (new, in review, accepted,
declined) beside the existing `/admin/reports` page. Email stays as the fallback.

**How:** reuse what the report inbox already has: the Redis REST store with automatic expiry,
rate limiting, the spam honeypot, the admin token and the triage page. No new vendor.

**Needs founder approval:**
- Switching on a private store in production (an Upstash Redis database and its two environment
  variables), and an admin access key.
- A privacy decision: applications hold a name, an email and free text. How long are they kept
  (proposed: 90 days after a decision), and who may read them?
- An update to the privacy page saying applications are stored, before the form goes live.
- Whether applicants get an automatic confirmation email (this needs an email-sending service).

## Phase B: partner profiles in Renor Community and user profiles

**What:** an approved partner becomes something a Renor user profile can show: a "Renor Partner"
achievement with the partner's company or project names, linked to their page on renor.app, and
partner posts in Renor Community carry the same mark.

**How:** the website stays the source of approved partners (the registry), exposed as a small
read-only public JSON feed of approved partners only. The Renor app reads it and links a partner
to a user account once the founder confirms the match. Work is split across two repositories:
this one (the feed) and the app (profiles, achievements, Community).

**Needs founder approval:**
- The design of achievements in the app and what earns one. This is product direction.
- How a partner is matched to a user account (proposed: the founder confirms each link by hand).
- What a partner may post in Community, and the moderation rules for it.
- That partners agree to their name and projects appearing in the app, per partner, in writing.
- Scope and timing in the app repository: no app work has been done or planned here.

## Phase C: partner payments

**What:** Renor can pay a partner what was agreed with them, with a record of each payment.

**This phase cannot start on engineering alone.** It needs two founder decisions first:

1. **Stripe live mode.** Paying people out needs a live Stripe account (Stripe Connect, or
   another payout route), with identity checks on Renor and on each partner. Turning live mode
   on, and accepting Stripe's terms for it, is the founder's decision.
2. **Legal terms.** A written partner agreement: what is paid, when, for what, how either side
   ends it, and the tax position of both sides. This needs proper legal and accounting advice,
   not a template written by engineering.

**Also needs founder approval:**
- Whether any payment detail is ever public. Today none is, and the site says so.
- Who can trigger a payment, and the approval step before money moves.
- Where partner bank and identity details live. Proposed: only inside Stripe, never in Renor's
  database, this repository or an application form.

## Suggested order

A, then B, then C. A is small and makes the current page better straight away. B depends on the
app. C depends on decisions that are not engineering decisions; nothing in A or B commits Renor
to it.
