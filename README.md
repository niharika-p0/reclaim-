<<<<<<< HEAD
# ReClaim — Working Prototype

A functional prototype of two of ReClaim's four synopsis objectives:

1. **Unified dashboard** — asset cards per dormant financial asset (bank, EPF, dividend, LIC,
   FD), match confidence, status, and a **Claim Toolkit** drawer with a real checklist-driven
   progress tracker and required-documents list.
2. **AI Explain** — a genuinely working jargon-simplification tool. Paste any confusing term
   and get a plain-language explanation.
3. Bonus: a working **language switcher** (English / Hindi / Marathi) on the core UI strings,
   since multilingual support is objective #1 in the synopsis.

## What's real vs. simulated

| Piece | Status |
|---|---|
| Dashboard, cards, filtering, claim checklist, progress tracker | **Fully working** — real React state, no mocks in the logic |
| AI Explain | **Fully working** if you add an Anthropic API key (see below). Falls back to a small offline glossary otherwise, so it still functions with zero setup. |
| Dormant-asset data (`src/data/mockAssets.js`) | **Simulated.** Bank/EPFO/IEPF/LIC records aren't public APIs — this fixture stands in for the Search Aggregation Engine described in the synopsis. Swapping in real institutional feeds is future work, not something a student prototype can access. |
| DigiLocker documents | **Simulated.** The app shows sample documents and is not connected to DigiLocker. |
| ReClaim demo email verification | **Real email delivery when Gmail SMTP is configured.** It verifies the entered email before opening the simulated document flow; it is not a DigiLocker login code. |
| DigiLocker OAuth / live documents | Not implemented. This requires approved DigiLocker requester access and a separate OAuth integration. |

## Run it

```bash
npm install
npm run dev
```

`npm run dev` starts the Vite app and the ReClaim API server together. Open `http://localhost:5173`.

## Gmail demo verification code

The DigiLocker demo asks ReClaim to email a one-time code to the address entered by the user. After the code is verified, the existing sandbox displays sample documents. This is **ReClaim email verification only**; it does not authenticate with or connect to DigiLocker.

1. On the Gmail account `padwalpratyusha@gmail.com`, enable 2-Step Verification and create an App Password. Google requires 2-Step Verification for App Passwords; use OAuth instead if you do not want an App Password.
2. Add these values to the existing `.env` file in the project root. Do not replace other settings already in `.env`:

   ```dotenv
   GMAIL_USER=padwalpratyusha@gmail.com
   GMAIL_FROM_EMAIL=padwalpratyusha@gmail.com
   GMAIL_APP_PASSWORD=your-16-character-app-password
   OTP_HASH_SECRET=your-long-random-secret
   API_PORT=3001
   ```

   Generate `OTP_HASH_SECRET` with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
3. Restart `npm run dev`. The backend sends codes through Gmail SMTP; codes expire after 5 minutes, are limited to 5 attempts, and resend requests are throttled.

Keep `.env` private. The sender App Password is read only by the server and must never be put in a `VITE_` variable. Google documents Gmail SMTP at `smtp.gmail.com` and its TLS ports [here](https://developers.google.com/workspace/gmail/imap/imap-smtp). App Passwords require 2-Step Verification and may not be available on every account [per Google](https://support.google.com/mail/answer/185833?hl=en).

The sender is prefilled in `.env.example`, but **actual sending remains disabled until you add the App Password and OTP hash secret to `.env`**. The API reports a setup message in the UI if the sender is not configured.

## Enable live AI Explain (optional)

Without any setup, AI Explain uses a small built-in glossary (EPF, UAN, IEPF, KYC, nominee,
etc.) so the demo works instantly. Add the AI key to `.env` to make it answer *any* term live:

```bash
# If .env does not exist, copy .env.example to .env. If it already exists, add only:
# VITE_ANTHROPIC_API_KEY=your-key
npm run dev
```

Get a key at https://console.anthropic.com. Note this calls the Anthropic API directly from
the browser with the key embedded client-side — fine for a local demo/review, **not** how a
production app should ship a key.

## Project structure

```
src/
  components/   Header, Dashboard, AssetCard, ClaimDrawer, ExplainPanel
  data/         mockAssets.js (fixture data + offline glossary), i18n.js (labels)
  lib/          explainService.js (AI Explain: live API call + fallback)
server/         Express API for ReClaim demo email verification
  App.jsx       state + wiring
```

## Extending this toward the full synopsis

- Family Tree / nominee manager — next feature to add, same pattern as ClaimDrawer.
- Real DocLocker — would need a backend (S3/Firebase + encryption at rest) — out of scope for
  a frontend-only prototype.
- Search Aggregation Engine — would need actual institutional API access, which isn't publicly
  available; a review-stage prototype like this is expected to simulate it.
=======
# reclaim-
ReClaim is a digital platform that helps individuals and families discover and recover unclaimed financial assets in India, including bank deposits, EPF, insurance policies, and dividends. It offers a unified dashboard, secure document locker, claim tracking, family mapping, and AI-powered financial explanations.
>>>>>>> 533c1873557d5f083e7e5d8a280db5ee2d104a18
