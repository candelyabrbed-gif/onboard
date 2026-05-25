# Ratio — Onboarding + Weekly Summary · Implementation Handoff

> Hand this file to a fresh Claude Code agent. It's self-contained — no
> conversation history needed.

---

## 0. What you're building

**Ratio** is a focus/time-recovery app. Two flows are designed and ready to
ship:

1. **First-launch onboarding** — 6 screens that end with the user granting
   Usage-Access + Accessibility permissions and the candle being lit.
2. **Weekly summary → paywall** — 4 visible screens + 1 hidden regression
   screen. Recaps the user's week, projects 3 weeks out, and converts on
   an annual subscription with a 50% intro discount.

For v1, the weekly summary runs **immediately after onboarding completes**
(treat install → onboarding → free trial start → first weekly summary as
one continuous flow). Real cadence (weekly thereafter, post-trial gating)
is a future task — see §13.

---

## 1. Source-of-truth files (READ FIRST)

The design canvas lives in this repo. **Do not redesign anything — port
1:1 to the production stack.** Every measurement, color, font weight, and
copy line is final.

| What | File | Notes |
|---|---|---|
| Onboarding flow | `onboarding-flow.jsx` | 6 screens, two variants |
| Weekly summary + paywall | `paywall-flow.jsx` | 4 visible + 1 hidden |
| Shared atoms | `onboarding-flow.jsx` (top) | `COLORS`, `FONTS`, `MetaLabel`, `ProgressDots`, `BottomBar`, `Tick` |
| Paywall atoms | `paywall-flow.jsx` (top) | `TYPE`, `PRICING`, `MOCK`, `StatBigRow`, `StreakDots`, `WeekBars`, `OfferCard`, `ProjectionInfographic`, `RegressionInfographic` |
| Candle asset | `assets/ratiologocandle_animated_full.svg` | Self-animating (flame sway + glow). Used on onboarding screen 1 and weekly-summary celebrate. |
| Design canvas runtime | `Onboarding.html`, `design-canvas.jsx`, `ios-frame.jsx`, `android-frame.jsx`, `tweaks-panel.jsx` | Local preview only — **do not ship**. Run `python serve.py` and open `http://127.0.0.1:5173/Onboarding.html` to see every screen. |
| Variant lab (do not ship) | `screen3-variants.jsx` | 14 experimental projection variants — exploration only. |

**Start by running `python serve.py` and walking the whole canvas.** Use
the "Weekly summary step jumper" tweak to flip through every screen in
both `editorial` and `candlelight` themes.

---

## 2. Stack

The canvas is React + Babel-standalone (browser-only design tool). It is
**not** the production stack.

- **If this repo already has a production app** (Android / iOS / RN /
  Flutter / Compose / SwiftUI / web): match it. Do not introduce a new
  framework.
- **If this is greenfield**: default to **React Native (Expo)** unless the
  user says otherwise. iOS-frame `402×874` + Android-frame `412×892` in
  the canvas means both platforms must look identical.

Confirm the chosen stack with the user **before** writing app code.

---

## 3. Scope of v1

Ship these screens, in order, end-to-end. Every screen is a 1:1 port —
match copy, spacing, type, and animation timing.

### Onboarding (6 screens)

```
01  Every minute is burning           — candle + two-beat copy fade
02  Nothing is given. Everything earned. — center-aligned headline + Begin
03  How much you scroll               — picker (4 buckets, default "2to4")
04  How much you want back            — picker (4 buckets)
05  Set your ratio                    — Hard/Soft slider, default 1:1
06  Light it                          — two permission rows (Usage + A11y)
```

CTA pattern: pill button at the bottom (`BottomBar` style `pill` with
`hideProgress`). Step 02 is `floating`. See `onboarding-flow.jsx` for
exact styles.

### Weekly summary (4 visible + 1 hidden)

```
01  Let's start your weekly summary    — candle fades in, "Begin"
02  Your week in pixels                — auto-played pixel-grid story
03  Projection + paywall (combined)    — 3 stacked sections, see §4
04  Celebration · candle lit           — locked-in offer + value bullets
05  Regression (hidden)                — only via deep-link / last-chance
```

---

## 4. The combined screen 03 (most complex)

This screen has **three stacked sections in one scroll view**:

1. **Top — Projection**
   `3 WEEKS FROM NOW / At this point, you'll likely have…` followed by
   `ProjectionInfographic` (stat rows + streak dots + bullet list).

2. **Middle — Standard pricing** (anchor, no discount)
   `KEEP YOUR RATIO / Standard pricing.` Two tier rows:
   - Annual · `$59.99/yr` · `$4.99/mo · billed annually` (preselected)
   - Monthly · `$4.99/mo` · cancel anytime

