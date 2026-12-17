# Build plan

**Status: Phases 1 to 4 are built and pass their checks in the browser. None has been run on an Android phone yet.**

## Phases

- [x] **1. Foundation**: monorepo, tokens, light and dark themes, fonts, four languages, UI components, component gallery
- [x] **2. Auth and onboarding**: splash, onboarding, OTP login (mock), role selection, profile setup for four roles
- [x] **3. Gig jobs, worker**: home feed, search and filters, job detail, apply, applications, invitations, check-in/out
- [x] **4. Gig jobs, business**: dashboard, post-job wizard, applicants, talent search, shifts and attendance, ratings
- [ ] **5. Puncture service**: request flow, map and simulated tracking, nearby shops, partner screens
- [ ] **6. Shared and polish**: chat, notifications, wallet, reviews, settings, plans, referral, offline states, animation and accessibility passes, EAS config, Play Store docs
- [ ] **7. Backend**: Node API, Drizzle on Neon, seed, OTP and JWT auth, Socket.io, Swagger, then switch screens off mock data. *Needs the Neon `DATABASE_URL`.*
- [ ] **8. Admin panel**: outline first, build on request

## Folder structure

```
mobile/
  app/              Expo Router screens
  components/ui/    design-system components
  components/features/   JobCard, ApplicantCard… (Phase 3 on)
  theme/            tokens, theme provider, fonts, contrast check
  i18n/locales/     en, ta, te, hi
  store/            Zustand stores
  services/ mocks/  API client and dummy data (Phase 2 on)
  ai/               future matching and voice agents
  config/           app name and flags
  assets/brand/     logo and icons
shared/             types, zod schemas, statuses, verticals, services, localities
backend/            Phase 7
docs/               Play Store checklist and data safety (Phase 6)
```

## Screens

| Area | Screens | Phase |
|---|---|---|
| Foundation | Component gallery, Not found | 1 |
| Auth | Splash, Onboarding, Phone, OTP, Role selection, Profile setup ×4 | 2 |
| Worker | Home, Search and filters, Job detail, My jobs, Invitation, Shift day, Earnings, Profile | 3 |
| Business | Dashboard, Post a job, Applicants, Compare, Talent search, Shifts, Payments, Profile | 4 |
| Customer | Home, Service selection, Finding mechanic, Nearby shops, Tracking, Vehicles, History | 5 |
| Partner | Requests, Incoming request, Active job, Earnings, Profile | 5 |
| Shared | Chat, Notifications, Wallet, Reviews, Plans, Referral, Settings, Delete account, Help, Terms, Privacy | 6 |

## Decisions

- **Text colours.** Some palette colours fail the WCAG AA rule when used as text (gold, teal and green on white; white on the violet end of the gradient). The palette is unchanged; `…Text` and `…Soft` partners were added, and gradients carrying text use a slightly deeper violet. A test enforces every pair.
- **Dark-mode primary buttons use dark text**, because white on `#7C70FF` fails AA.
- **Hero gradient is indigo**, following the palette. Section 4 of the brief also mentions navy.
- **Fonts follow the text, not the app language**, so a Tamil name looks right on an English screen.
- **Age is asked as a range**, with "Under 18" as a choice that blocks worker sign-up. It is self-declared; the ID check is what confirms it.
- **One account holds several roles.** A role exists once its profile is saved, and the mock keeps accounts on the phone by number.
- **Demo jobs are dated from today**, and each new worker starts with an invitation, a shift today and some history, so no screen is empty. Business names are invented.
- **Job matching is rule-based** (`mobile/ai/matching.ts`): skill, free time, distance, then pay. A future AI matcher can replace it behind the same interface.
- **Distances are straight lines between areas**, using approximate area centres. Real locations come with maps in Phase 5.
- **The 10% platform fee is added on top of wages**, so workers always receive the pay the ad promised.
- **Jobs posted on a phone appear in the worker feed on that phone.** Applications from that worker do not reach the business until the real backend (Phase 7).
- **Demo workers answer invitations by themselves** after a few seconds, and the screen says so.
- **Check-in does not check location yet**, and the screen says so.
- **Photos stay on the phone** until the backend has uploads (Phase 7).
- **Moti 0.30** works but its types don't match React Native 0.88, so transitions go through `theme/motion.ts`.

## Deferred

- Lottie: used for the success screen. Onboarding and empty states use animated icons until final artwork exists.
- Map pin for business and shop addresses: Phase 5, with maps. Profiles store an address and an area for now.
- Terms and Privacy links on the login screen: Phase 6, with those screens.
- Customer and partner homes: `mobile/app/home.tsx` is a placeholder until Phase 5.
- Invoice as a PDF: Phase 6. It is a screen for now.
- Plan limits and boost charges are shown but not enforced: they need real payments.
- Automatic SMS reading is wired in the code field but can only be tested once real SMS is sent (Phase 7).
- Glass blur on sheets and the tab bar: Phase 6. It can be slow on low-cost phones, so it needs testing on one first. The tab bar floats on a solid surface for now.
- Shared-element transition from job card to job page: Phase 6, with the animation pass.
- Chat tab: an empty state until Phase 6.
- A shared job link opened while signed out goes to login, then Home rather than the job: Phase 6.

## Before launch

- [x] App name confirmed: NearHand. The Android package name can never change after the first Play Store upload.
- [ ] Decide plan prices and limits, and the boost price. The ones in `shared/src/hiring.ts` are placeholders.
- [ ] Check the women-only shift option against Indian law on job advertisements.
- [ ] Have native speakers review the Tamil, Telugu and Hindi text.
- [ ] Get legal advice before storing Aadhaar images: Indian law restricts how they may be collected and kept. Masked Aadhaar or another ID may be safer.
- [ ] Replace the placeholder logo in `mobile/assets/brand/`.
