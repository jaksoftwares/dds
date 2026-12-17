# Dovepeak Technologies: Implementation Plan

**Date:** 17 December 2026
**Based on:** [docs/audit/2026-12-17-audit.md](../audit/2026-12-17-audit.md), the brief in `public/refs/DOVEPEAK_WEBSITE_BRIEF.md`, and the company profile.
**Written for:** the founder and the build team. Engineers use sections 4 to 9. Non-engineers should read sections 1 to 3 first.

---

## 1. Decisions taken

From your answers:

| Topic | Decision | Consequence |
|---|---|---|
| Client portal | Not needed. Park it (audit option B). | Remove all client-side pages and code. Staff admin stays. |
| Database and auth | Postgres on your servers, with a database access layer and staff-only sign-in. | No Supabase. Authorization is enforced in code, not RLS. |
| M-Pesa | Not live. | Remove STK push, the callback, the payments page, and the mock payment flow. |
| Details in the brief and profile | Real. | Use the brief's copy, names, numbers, testimonials, and contacts as written. |
| Focus | Clear communication of value, services, and a clean path to contact. | The information architecture and calls to action come before visual polish (section 3). |
| Address | Nairobi, Kenya. | Used everywhere. No Juja line. |
| Social accounts | Migrated to Dovepeak Technologies. URLs to be supplied later. | Social links stay hidden until the URLs are confirmed (section 6.2). |
| Booking | No external booking link. Build our own booking in the app. | In-house booking system (section 7.6). |
| Client data | None exists. | Nothing to archive or migrate. Only the brief's content is loaded. |
| Founder | Use the About page: Joseph Kirika, Founder & CEO. | Named on the About page. |
| Team | Keep the team. Manage it from the back office. | Staff add, edit, reorder, and publish team members in the admin. The About page shows only published members. The current four are loaded as drafts until their details are confirmed. |
| Street address | None. | The site shows "Nairobi, Kenya". |
| Response time | Confirmed: within 2 working hours. | Shown on the contact page and the success message. |
| Hosting | Decided by the build team (section 4 and section 11, item D). | You do not need to choose. |
| Testimonials | Real clients on the home page. Remove the placeholder names. | Use the brief's four testimonials and the client name row only. |

Items you have answered are recorded above. Items still open are in section 11.

---

## 2. What the new site is

One public website for Dovepeak Technologies, plus a small internal admin for staff. It runs as a single Next.js application on your servers.

- **Public site:** the brief's sitemap. It explains the four pillars, the sectors, the case studies, the method, and how to book a consultation.
- **Staff admin:** a hidden, `noindex` area at `/admin`, with one job: a lead inbox. Every enquiry, consultation request, quote request, and newsletter or product-notify signup lands there with a status.
- **Content:** written in the repository (typed TypeScript and MDX), not in a database and not in a CMS. Copy changes go through git and a deploy. Phase 1 uses this; a CMS can come later if the marketing team needs to edit without developers.

What is removed: the client dashboard, the public login and sign-up, the public pricing page, the M-Pesa flow, the project-management and invoicing features, and the seed endpoint.

---

## 3. Communication plan (the main priority)

The problem the site must solve is that a visitor cannot tell, within a few seconds, what Dovepeak does, who it is for, and what to do next. The current app has seven nav links, three header CTAs, a 18-item service list, and public prices. This section fixes that before any design work.

### 3.1 One positioning line and one story

- **Headline (home, H1):** *Digital systems and partnership for growth.*
- **Story in one paragraph (About, and reused in the footer and profile):** *Dovepeak Technologies builds the digital systems organizations run on, and partners with them from the first idea to an established, growing business. We advise on technology and business strategy, and we stay with clients as they grow.*
- **The problem we answer (home, second section):** many startups and organizations invest in technology that does not help them grow. Dovepeak chooses, builds, and supports technology that returns real value, and stays with the client as they grow. (Brief section 2.)

Every page must be consistent with these three. No page may describe Dovepeak as an agency, a web studio, or a SaaS product.

### 3.2 "Who are you?" routing

This is the single most important clarity device. A visitor identifies themselves and gets one next step.

On the home page, directly under the hero, four cards:

| Visitor | Card headline | Goes to | Card CTA |
|---|---|---|---|
| Founder with an idea | Have an idea? Take it from concept to business. | `/venture-partnership` | Tell us your idea |
| Startup or SME | Systems that save time and support growth. | `/digital-systems` | See the systems |
| Established company | Efficient operations. Measurable results. | `/advisory` (and `/digital-systems`) | Book an advisory session |
| Institution, NGO, faith-based, or public sector | Technology that extends your mission. | `/sectors` | Find your sector |