3. **Bottom — Discount offer card**
   `SPECIAL OFFER · 3 DAYS LEFT · 50% OFF`, big `$29.99/year`, struck
   `$59.99/yr`, two-line subtitle, **`Claim 50% OFF →`** button.

The middle and bottom share the same `pricing` state. The bottom CTA in
the screen's `BottomBar` reflects that state: `Continue Ratio — $59.99/yr`
or `Continue Ratio — $4.99/mo`. **The Claim button bypasses the standard
CTA and navigates straight to the celebration screen.**

---

## 5. Flow + state machine

```
[install]
   ↓
[onboarding 01 → 06]
   ↓  (after Light-it permissions granted)
[free-trial starts, server-side]
   ↓
[weekly summary 01 → 02 → 03]
                        │
              ┌─────────┴────────────┐
              ↓                      ↓
   Claim 50% OFF              Continue Ratio — $X
              ↓                      ↓
       [04 celebrate]         [04 celebrate]
              ↓                      ↓
        Continue → checkout / billing
```

- The "Continue Ratio — $X" bottom CTA on screen 03 should also navigate
  to celebrate (locking in the *standard* price). The current canvas
  treats it as a billing no-op — wire it to the real path.
- Celebrate screen's bottom CTA says **just `Continue`** (no price).
  Tapping it kicks off the real purchase via the platform billing client
  (Google Play Billing on Android, StoreKit on iOS).
- The **regression screen (05)** stays in the bundle but has no UI entry
  point in v1. Wire it behind a feature flag (e.g.
  `ratio.showRegressionOnCancel`) so we can A/B it later.

---

## 6. Pricing — canonical, copy-paste

```ts
const PRICING = {
  annualRegular:   '$59.99',
  annualOffer:     '$29.99',     // promotion: 50% off year 1
  annualOfferMo:   '$2.49',      // displayed only, billed annually
  annualRegularMo: '$4.99',
  monthly:         '$4.99',
  discount:        '50% OFF',
  expiryDays:      3,            // urgency badge ("3 DAYS LEFT")
};
```

**Every visible price ends in `.99`. Never round.**

Wire these to the actual store products:
- Google Play: `ratio_annual_intro` (intro price first year, then regular)
  + `ratio_monthly`.
- App Store: same shape, two subscriptions in one group.

The "expires in 3 days" urgency on the offer card is a real timer driven
by trial-start time. If the user dismisses the screen and re-enters
within 3 days, show the same screen with the timer ticked down. After 3
days, fall back to non-discount paywall (regression-style) — *future
task, not v1*.

---

## 7. Permissions (onboarding screen 06)

Two rows, both must be granted to proceed:

1. **Usage Access** (`PACKAGE_USAGE_STATS`) — needed to read scroll/app
   time for the weekly recap.
2. **Accessibility Service** — needed to gate scroll-heavy apps when the
   user is over their ratio.

