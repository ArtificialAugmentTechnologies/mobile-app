# Gig & Local Services App

Android app for part-time jobs, hiring and puncture help, starting in Salem. See [PLAN.md](PLAN.md) for status.

## Run it

Needs [Node.js 24 LTS](https://nodejs.org).

```bash
npm install
npm run mobile     # then scan the QR code with Expo Go on an Android phone
npm run web        # or open http://localhost:8081/phone.html for a phone-sized preview
```

## Check it

```bash
npm run typecheck
npm run lint
npm test
```

## Where things are

| To change… | Edit |
|---|---|
| App name, package name, link scheme | `mobile/config/identity.json` |
| Colours, spacing, type sizes | `mobile/theme/tokens.ts` |
| Text in any language | `mobile/i18n/locales/*.json` |
| Job and service categories | `shared/src/verticals.ts` |
| Job templates, plans and prices | `shared/src/hiring.ts` |
| Demo jobs, businesses and workers | `shared/src/seed/` |
| Logo and icons (placeholders for now) | `mobile/assets/brand/` |