These four messages come from brief section 2. The cards replace the current "What we do" block, which is a list of services with no audience.

### 3.3 One primary action, everywhere

- **Primary CTA:** *Book a free consultation*. Orange. It goes to `/contact#book` from the header, the hero, the section ends, and the footer.
- **Secondary CTA:** *See our work*. Outline. Goes to `/work`.
- **Always visible:** the floating WhatsApp button, on every page, with the pre-filled text from brief section 5.
- **Removed:** Login, Sign up, Get Started, and "Get a quote" as a separate header button.
- **Rule:** at most one primary (orange) button per viewport. Contact details (WhatsApp, phone, email) are one tap away on every page, not only on the contact page.

### 3.4 The contact path (one destination)

Today the site has four contact forms, three endpoints, and a payment page. The new site has one destination, `/contact`, which does four things clearly:

1. **Book:** Dovepeak's own booking system (section 7.6), anchored at `#book`. The visitor picks a service, a day, and a time in Nairobi time, then gives their contact details. A slot can only be booked once.
2. **Message:** one form. Fields and rules from brief section 6.10: name, organization, email, phone or WhatsApp, sector, *What do you need?* (Digital Systems, Advisory, Venture Partnership, Not sure yet), optional budget band, message, and an unticked consent checkbox.
3. **Talk:** WhatsApp, phone `0115 749 711`, and `info@dovepeaktechnologies.com`, each as a large tap target.
4. **Visit:** the written address, the map, and the opening hours (Mon to Fri 8:00 to 17:00, Sat 9:00 to 17:00).

After submission, the visitor sees a three-step "What happens next": we reply within 2 working hours (confirmed), we confirm a time, and we send the next steps. The success message names the expected reply time. It is never a blank confirmation.

Every enquiry creates one lead record (section 7.3) and one email to `info@`. The enquirer gets an auto-reply.

### 3.5 Page jobs

Each page has one job and one next step. This is the test for every page before it is built.

| Page | Job | Primary CTA | Secondary CTA |
|---|---|---|---|
| Home `/` | Say what we do and route the visitor | Book a free consultation | See our work |
| About `/about` | Show who we are, our values, and our track record | Book a free consultation | Download the company profile |
| Digital Systems `/digital-systems` | Show the eight system categories and what each does | Book a free consultation | See our work |
| Advisory `/advisory` | Show the five advisory services | Book an advisory session | Read our approach |
| Venture Partnership `/venture-partnership` | Show the path from idea to scale | Tell us your idea | See the stages |
| Digital Products `/products` | Say products are coming and collect notify signups | Get notified at launch | Book a free consultation |
| Sectors `/sectors` | Help a visitor find their sector | Book a free consultation | Open the sector's systems |
| Work `/work` | Prove results with four case studies | Start a similar project | Book a free consultation |
| Case study `/work/[slug]` | Show the challenge, the build, and the result | Start a similar project | See all work |
| Approach `/approach` | Explain the five stages and why Dovepeak | Book a free consultation | See the systems |
| Insights `/insights` | Give value, and feed SEO and social | Book a free consultation | Subscribe to the newsletter |
| Contact `/contact` | Get the enquiry in | Book (or send the form) | WhatsApp |
| Privacy `/privacy` | Explain data use under the Kenya Data Protection Act 2019 | Contact us | |
| 404 | Recover the visitor | Go to home | See our work, Contact |

### 3.6 Copy rules

These come from brief section 0 and are enforced in review:

- Use the company name *Dovepeak Technologies* only. Never *Dovepeak Digital*, *Digital Solutions*, or *DDS*.
- Tone: confident, declarative, specific. No hype words (revolutionary, world-class, cutting-edge), no emoji, no "we don't just" comparisons.
- Numbers only from the profile: 10+ client organizations, 30+ projects, 14 sectors, 4 pillars. Results in case studies only where the client has confirmed them; otherwise the case study says "Results: to be confirmed" and is not published until it is filled.
- Founder: Joseph Kirika, Founder & CEO, on the About page. Other team members are shown from the back office (section 7.7) once their details are confirmed.
- Every page's first screen answers three questions: what it is, who it is for, and what to do next.

### 3.7 Insights and clarity