For Android, both require deep-linking to system Settings (regular
`requestPermissions` doesn't cover them). For iOS, swap to Screen Time
API (`FamilyControls` + `DeviceActivity`) — this changes the copy on
screen 06; coordinate with the user before changing UI.

---

## 8. Data the weekly summary needs

The `MOCK` object in `paywall-flow.jsx` defines every field. Replace with
real values pulled from the on-device usage store + the user's onboarding
choices.

| Field | Source | Used on |
|---|---|---|
| `thisWeek.productivePerDay` (7 mins/day) | usage store, last 7 days | screen 02 (pixels) |
| `thisWeek.productivePlan`, `productivePlanHits` | from onboarding ratio target | screen 02 |
| `thisWeek.scrollNow`, `scrollPast`, `scrollDeltaPct` | usage store + onboarding "How much you scroll" answer | screen 02, 03 projection |
| `projection.productivePerDay`, `productiveMultiplier` | derive: this-week pace × 3 | screen 03 top |
| `projection.scrollPerDay`, `scrollDelta` | derive: target ratio | screen 03 top |
| `projection.streak` | days the user stayed under their scroll cap | screen 03 top |
| `projection.bullets` | curated list from milestones the user picked (book, language, journal) | screen 03 top |
| `projection.date` | trial-start + 3 weeks, format `MMM D` | screen 03 |
| `regression.*` | mirror of `projection.*` but with no-change projection | screen 05 |

If milestone-picking isn't built yet, ship with the three defaults shown
in `MOCK.projection.bullets` and revisit later.

---

## 9. Theming

Both variants are designed. Pick one for v1:

- **`editorial`** (cream `#E8E6E0` + ink `#1C1C1A` + accent red `#C04B2A`)
  — quieter, default. Reads like the New Yorker app.
- **`candlelight`** (night `#15110C` + cream text `#F2EBD9` + accent amber
  `#F39C1C`) — bolder, candle-vibe. Better at night.

**Default to `editorial`** unless the user opts in. Build the theme as a
swappable token set so the second variant is one config flip away.

Type system: **Inter** (400/500/600), **JetBrains Mono** (for `MetaLabel`
eyebrows), **Cormorant Garamond** (rare — italic dates on the celebrate +
diary screens). All from Google Fonts.

---

## 10. Animations

These are core to the brand. Match the timing:

| Animation | Where | Spec |
|---|---|---|
| Candle fade-up + glow | onboarding 01, weekly 01, weekly 04 (celebrate) | 200 ms wait → 800 ms text fade → 1100 ms candle fade + scale `0.96 → 1` |
| Pixel-grid story | weekly 02 | Auto-plays through 6 beats: appear → shrink to free-hours → red past scroll → clear → green productive → red this-week scroll. `WeekInPixels` exposes an `advanceRef`. **Read its current implementation; do not rebuild from scratch.** |
| Progress dots | every multi-step bottom bar | `cubic-bezier(0.2, 0.8, 0.2, 1)` over 400 ms |
| Tier select | offer card + celebrate | 150 ms transition on border + bg |
| Glow halo on celebrate candle | weekly 04 | Radial gradient, 1200 ms ease |

The candle SVG (`assets/ratiologocandle_animated_full.svg`) already
animates internally — the parent just animates `opacity` and `transform`.
Do not re-implement the flame sway.

---

## 11. Acceptance criteria (definition of done)

A v1 build is shippable when:

- [ ] Onboarding renders all 6 screens with pixel-accurate spacing vs the
      canvas in `editorial` theme on both iOS and Android.
- [ ] The candle SVG animates correctly on screens 01 + weekly 01 +
      celebrate.
- [ ] Usage-Access and Accessibility permissions are actually requested
      and gated (granted state persists across launches).
- [ ] The user's onboarding answers (`scrollTime`, `wantBack`, `ratio`)
      are persisted server-side or in MMKV/SharedPrefs.
- [ ] Free-trial start is logged to the server on completing screen 06.
- [ ] Weekly summary screens 01–04 render with real user data pulled
      from the usage store (no mock values left in production builds).
- [ ] Tapping **`Claim 50% OFF →`** lands on the celebrate screen with
      annual preselected; tapping `Continue →` launches a real Google
      Play / StoreKit purchase sheet for `ratio_annual_intro`.
- [ ] Tapping the bottom `Continue Ratio — $X` on screen 03 launches the
      standard-price purchase sheet.
- [ ] The regression screen (05) is bundled but not linked from the UI;
      a feature flag (`ratio.showRegressionOnCancel`) exists with a unit
      test asserting it stays off by default.
- [ ] All prices end in `.99` everywhere. No `$30`, no `$5.00`.
- [ ] The celebrate screen shows the "WHAT YOU GET · BY JUNE 1" bullets
      with the user's real projection deltas, not the mock values.
- [ ] No "less than a coffee · candle stays lit while you do" string
      exists anywhere in the codebase (it was removed from the design).
- [ ] No "Show me what I'll lose →" button exists (it was removed too).

---

## 12. Out of scope for v1

- The variant lab in `screen3-variants.jsx` — exploration only.
- Recurring weekly summary delivery (notification + re-entry). The recap
  shows once after onboarding for v1. Full weekly cadence is a separate
  task.
- Post-trial gating logic (showing regression screen when discount
  expires).
- The `candlelight` theme as a runtime user toggle — build the token set
  but don't expose it yet.
- Localization. All copy is English-only in v1.
- Analytics / telemetry plumbing beyond `trial_started` and
  `purchase_completed` events.

---

## 13. Open questions — resolve with user before coding

1. **Platform target for v1**: iOS only, Android only, or both? The
   canvas shows both.
2. **Tech stack** (if greenfield): React Native (Expo) or native?
3. **Backend for user state / trial timer**: does one exist, or do we
   need to stub one? If stubbed, where does it live?
4. **Real product IDs in the store**: are `ratio_annual_intro` /
   `ratio_monthly` already created in Play Console / App Store Connect?
5. **Milestone picker**: should the user pick their own bullets ("1
   book / 600 Spanish words / etc."), or do we ship with defaults for
   v1?
6. **Free-trial length**: 7 days assumed throughout the canvas. Confirm.

Pause and ask the user these before writing app code. Do not guess.

---

## 14. How to verify visually

Run the canvas locally and pan to:

- Section **"Ratio · Onboarding"** → all 6 onboarding screens, both themes
- Section **"Weekly summary · 4 screens + hidden regression"** → screens
  01 → 05 in order
- Use the "Weekly summary step jumper" tweak to jump to any step

Every pixel, color, and copy line you see in the iOS frame is what
should appear in the shipped app.
