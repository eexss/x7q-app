# Pay leeway — iPhone test app (design)

## Intent
A working test app the founder runs on his own iPhone through Expo Go, to feel the
customer journey of a Sharia-compliant buy-now-pay-later service before raising
money, applying to SAMA's sandbox, or hiring a team. Its code is the start of the
real customer app.

## Goals
- Arabic, right-to-left, consistent with the Pay leeway logo and colours.
- Six sections: sign-in (simulated Nafath) + device lock; home; scan-to-buy with the
  murabaha steps; my installments; "I'm in hardship"; Sharia transparency.
- Runs in Expo Go on iPhone from the founder's Mac; all JavaScript.

## Non-goals
No server, no real money, no real Nafath/SIMAH/Nafith/payment gateway. Data lives on
the phone only (AsyncStorage). No App Store / TestFlight build yet.

## Anti-goals
- Any late fee, interest, or amount that grows with delay — anywhere, even in copy.
- A hardship action that changes amounts (it may only move dates).
- Asking for or storing real card numbers or passwords.

## Constraints
- Expo SDK 58 (current Expo Go). JavaScript only. expo-router.
- Brand: primary #0146E0, secondary #678BDA, ground #E3DFD3; name "Pay leeway",
  domain payleeway.com. Arabic font: IBM Plex Sans Arabic.
- Plans: 4 payments, no markup, contract = payment on the customer's behalf;
  6 months markup 6% and 12 months markup 12%, contract = murabaha
  (promise → Pay leeway buys from merchant → constructive possession at merchant →
  sale to customer → merchant ships as Pay leeway's agent). First installment paid at
  purchase. Limits: 3,000 SAR (4 payments), 12,000 SAR (murabaha), on outstanding.
- Default with delay: remaining installments fall due (shown as policy text only).

## Approaches (chosen: 1)
1. Expo Go on the founder's Mac — free, live reload, real device; chosen.
2. Xcode direct install — reinstall every 7 days, heavy setup.
3. TestFlight — paid Apple developer account; later.

## Left to the builder
Exact layout and visuals within the brand; demo merchants and products; copy wording.