- Launch with three articles from brief section 6.11. Each ends with the same CTA block.
- Each article carries its category (Digital Systems, Growth and Advisory, Founders, Sector Guides) so visitors find their area.
- The newsletter signup sits in the footer and the end of each article.

---

## 4. Target architecture

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js, App Router, TypeScript, latest stable 15.x (upgrade from 14.2.35) | Current stable line; 14 has open critical advisories |
| Runtime | Node.js 20 LTS or later, run with `next start` under systemd | Runs on your servers; no vendor lock-in |
| Reverse proxy | Nginx or Caddy with TLS (Let's Encrypt) | Standard, HTTPS on every domain (brief step 1) |
| Database | PostgreSQL (self-hosted, same server or a second one) | Replaces Supabase; holds leads and staff only |
| Data access | Drizzle ORM and drizzle-kit migrations | Typed schema, plain SQL migrations, small footprint |
| Staff auth | Invite-only accounts, Argon2id password hashes, server-side sessions in Postgres, secure HTTP-only cookies | No public sign-up; no third-party auth service needed |
| Email | Postmark (already in use) | Keep. The sending domain must be verified for `dovepeaktechnologies.com` |
| Styling | Tailwind CSS (one version), theme from `brand/tokens.css` | Brand tokens become the only colours and type sizes |
| Font | Open Sans via `next/font/google` (self-hosted at build) | Brief rule: Open Sans everywhere |
| Icons | Lucide, plus one inline WhatsApp SVG | Brief section 4 |
| Analytics | GA4 and Meta Pixel, loaded only after consent | Brief sections 10 and 11 |
| Booking | Built in-house: availability rules, slot picker, and a database guarantee against double-booking (section 7.6) | No external booking link is available; brief section 6.10 |
| Hosting | Your servers; the Vercel deploy is retired at cutover | Your request |

**Tailwind:** the repo has both Tailwind 3 (`tailwindcss`) and Tailwind 4 (`@tailwindcss/postcss`), and PostCSS loads the v3 plugin. Pick one version during Phase 1. This plan assumes v4 with `@tailwindcss/postcss`, and the theme moves into CSS variables from `tokens.css`.

**Images:** case study screenshots, team and office photos (when approved), and logos live in `public/` as versioned assets. No image upload is needed, because the admin does not manage content. This removes Cloudinary and the Supabase storage bucket.

---

## 5. What to remove

Delete these from the codebase in Phase 1. The old code stays in git history and in the archive branch.

**Pages and routes**
- `src/app/(client)/**` (client dashboard: projects, onboarding, financials, quotes, chat, support, feedback, settings)
- `src/app/(auth)/**` except a staff-only sign-in at `/admin/sign-in` (public login, sign-up, forgot password, reset password go)
- `src/app/(pages)/pricing`, `src/app/(pages)/payments/mpesa`, `src/app/get-a-quote`
- `src/app/(admin)/**` except the lead inbox and the staff sign-in (projects, financials, support, feedback, chat, messages, content screens for portfolio, services, and updates)
- `src/app/auth/callback`

**API routes**
- `src/app/api/seed` (no replacement; content is in the repo)
- `src/app/api/mpesa/**` (STK push and callback)
- `src/app/api/cloudinary/sign`
- `src/app/api/email`, `src/app/api/contact`, `src/app/api/getQuote` (replaced by one enquiry handler, section 7.2)

**Server actions**
- All of `src/actions/**` that touch projects, financials, support, chat, feedback, settings, payments, quotes, uploads. Only the lead actions and staff auth remain.

**Library and data**
- `src/lib/supabase/**` (client, server, middleware, and all 13 migrations; keep the migrations in the archive branch only)
- `src/lib/data/service-packages.ts` (public prices)
- `src/data/seed-data.json` (its content is rewritten into the new content files)
- `src/lib/constants.ts` (split into typed content modules, section 6)
- `src/middleware.ts` Supabase session logic (replaced by a small staff-only guard)

**Components**
- Client and most admin components; `pricing/*`; `services/ServicesContainer`; `portfolio/ProjectsContainer`; `home/Services`, `home/OurServices`, `home/Explore`, `home/Process` (rewritten, see section 6)

**Dependencies to remove**
- `@supabase/ssr`, `@supabase/supabase-js`, `cloudinary`, `next-cloudinary`, `react-quill`, `framer-motion` (brief: no heavy animation libraries), `react-icons` (replaced by Lucide and one inline SVG), `next-themes` (no dark mode in the brief), `tailwindcss` v3 or `@tailwindcss/postcss` (whichever is not kept)

**Assets to retire**
- `public/refs/` must not be public. Copy the logos into `public/brand/` and move the brief and kit out of `public/` (for example into `docs/brand/`).
- Old logos: `public/core/logo-base*.png`, `not-found.png` (replace with the new 404), and any placeholder images (`services/placeholder-service.svg`, the 2025 challenge images, `news/*`).
- Unused project images, after the four case studies are chosen.

**Repository**
- `c:\Users\josep\dds-portfolio` (legacy Vite app): copy the screenshots it needs into `public/work/` and archive the app.

---

## 6. Information architecture and build structure

### 6.1 Routes

| Route | Source | Notes |
|---|---|---|
| `/` | Brief 6.1 | Hero, routing cards (3.2), pillars, systems grid, sectors, case studies, testimonials, method, founder call-out, final CTA |
| `/about` | Brief 6.2 | Story, numbers, mission, vision, values, Why Dovepeak, team (published members from the back office, section 7.7), company profile PDF |
| `/digital-systems` | Brief 6.3 | Eight anchored sections (`#websites-ecommerce`, `#web-mobile-apps`, `#business-management`, `#sector-systems`, `#platforms-marketplaces`, `#payments-integrations`, `#automation-data-ai`, `#cloud-security-support`), "included with every system", FAQ |
| `/advisory` | Brief 6.4 | Five services, booking CTA |
| `/venture-partnership` | Brief 6.5 | Five-stage timeline, who it's for, "Tell us your idea" |
| `/products` | Brief 6.6 | Teaser and notify signup only |
| `/sectors` | Brief 6.7 | Fourteen sectors with slugs |
| `/sectors/[slug]` | Phase 2 | One page per sector, after the index is live |
| `/work` | Brief 6.8 | Four case studies, client name row |
| `/work/[slug]` | Brief 6.8 | Case study template |
| `/approach` | Brief 6.9 | Five stages, Why Dovepeak |
| `/insights` and `/insights/[slug]` | Brief 6.11 | Three launch articles, MDX |
| `/contact` | Brief 6.10 | Booking (`#book`), form, WhatsApp, phone, address, hours, map |
| `/booking/[reference]` | This plan | Confirmation page with the `.ics` download, and the manage link (reschedule or cancel) |
| `/privacy` | Brief 11 | Kenya Data Protection Act 2019 policy |
| `/admin/sign-in`, `/admin`, `/admin/leads`, `/admin/leads/[id]` | This plan | `noindex`, not linked from the public site |
| 404 | Brief 5 | Branded, links to Home, Work, Contact |

### 6.2 Content modules

Content is typed and versioned in the repository:

- `content/site.ts`: company name, tagline, contact details (phone, WhatsApp, email, address, hours), social links, and the WhatsApp pre-filled text. One source for every page and for the footer. The address is "Nairobi, Kenya". Social links are empty until the new account URLs are supplied, and any empty link is hidden on the site.
- `content/pillars.ts`: the four pillars, their headlines, and their services.
- `content/systems.ts`: the eight digital system categories, each with description, typical sectors, and linked case studies.
- `content/advisory.ts`, `content/venture.ts`, `content/approach.ts`: the remaining pillar and method content.
- `content/sectors.ts`: the fourteen sectors, slugs, and what we build.
- `content/work/*.mdx`: one file per case study (four at launch).
- `content/insights/*.mdx`: one file per article.
- `content/testimonials.ts`: the four real testimonials from brief section 7, and the client name row from brief 6.8. No placeholder names.
- `content/faq.ts`: FAQ questions and answers (answers are a TODO until confirmed).

Every page reads from these modules. No page holds hard-coded company facts.

### 6.3 Components

Shared: `SiteHeader` (desktop nav, "What We Do" dropdown, mobile sheet with a visible primary CTA), `SiteFooter`, `FloatingWhatsApp`, `PrimaryCta`, `SecondaryCta`, `SectionHeader` (eyebrow, heading, intro), `Section` (navy and off-white variants, alternating), `Card`, `Stat` (numbers strip), `Timeline` (for the five stages), `SectorTile`, `SystemTile`, `CaseStudyCard`, `Testimonial` (static carousel with reduced-motion support, no library), `Faq` (accessible disclosure), `EnquiryForm`, `BookingEmbed`, `ContactBlock`, `CookieNotice`, `Breadcrumbs`, `NotFound`.

Admin: `AdminLayout`, `SignInForm`, `LeadTable` (filter by type and status), `LeadDetail` (edit status, add note).

---

## 7. Lead handling and back end

### 7.1 Data model

Postgres tables, kept small:

- `staff_users`: id, email (unique), name, password_hash, role (`admin`), created_at, last_login_at, disabled_at.
- `staff_sessions`: id, user_id, token_hash, expires_at, created_at, ip, user_agent.
- `leads`: id, type (`enquiry`, `consultation`, `newsletter`, `product_notify`), status (`new`, `contacted`, `qualified`, `won`, `closed`, `not_a_fit`), name, email, phone, organization, sector, need (`digital_systems`, `advisory`, `venture_partnership`, `not_sure`, `products`), budget_band, message, consent_at, source_path, utm_source, utm_medium, utm_campaign, ip_hash, created_at, updated_at.
- `lead_notes`: id, lead_id, author_id, body, created_at.
- `rate_limits`: key, window_start, count (used for form throttling; pruned by a daily job).
- Booking tables, described in section 7.6: `booking_settings`, `availability_rules`, `availability_blocks`, `bookings`.
- `team_members`, described in section 7.7.
- `leads` gains an optional `booking_id`, so every booking also appears in the lead tracker.

No client, project, invoice, or payment tables.

### 7.2 One enquiry handler

A single server action validates input with Zod, then:

1. Rejects the request if the honeypot field is filled, and throttles by hashed IP (for example 5 submissions per 10 minutes).
2. Writes one `leads` row.
3. Sends one email to `info@` through Postmark, with the lead's details escaped in the HTML and a link to the admin lead page.
4. Sends an auto-reply to the enquirer.
5. Returns the expected reply time and the "what happens next" text.

Bot protection: honeypot and throttling at launch. Cloudflare Turnstile is an option if spam appears; it is not required for Phase 1.

The same handler serves the enquiry form and the newsletter and product-notify signups (type-specific validation). Bookings use their own flow (section 7.6).

### 7.3 Lead tracker

The brief asks for a tracker with date, source page, UTM source, sector, need, and status. The admin lead table has these columns. The admin can change status and add a note. Export to CSV is a single button, since the team may want a spreadsheet.

### 7.4 Staff access

- No public sign-up. Staff accounts are created by a one-time CLI command (`npm run staff:invite -- email`), which emails a set-password link valid for 24 hours.
- Sign-in is rate-limited. Sessions expire after 8 hours of inactivity. Sign-out clears the session row.
- All `/admin` routes and every admin server action check the session and the `admin` role. The check runs in the action, not only in the layout (audit H5).
- `/admin` is marked `noindex`, is excluded from the sitemap, and is not linked from the site.

### 7.5 Email

- Postmark for both the staff notification and the enquirer's auto-reply.
- Sending domain: `dovepeaktechnologies.com`, verified with SPF, DKIM, and DMARC before cutover.
- Templates use the brand navy and the new logo. Every value from a form is HTML-escaped.

---

### 7.7 Team management (back office)

- Table `team_members`: id, name, role, bio, photo path (in `public/team/`), sort order, status (`draft` or `published`), created and updated times.
- Admin page `/admin/team` lists members in order. Staff can add a member, edit name, role, and bio, upload or pick a photo, reorder, and publish or unpublish. Unpublished members are kept but not shown.
- The About page reads only published members, in the saved order. Founder placement is handled the same way, so the founder can be moved or hidden without a code change.
- Photos are stored as files in `public/team/`, added by the admin upload. Maximum size and format are enforced on upload.
- Rule: no member is shown on the public site unless published by a staff user.

### 7.6 In-house booking

**Scope:** the free 30-minute consultation (brief 6.10) at launch. Advisory sessions use the same engine with their own length. Both types are set up in the admin and are not hard-coded.

**Time handling:** every time is stored in UTC and shown in Africa/Nairobi (UTC+3, no daylight saving). Visitors and staff always see Nairobi time.

**Staff setup (admin, Availability page):**
- Weekly hours. Default: Monday to Friday 08:00 to 17:00, Saturday 09:00 to 17:00 (brief 10). No Sunday.
- Slot length (30 minutes for consultations), buffer between sessions (default 10 minutes), minimum notice (default 24 hours), and how far ahead visitors can book (default 60 days).
- Blocked dates and one-off blocked times (holidays, travel, internal work).

**Visitor flow (on `/contact#book`):**
1. Choose the booking type and the need (Digital Systems, Advisory, Venture Partnership, or Not sure yet).
2. Pick a date. The server returns the open slots for that day: weekly hours, minus blocks, minus existing bookings, minus buffers, minus the minimum-notice window.
3. Enter name, email, phone or WhatsApp, organization, sector, a short message, and an unticked consent checkbox.
4. Submit. The server creates the booking in one database transaction.
5. The confirmation page shows the date and time in Nairobi, an `.ics` download, and a manage link.
6. Emails go to the visitor (confirmation, `.ics`, manage link) and to `info@` (staff notification).
7. Reminders go to the visitor 24 hours and 1 hour before the session, by a scheduled job that sends each reminder once.

**Preventing double-booking:** the application checks availability, but the guarantee lives in Postgres. The `bookings` table has an exclusion constraint on the time range of every confirmed booking (using the `btree_gist` extension), so two simultaneous requests for the same time cannot both succeed. The losing request gets a clear message ("that time was just taken") and the slot list refreshes.

**Data model:**
- `booking_settings` (one row): timezone, slot length, buffer, minimum notice, maximum days ahead.
- `availability_rules`: weekday, start time, end time.
- `availability_blocks`: starts at, ends at, reason.
- `bookings`: id, short reference code, booking type, starts at, ends at, status (`confirmed`, `cancelled`, `completed`, `no_show`), contact details, need, sector, message, consent time, hashed manage token, reminder sent times, cancelled at, and `rescheduled_from_id`.

**Manage link:** a random token is emailed once. Only its hash is stored. The visitor can reschedule or cancel from the link until the cancellation cut-off (default 12 hours before the session). Reschedule creates the new booking and cancels the old one in one transaction.

**Admin (Bookings page):** upcoming and past bookings, filter by status and type, mark completed or no-show, cancel, add a note, and open the linked lead.

**Tests:**
- Slot generator: weekly hours, buffers, minimum notice, blocks, the last slot of the day, and a day with no availability.
- Concurrency: two parallel requests for the same slot, where exactly one succeeds.
- End to end: book, receive the confirmation, reschedule, cancel, and see each change in the admin.
- Reminder job: each reminder sent once, even if the job runs twice.

## 8. Security and compliance

### 8.1 Hotfix now (before the rebuild, on the live site)

The live site has critical issues today (audit C1 to C3). They should be closed on the current code first, so the rebuild is not the only protection:

1. Delete `src/app/api/seed` (C1).
2. Remove the M-Pesa callback and STK push routes, since M-Pesa is not live (C2, H1).
3. Add a migration that restricts `profiles` updates so users cannot change `role`, or revoke the self-update policy (C3). The migration must also be checked against the live database.
4. Rotate every secret in `.env.local` if it has been shared or copied (audit M1).
5. Remove the mock payment action and its modal (H4).

This hotfix goes to `main` as a small, separate change. The rebuild starts after it.

### 8.2 Rebuild controls

- Input validation on every form with Zod. Output escaping on every email and page.
- Security headers in Next config: `Content-Security-Policy` (allowing the booking, analytics, and map hosts only), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and HSTS through the proxy.
- Cookies: HTTP-only, Secure, SameSite=Lax for staff sessions.
- Rate limits on sign-in and the enquiry handler.
- Dependencies: `npm audit` in CI, with no high or critical findings in production dependencies at launch.
- Secrets: in environment files readable only by the service user, never committed. `.env*` stays git-ignored.

### 8.3 Compliance (Kenya Data Protection Act 2019)

- Privacy policy at `/privacy` covering what each form collects, why, how long it is kept, and how to request deletion. The retention period is a decision (section 11).
- Cookie notice. Analytics and the Meta Pixel load only after the visitor accepts.
- Consent checkbox on every form, not pre-ticked, with a link to the policy.
- Check whether ODPC registration applies (brief open item 10). This is an open question for the founder and counsel.

---

## 9. Phases, exit criteria, and testing

Phase order follows the brief's six weeks, with the security work moved to the front.

### Phase 0: Secure and decide (days 1 to 3)
- Hotfix (section 8.1) merged to `main`.
- Decisions in section 11 answered.
- Domains and business email set up (brief step 1). Old domain redirect plan confirmed.
- Archive branch created from current `main` (for example `archive/legacy-app`).
- **Exit:** hotfix deployed; decisions recorded in this document.

### Phase 1: Foundation (week 1)
- New branch `rebuild/dovepeak-technologies`.
- Upgrade to Next.js 15, one Tailwind version, delete the removals in section 5.
- Set up Postgres, Drizzle schema, migrations, staff accounts, and session guard.
- Set up `content/` modules, design tokens, Open Sans, logos in `public/brand/`.
- Set up the CI pipeline: type check, lint with zero errors, unit tests, production build, `npm audit`.
- **Exit:** the app builds with no references to Supabase, Cloudinary, M-Pesa, or the old naming; `npm run lint` passes with zero errors.

### Phase 2: Messaging and pages (weeks 2 to 3)
- Build the shared components (section 6.3).
- Build Home, About, Digital Systems, Advisory, Venture Partnership, Products, Sectors index, Approach, and Contact. Desktop and mobile, 360px first.
- Write the three Insights articles, and fill the FAQ where answers are confirmed.
- Build the four case studies once the client results and screenshots are confirmed.
- **Exit:** each page passes its job test in section 3.5, and every page passes a read-aloud check against the copy rules in section 3.6.

### Phase 3: Lead flow and admin (week 3)
- Enquiry handler and newsletter and product-notify signups (section 7.2).
- In-house booking (section 7.6). This is the largest item in the phase, roughly a week of work on its own: availability admin, slot picker, transactional booking with the exclusion constraint, confirmation with `.ics`, manage link, reminder job, and the Bookings admin.
- Staff invite and sign-in, the lead inbox, lead detail, status and notes, CSV export (section 7).
- Postmark notification and auto-reply templates.
- **Exit:** a test enquiry from a real Android phone creates a lead, emails `info@`, sends an auto-reply, and appears in the inbox with the correct source page and UTM values. A test booking on the same phone creates a confirmed booking, sends both emails with a working `.ics`, can be rescheduled and cancelled from the manage link, and shows in the Bookings admin. The concurrency test passes.

### Phase 4: SEO, analytics, legal, quality (week 4 to 5)
- Unique title and meta description per page (brief section 9). Organization, LocalBusiness, Service, and FAQ structured data.
- `sitemap.xml` and `robots.txt`. `/admin` excluded.
- Redirect map (section 10) implemented and tested.
- GA4, Meta Pixel, consent banner, GA4 events from brief section 10.
- Privacy policy and cookie notice.
- Accessibility: WCAG 2.1 AA, keyboard navigation, visible focus, alt text, labelled inputs.
- Performance: Lighthouse mobile Performance at least 90, Accessibility at least 95, Best Practices at least 95, SEO 100.
- **Testing:**
  - Unit tests (Vitest) for validation, rate limits, escaping, redirect map, and authorization checks.
  - End-to-end tests (Playwright) for every form, the booking fallback, the WhatsApp link, the admin sign-in, and a sample of redirects.
  - Accessibility scan (axe) on every public route.
  - Manual pass on a real Android phone and an iPhone.
- **Exit:** all automated checks green; Lighthouse targets met; redirects tested.

### Phase 5: Launch (week 6)
- Server setup: Node, Postgres, Nginx or Caddy, TLS for every domain, systemd services, firewall, automated daily `pg_dump` backups with a tested restore.
- Deploy to your servers. Point DNS. Redirect `dovepeakdigital.com` and `dovepeakdigital.co.ke` (or the `.co.ke` domain you register) to the new domain with 301s.
- Submit the sitemap to Google Search Console. Set up Google Business Profile. Announce on the four social accounts.
- Pre-launch checklist from brief section 13, run in full.
- **Exit:** the checklist is complete, and the redirects, forms, and email work on the production domain.

### After launch
- Monitor the lead inbox daily during the first month. Track conversions in GA4.
- Publish two Insights articles a month (brief section 9).
- Add sector pages (`/sectors/[slug]`) one at a time, after the sector index performs.

---

## 10. Redirects

These 301s run at launch, both within the app and from the old domain.

| Old path | New path |
|---|---|
| `/about-us` | `/about` |
| `/services` | `/digital-systems` |
| `/portfolio` | `/work` |
| `/portfolio/[slug]` | `/work/[slug]` (mapped by slug; the four case studies. Other old projects return 404 with a link to `/work`) |
| `/news` | `/insights` |
| `/news/[slug]` | `/insights/[slug]` (mapped where an article exists; otherwise 404) |
| `/blogs` | `/insights` |
| `/contact-us` | `/contact` |
| `/get-a-quote` | `/contact` |
| `/pricing` | `/contact` |
| `/login`, `/signup`, `/forgot-password`, `/reset-password` | `/` |
| `/payments/mpesa` | `/contact` |
| `/dashboard/**` | `/` |
| `dovepeakdigital.com/**` | same path on `dovepeaktechnologies.com` where it exists, otherwise `/` |

The redirect map lives in one file and has a unit test.

---

## 11. Decisions and defaults

Resolved items are marked. Items that are still open are listed after the table.

| # | Question | Default I will use | Why it matters |
|---|---|---|---|
| 1 | **Founder name on the site.** | **Resolved:** Joseph Kirika, Founder & CEO, as on the About page. Other team members are still open (item A). | Brief rule 6 |
| 2 | **Testimonials.** | **Resolved:** the brief's four real testimonials and client name row on the home page. Placeholder names are removed. | Credibility |
| 3 | **Office address.** | **Resolved:** Nairobi, Kenya. No Juja line. | Contact page and footer |
| 4 | **Social accounts.** | **Resolved in principle:** accounts are migrated to Dovepeak Technologies. URLs will be supplied later (item B). Links stay hidden until then. | Social links |
| 5 | **Booking.** | **Resolved:** built in-house (section 7.6). No external calendar. | Brief 6.10 |
| 6 | **Old client records.** | **Resolved:** none exist, so nothing is archived or migrated. | Data protection |
| 7 | **Public case studies.** The old app lists about 15 projects; the brief has four. | Launch with the four from the brief. Other projects are not shown. | Brief 6.8 |
| 8 | **Lato.** `tokens.css` loads Lato as secondary. The brief says Open Sans everywhere. | Open Sans only. | Brief section 4 |
| 9 | **Staff sign-in method.** | Invite-only email and password with Argon2id. No third-party login. | Simplest secure option |
| 10 | **Lead retention.** How long to keep enquiries. | 24 months, then delete. | Kenya Data Protection Act |
| 11 | **Response time promise.** The brief says 2 hours during working hours. | Show it only once the team confirms it can meet it. Until then the page says "within one working day". | Credibility |
| 12 | **Hosting details.** Server OS, Node and Postgres available, and whether Postgres runs on the same server. | Ubuntu LTS, Node 20 LTS, Postgres on the same server with backups to a second location. | Deploy path |
| 13 | **Real results for the four case studies.** | Case studies publish only with confirmed results. Otherwise they show "Results: to be confirmed" and stay unpublished. | Brief rule 8 |

**Remaining items:**

- **A. Team members.** Resolved: managed in the back office (section 7.7). The four current members are loaded as drafts, and you publish each one when their details are confirmed.
- **B. Social account URLs** (Facebook, Instagram, LinkedIn, TikTok, X). Still needed. Links stay hidden until you share them.
- **C. Booking rules.** Adopted as defaults (section 7.6): Mon to Fri 08:00 to 17:00, Sat 09:00 to 17:00, 30-minute consultations, 60-minute advisory sessions, 10-minute buffer, 24-hour minimum notice, 60 days ahead, cancellation up to 12 hours before. All are editable in the admin.
- **D. Hosting.** Decided by the build team: Ubuntu LTS, Node 20 LTS, Nginx as reverse proxy with TLS, Postgres on the same server with daily encrypted backups, and the app run as a systemd service.
- **E. Street address.** Resolved: none. The site shows "Nairobi, Kenya".
- **F. Response time.** Resolved: within 2 working hours. The site says so on the contact page and in the success message.

Everything else can start now.

---

## 12. Definition of done

The site is ready to launch when:

- The company name is correct everywhere, and no "Dovepeak Digital", "DDS", "agency", or "SaaS" wording remains. Search confirms this.
- Every page passes its job test (section 3.5). A new visitor can say in one sentence what Dovepeak does and how to contact it, after visiting the home page only.
- Every enquiry creates a lead, a notification, and an auto-reply, tested on a phone.
- A visitor can book, reschedule, and cancel a consultation from the public site. Two simultaneous requests for one slot never both succeed.
- No public page links to login, sign-up, pricing, or payment.
- The admin is reachable only by invited staff, and every admin action checks the session.
- The hotfix and the Supabase, Cloudinary, and M-Pesa code are gone from the repository and the production environment.
- Lighthouse, accessibility, and redirect targets are met.
- The brief's launch checklist (section 13) is complete, with every `TODO` either resolved or consciously deferred.

---

## 13. Immediate next step

1. You send the social account URLs (item B) when ready. Everything else is decided, so the build can start.
2. I start Phase 0: the hotfix on a small branch, and the archive branch. I will not delete code until the hotfix is reviewed.
3. I start Phase 1 on `rebuild/dovepeak-technologies`.

No code has been changed by this plan. The only file written is this document.
