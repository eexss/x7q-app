# Pay leeway iPhone Test App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An Arabic RTL Expo app (JavaScript) that runs in Expo Go and walks a customer through sign-in, scan-to-buy with murabaha steps, installments, hardship and Sharia transparency.

**Architecture:** Pure domain logic in `src/domain/` (no React, tested with `node --test`); one React context store in `src/store.js` persisted to AsyncStorage; screens under `app/` with expo-router.

**Tech Stack:** Expo SDK 58, expo-router, expo-camera, expo-local-authentication, @react-native-async-storage/async-storage, react-native-svg, @expo-google-fonts/ibm-plex-sans-arabic.

**Spec:** `docs/superpowers/specs/2026-12-21-payleeway-ios-test-app-design.md`

## Global Constraints
- JavaScript only; Expo SDK 58.
- Colours: primary `#0146E0`, secondary `#678BDA`, ground `#E3DFD3`.
- Plans: `p4` n=4 markup 0 contract `payment_on_behalf`; `p6` n=6 markup 0.06 `murabaha`; `p12` n=12 markup 0.12 `murabaha`.
- Limits on outstanding: 3000 (p4), 12000 (p6+p12). First installment paid at purchase.
- No amount ever increases after purchase. Hardship moves dates only.
- Dates are local `YYYY-MM-DD` strings.

## Review Focus
1. Installment rounding — amounts must sum to the grand total exactly (e.g. 1388.60 over 6).
2. Month-end due dates — 2027-01-31 + 1 month → 2027-02-28.
3. A random or hostile QR code — rejected with a message, never crashes.
4. A purchase above the remaining limit — declined before the offer can be approved.
5. Hardship on a partly paid order — paid rows untouched, unpaid rows shifted, total unchanged.

---

### Task 1: Domain logic

**Files:** Create `src/domain/money.js`, `src/domain/dates.js`, `src/domain/plans.js`, `src/domain/orders.js`, `src/domain/qr.js`; Test `tests/domain.test.mjs`.

**Interfaces — Produces:**
- `addMonths(ymd: string, k: number) -> string`, `today() -> string`, `ymd(date) -> string`
- `PLANS` (object keyed `p4|p6|p12`: `{id,n,markup,contract,label}`), `LIMITS = {short:3000,long:12000}`
- `buildSchedule(total: number, planId: string, start: string) -> {grand, installments: [{due, amount, paid, paidAt}]}`
- `createOrder({merchant, items, total, planId, now: string}) -> Order` (includes `contractLog: [{step, at}]`, five steps for murabaha, two for p4)
- `outstanding(orders, kind: 'short'|'long') -> number`, `checkEligibility(orders, total, planId) -> {ok, available, grand}`
- `payNext(order, now) -> Order`, `payAll(order, now) -> Order`, `applyHardship(order, months: 1|2|3, now) -> Order`, `instStatus(inst, today) -> 'paid'|'overdue'|'due'|'upcoming'`
- `parseOrderQR(text) -> {ok:true, merchant, items, total} | {ok:false, error}`; QR format `PLW1:` + JSON `{m, i:[[name,price,qty]]}`.

- [ ] Step 1: tests — `sum(buildSchedule(1310,'p6',...).installments.amount) === 1388.6`; `addMonths('2027-01-31',1)==='2027-02-28'`; `parseOrderQR('hello').ok===false`, `parseOrderQR('PLW1:{bad').ok===false`, valid string parses with total = Σ price×qty; `checkEligibility` with 2900 outstanding and 200 purchase on p4 → `ok:false`; `applyHardship` keeps grand and paid rows, shifts unpaid dues by months; `payNext` marks only the first unpaid.
- [ ] Step 2: `node --test tests/` → fails. Step 3: implement. Step 4: passes. Step 5: commit.

### Task 2: App shell, brand and store

**Files:** `app/_layout.js`, `app/index.js`, `src/theme.js`, `src/store.js`, `src/ui/*.js` (Text, Button, Card, Logo), `assets/` icon + splash from logo, `app.json`.
- Produces: `useStore() -> {state, actions}` with `state = {user, orders, hardship, unlocked}`; actions `signIn(nationalId)`, `unlock()`, `buy(offer)`, `pay(id, all)`, `requestHardship(id, months, reason)`, `reset()`.
- RTL by styling (`textAlign:'right'`, `writingDirection:'rtl'`, `row-reverse`), not I18nManager.
- [ ] Verify: `npx expo export --platform ios` succeeds.

### Task 3: Sign-in and lock
`app/onboarding.js` (ID: 10 digits starting 1 or 2 → simulated Nafath number screen → approve), `app/lock.js` (expo-local-authentication; falls back to a continue button when unavailable).

### Task 4: Tabs — home, installments, hardship, account
`app/(tabs)/_layout.js`, `index.js` (limits, next installment, scan button), `orders.js`, `help.js` (hardship), `account.js` (Sharia principles, reset demo); `app/order/[id].js` (schedule, pay next/all with device auth, contract log with times, Sharia card).

### Task 5: Scan to buy and offer
`app/scan.js` (expo-camera barcode scanner + "demo order" button), `app/offer.js` (plan choice, eligibility, animated murabaha steps, approve with device auth → order).

### Task 6: Web store QR + delivery
Add a `PLW1:` QR to the existing web prototype checkout; copy the project (no node_modules) to `~/Documents/payleeway-app`; README with the two Terminal commands.
- [ ] Verify: `node --test tests/` passes; `npx expo export --platform ios` passes; web rendering screenshot reviewed.
