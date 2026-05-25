// paywall-flow.jsx
// Weekly summary → hard paywall, paced across 4 screens (+1 hidden).
//
//   01 · Intro                  — "Let's start your weekly summary."
//                                  text fades in, candle lights up,
//                                  CTA "Begin".
//
//   02 · Your week in pixels    — auto-played pixel-grid story:
//                                  appear → shrink to free-hours →
//                                  paint past scroll red → clear →
//                                  paint productive green →
//                                  paint this-week scroll red → done.
//                                  CTA "Continue" advances steps.
//
//   03 · Optimistic projection  — ProjectionInfographic, isolated.
//                                  CTA "Show me how I keep this."
//
//   04 · Hard paywall           — OfferCard, single CTA. Hidden link
//                                  "Show me what I'll lose →" routes to
//                                  the regression view.
//
//   05 · Regression (hidden)    — RegressionInfographic + OfferCard
//                                  (lastChance). Back returns to 04.
//
// All visible screens use a single Inter type system via `TYPE`.
// Mono survives only on MetaLabel.

// ─────────────────────────────────────────────────────────────────────
// Mock data
// ─────────────────────────────────────────────────────────────────────

const MOCK = {
  thisWeek: {
    productiveAvg: '27 min',
    productivePerDay: [24, 32, 18, 28, 35, 22, 30], // Mon..Sun, in minutes
    productivePlan: 30,
    productivePlanHits: 5,
    scrollNow: '1.2 hrs',
    scrollPast: '3.0 hrs',
    scrollDeltaPct: '-60%',
    streak: 5,
  },
  projection: {
    weeks: 3,
    date: 'June 1',
    productivePerDay: '1.5 hrs',
    productiveMultiplier: '3.3×',
    scrollPerDay: '25 min',
    scrollDelta: '-86% vs past',
    streak: 21,
    bullets: ['1 book finished', '600 Spanish words', '5,000 journal words'],
  },
  regression: {
    date: 'June 1',
    scrollPerDay: '3.0 hrs',
    productivePerDay: '~0 min',
    hrsLostPerWeek: '21 hrs',
    yearLost: '1,095 hrs',
    daysEquivalent: '45 days',
    bullets: ['0 books', '0 words', 'streak: dark'],
  },
  // Pulled from onboarding "scrollTime" answer; "2to4" midpoint = 3 h/day.
  pastScrollHoursPerDay: 3,
  freeHoursPerWeek: 34,
};

const PRICING = {
  annualRegular:   '$59.99',
  annualOffer:     '$29.99',
  annualOfferMo:   '$2.49',
  annualRegularMo: '$4.99',
  monthly:         '$4.99',
  discount:        '50% OFF',
  expiryDays:      3,
};

// ─────────────────────────────────────────────────────────────────────
// Inter-led type system. Single family for the new screens; mono only
// for MetaLabel. Six sizes total. No italic, no serif.
// ─────────────────────────────────────────────────────────────────────

const TYPE = {
  face: '"Inter", system-ui, -apple-system, "Helvetica Neue", sans-serif',
  mono: '"JetBrains Mono", ui-monospace, "SF Mono", monospace',
  // sizes
  body:    16,
  sub:     20,
  stat:    32,
  heading: 40,
  button:  15,
  meta:    11,
  // tracking (em-ish; rendered as px since we use fixed sizes)
  trBody:    -0.1,
  trSub:     -0.2,
  trStat:    -0.6,
  trHeading: -1.0,
  trButton:  -0.1,
  // feature settings — tabular nums + stylistic alternates
  features: '"ss01", "cv11", "tnum"',
};

// ─────────────────────────────────────────────────────────────────────
// Reusable infographic primitives (Inter-styled)
// ─────────────────────────────────────────────────────────────────────

function StatBigRow({ kicker, big, sub, accent, variant }) {
  const isDark = variant === 'candlelight';
  const ink = isDark ? COLORS.cream : COLORS.ink;
  const mid = isDark ? COLORS.creamMid : COLORS.inkMid;
  return (
    <div>
      <MetaLabel color={accent || mid}>{kicker}</MetaLabel>
      <div style={{
        marginTop: 4,
        fontFamily: TYPE.face, fontSize: TYPE.stat, lineHeight: 1.05,
        letterSpacing: TYPE.trStat, fontWeight: 600, color: ink,
        fontFeatureSettings: TYPE.features,
      }}>
        {big}
      </div>
      {sub && (
        <div style={{
          marginTop: 4,
          fontFamily: TYPE.face, fontSize: TYPE.body, color: mid, lineHeight: 1.4,
          letterSpacing: TYPE.trBody, fontWeight: 400,
        }}>
          {sub}
        </div>
      )}
    </div>
  );
}

// 7-day mini bar chart of minutes/day.
function WeekBars({ values, plan, accent, variant }) {
  const isDark = variant === 'candlelight';
  const ink = isDark ? COLORS.cream : COLORS.ink;
  const mid = isDark ? COLORS.creamMid : COLORS.inkMid;

  const W = 280, H = 80, pad = 4;
  const max = Math.max(...values, plan) * 1.15;
  const colW = (W - pad * 2) / values.length;
  const barW = colW * 0.6;
  const planY = H - (plan / max) * (H - 8) - 4;

  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  return (
    <div>
      <svg width={W} height={H + 18} viewBox={`0 0 ${W} ${H + 18}`} style={{ display: 'block' }}>
        <line
          x1={pad} x2={W - pad}
          y1={planY} y2={planY}
          stroke={mid} strokeWidth="1" strokeDasharray="3 4" opacity="0.6"
        />
        {values.map((v, i) => {
          const h = (v / max) * (H - 8);
          const x = pad + colW * i + (colW - barW) / 2;
          const y = H - h - 4;
          const overPlan = v >= plan;
          return (
            <g key={i}>
              <rect
                x={x} y={y} width={barW} height={h}
                fill={overPlan ? (accent || ink) : ink}
                opacity={overPlan ? 1 : 0.55}
                rx={2}
              />
              <text
                x={x + barW / 2} y={H + 12}
                fill={mid} fontSize="9"
                fontFamily={TYPE.mono}
                textAnchor="middle"
                letterSpacing="1"
              >{days[i]}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// Dot row for streaks.
function StreakDots({ filled, total, accent, variant, gap = 4, size = 8 }) {
  const isDark = variant === 'candlelight';
  const dim = isDark ? 'rgba(242,235,217,0.22)' : COLORS.lineDim;
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap }}>
      {Array.from({ length: total }, (_, i) => (
        <div key={i} style={{
          width: size, height: size, borderRadius: 999,
          background: i < filled ? (accent || (isDark ? COLORS.amber : COLORS.ink)) : dim,
        }}/>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Section components
// ─────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────
// PROJECTION DATA NOTE
// ─────────────────────────────────────────────────────────────────────
// The 3-week projection here uses static mock copy in `MOCK.projection`,
// but in production these numbers are DERIVED FROM REAL USER DATA:
//
//   • Past scroll/day  ← screentime API, weekly average pre-Ratio
//   • Productive/day   ← screentime in earner apps, weekly average
//   • Scroll delta     ← (currentWeek vs preRatioBaseline) extrapolated
//                         linearly over 3 weeks toward target ratio
//   • Bullets          ← per-app rate × 3 weeks (e.g. Kindle pages/min,
//                         Anki cards/day, Duolingo words learned)
//
// When real data is wired up, replace `MOCK.projection` with a
// `useProjection()` hook that pulls from the user's screentime/store.
// The infographic component itself stays the same.
// ─────────────────────────────────────────────────────────────────────

function ProjectionInfographic({ variant }) {
  const isDark = variant === 'candlelight';
  const ink = isDark ? COLORS.cream : COLORS.ink;
  const mid = isDark ? COLORS.creamMid : COLORS.inkMid;
  const line = isDark ? 'rgba(242,235,217,0.16)' : COLORS.lineDim;
  const card = isDark ? 'rgba(242,235,217,0.04)' : COLORS.bgCard;
  const accent = isDark ? COLORS.amber : COLORS.accentRed;
  const projGlow = isDark
    ? 'linear-gradient(180deg, rgba(243,156,28,0.08), rgba(243,156,28,0) 70%)'
    : 'linear-gradient(180deg, rgba(192,75,42,0.06), rgba(192,75,42,0) 70%)';

  return (
    <div style={{
      border: `1px solid ${line}`,
      background: card,
      borderRadius: 18,
      padding: '22px 22px 24px',
      position: 'relative',
      overflow: 'hidden',
      flexShrink: 0,
      display: 'flex', flexDirection: 'column', gap: 22,
    }}>
      <div style={{
        position: 'absolute', inset: 0,
        background: projGlow, pointerEvents: 'none',
      }}/>

      <div style={{ position: 'relative' }}>
        <MetaLabel color={accent}>3-WEEK PROJECTION</MetaLabel>
        <div style={{
          marginTop: 10,
          fontFamily: TYPE.face, fontSize: TYPE.sub, lineHeight: 1.2,
          letterSpacing: TYPE.trSub, color: ink, fontWeight: 500,
        }}>
          This is you on <span style={{ color: accent }}>{MOCK.projection.date}</span>.
        </div>
      </div>

      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 18 }}>
        <StatBigRow
          variant={variant}
          kicker="PRODUCTIVE / DAY"
          big={MOCK.projection.productivePerDay}
          sub={`${MOCK.projection.productiveMultiplier} your current pace`}
          accent={accent}
        />
        <StatBigRow
          variant={variant}
          kicker="SCROLL TIME / DAY"
          big={MOCK.projection.scrollPerDay}
          sub={MOCK.projection.scrollDelta}
        />
        <div>
          <MetaLabel color={mid}>{MOCK.projection.streak}-DAY STREAK</MetaLabel>
          <div style={{ marginTop: 10 }}>
            <StreakDots
              filled={MOCK.projection.streak}
              total={MOCK.projection.streak}
              accent={accent}
              variant={variant}
              size={8} gap={4}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function RegressionInfographic({ variant }) {
  const isDark = variant === 'candlelight';
  const ink = isDark ? COLORS.cream : COLORS.ink;
  const mid = isDark ? COLORS.creamMid : COLORS.inkMid;
  const dim = isDark ? COLORS.creamMid : COLORS.inkSoft;
  const line = isDark ? 'rgba(242,235,217,0.14)' : COLORS.lineDim;
  const card = isDark ? 'rgba(242,235,217,0.03)' : 'rgba(28,28,26,0.02)';

  return (
    <div style={{
      border: `1px solid ${line}`,
      background: card,
      borderRadius: 18,
      padding: '18px 18px 20px',
      flexShrink: 0,
      display: 'flex', flexDirection: 'column', gap: 16,
    }}>
      <div>
        <MetaLabel color={mid}>IF YOU GO BACK</MetaLabel>
        <div style={{
          marginTop: 8,
          fontFamily: TYPE.face, fontSize: TYPE.sub, lineHeight: 1.2,
          letterSpacing: TYPE.trSub, color: dim, fontWeight: 500,
        }}>
          This is you on {MOCK.regression.date}.
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <StatBigRow
          variant={variant}
          kicker="SCROLL / DAY"
          big={MOCK.regression.scrollPerDay}
          sub="back to your past pace, every day."
        />
        <StatBigRow
          variant={variant}
          kicker="PRODUCTIVE / DAY"
          big={MOCK.regression.productivePerDay}
          sub="the wick goes out."
        />
        <StatBigRow
          variant={variant}
          kicker="LOST IN 3 WEEKS"
          big={MOCK.regression.hrsLostPerWeek}
          sub={`${MOCK.regression.yearLost}/year — ${MOCK.regression.daysEquivalent} of your year, gone.`}
        />

        <div style={{
          paddingTop: 12,
          borderTop: `1px solid ${line}`,
          display: 'flex', flexDirection: 'column', gap: 6,
        }}>
          <MetaLabel color={mid}>WHAT YOU WON'T HAVE</MetaLabel>
          {MOCK.regression.bullets.map((b, i) => (
            <div key={i} style={{
              fontFamily: TYPE.face, fontSize: TYPE.body, color: dim,
              fontWeight: 500, lineHeight: 1.4, letterSpacing: TYPE.trBody,
              display: 'flex', alignItems: 'baseline', gap: 8,
            }}>
              <span style={{ color: mid, fontFamily: TYPE.mono, fontSize: 11 }}>—</span>
              {b}
            </div>
          ))}
        </div>
      </div>

      <div style={{
        fontFamily: TYPE.face, fontSize: TYPE.body, lineHeight: 1.4,
        color: dim, fontWeight: 400,
        letterSpacing: TYPE.trBody, marginTop: 2,
      }}>
        Time is the only currency that matters.
      </div>
    </div>
  );
}

// Special-offer card, used on screens 04 + 05.
// `onClaim` (optional) navigates somewhere else when the user claims the
// discount; if omitted, falls back to the in-card claimed view.
function OfferCard({ claimed, setClaimed, pricing, setPricing, variant, lastChance, onClaim }) {
  const isDark = variant === 'candlelight';
  const ink = isDark ? COLORS.cream : COLORS.ink;
  const mid = isDark ? COLORS.creamMid : COLORS.inkMid;
  const line = isDark ? 'rgba(242,235,217,0.16)' : COLORS.lineDim;
  const accent = isDark ? COLORS.amber : COLORS.accentRed;
  const cream = isDark ? COLORS.night : COLORS.bgCream;

  const PricingTier = ({ id, label, price, perUnit, sub, big }) => {
    const sel = pricing === id;
    return (
      <button
        onClick={() => setPricing(id)}
        style={{
          appearance: 'none', textAlign: 'left',
          border: `1px solid ${sel ? ink : line}`,
          background: sel ? (isDark ? 'rgba(242,235,217,0.04)' : COLORS.bgCard) : 'transparent',
          borderRadius: 12,
          padding: '12px 14px',
          cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 12,
          transition: 'all 0.15s',
        }}
      >
        <Tick selected={sel} variant={variant}/>
        <div style={{ flex: 1 }}>
          <div style={{
            fontFamily: TYPE.mono, fontSize: TYPE.meta - 2, letterSpacing: 1.4,
            textTransform: 'uppercase', color: mid, fontWeight: 500,
          }}>
            {label}
          </div>
          <div style={{
            marginTop: 4,
            fontFamily: TYPE.face,
            fontSize: big ? TYPE.stat : TYPE.sub, lineHeight: 1.05,
            color: ink, fontWeight: 600,
            letterSpacing: big ? TYPE.trStat : TYPE.trSub,
            fontFeatureSettings: TYPE.features,
          }}>
            {price}
            <span style={{
              fontFamily: TYPE.face, fontSize: TYPE.body, color: mid,
              fontWeight: 500, marginLeft: 4, letterSpacing: TYPE.trBody,
            }}>{perUnit}</span>
          </div>
          {sub && (
            <div style={{
              marginTop: 2,
              fontFamily: TYPE.face, fontSize: TYPE.body - 2, color: mid,
              letterSpacing: TYPE.trBody, fontWeight: 400,
            }}>{sub}</div>
          )}
        </div>
      </button>
    );
  };

  if (!claimed) {
    return (
      <div style={{
        border: `1px solid ${accent}`,
        background: isDark ? 'rgba(243,156,28,0.06)' : 'rgba(192,75,42,0.04)',
        borderRadius: 16,
        padding: '14px 16px',
        display: 'flex', flexDirection: 'column', gap: 12,
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
        }}>
          <MetaLabel color={accent}>
            {lastChance ? 'WAIT · LAST CHANCE OFFER' : 'SPECIAL OFFER · 3 DAYS LEFT'}
          </MetaLabel>
          <span style={{
            fontFamily: TYPE.mono, fontSize: 9, letterSpacing: 1.4,
            textTransform: 'uppercase',
            padding: '3px 8px', borderRadius: 999,
            background: accent, color: cream, fontWeight: 500,
          }}>{PRICING.discount}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
          <span style={{
            fontFamily: TYPE.face, fontSize: TYPE.heading, lineHeight: 1.0,
            color: ink, fontWeight: 600, letterSpacing: TYPE.trHeading,
            fontFeatureSettings: TYPE.features,
          }}>
            {PRICING.annualOffer}
            <span style={{
              fontFamily: TYPE.face, fontSize: TYPE.body, color: mid,
              fontWeight: 500, marginLeft: 4, letterSpacing: TYPE.trBody,
            }}>
              /year
            </span>
          </span>
          <span style={{
            fontFamily: TYPE.face, fontSize: TYPE.body,
            color: mid, fontWeight: 400, letterSpacing: TYPE.trBody,
            textDecoration: 'line-through', textDecorationColor: mid,
          }}>
            {PRICING.annualRegular}/yr
          </span>
        </div>
        <div style={{
          fontFamily: TYPE.face, fontSize: TYPE.body, color: mid, lineHeight: 1.4,
          letterSpacing: TYPE.trBody, fontWeight: 400,
        }}>
          That's {PRICING.annualOfferMo}/mo billed annually. Or {PRICING.monthly}/mo monthly.
        </div>

        <button
          onClick={() => { if (onClaim) onClaim(); else setClaimed(true); }}
          style={{
            appearance: 'none', border: 'none',
            background: ink, color: cream,
            fontFamily: TYPE.face, fontWeight: 600, fontSize: TYPE.button,
            letterSpacing: TYPE.trButton,
            height: 44, borderRadius: 999,
            paddingInline: 20,
            cursor: 'pointer',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            marginTop: 2,
          }}
        >
          <span>Claim {PRICING.discount}</span>
          <span style={{ fontSize: 18, marginTop: -2 }}>→</span>
        </button>
      </div>
    );
  }

  return (
    <div style={{
      border: `1px solid ${accent}`,
      background: isDark ? 'rgba(243,156,28,0.06)' : 'rgba(192,75,42,0.04)',
      borderRadius: 16,
      padding: '14px 16px',
      display: 'flex', flexDirection: 'column', gap: 10,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{
          width: 18, height: 18, borderRadius: 999,
          background: accent, color: cream,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: TYPE.face, fontSize: 11, fontWeight: 600,
        }}>✓</span>
        <MetaLabel color={accent}>OFFER ACTIVE · EXPIRES IN {PRICING.expiryDays} DAYS</MetaLabel>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <PricingTier
          id="annual"
          label="ANNUAL · 50% OFF"
          price={PRICING.annualOfferMo}
          perUnit={`/mo · billed annually (${PRICING.annualOffer}/yr)`}
          big
        />
        <PricingTier
          id="monthly"
          label="MONTHLY"
          price={PRICING.monthly}
          perUnit="/mo"
        />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Screen 01 — Intro
// ─────────────────────────────────────────────────────────────────────

function ScreenIntro({ variant }) {
  const isDark = variant === 'candlelight';
  const bg = isDark ? COLORS.night : COLORS.bgCream;
  const ink = isDark ? COLORS.cream : COLORS.ink;
  const mid = isDark ? COLORS.creamMid : COLORS.inkMid;

  // Text fades up first; then the candle fades in. The candle itself
  // is the same self-animating SVG used on onboarding Screen 1 — its
  // flame sway / glow are baked into the file, so we only animate
  // opacity here.
  const [textIn, setTextIn] = React.useState(false);
  const [candleIn, setCandleIn] = React.useState(false);

  React.useEffect(() => {
    const t1 = setTimeout(() => setTextIn(true), 200);
    const t2 = setTimeout(() => setCandleIn(true), 1100);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  return (
    <div style={{
      flex: 1, background: bg,
      display: 'flex', flexDirection: 'column',
      padding: '104px 28px 24px',
      overflow: 'hidden',
    }}>
      <div style={{
        textAlign: 'center',
        opacity: textIn ? 1 : 0,
        transform: textIn ? 'translateY(0)' : 'translateY(10px)',
        transition: 'opacity 0.8s ease, transform 0.8s ease',
      }}>
        <MetaLabel color={mid}>WEEKLY SUMMARY</MetaLabel>
        <div style={{
          marginTop: 12,
          fontFamily: TYPE.face, fontSize: TYPE.heading, lineHeight: 1.05,
          letterSpacing: TYPE.trHeading, color: ink, fontWeight: 600,
          fontFeatureSettings: TYPE.features,
        }}>
          Let's start your<br/>weekly summary.
        </div>
      </div>

      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative',
      }}>
        <div style={{
          opacity: candleIn ? 1 : 0,
          transform: candleIn ? 'scale(1)' : 'scale(0.96)',
          transition: 'opacity 1.0s ease, transform 1.0s ease',
        }}>
          <Candle size={525} lit glow sway/>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Screen 02 — Your week in pixels
// ─────────────────────────────────────────────────────────────────────
//
// 7-step state machine. Cells are SVG rects laid out on a fixed grid.
// Each cell carries: visible (post-shrink), color, and an entry/exit
// progress that drives fade-ins / colour-fills per step.

const PIXEL_STEPS = ['appear', 'shrink', 'paintRed', 'clearRed', 'paintGreen', 'paintNewRed', 'done'];

const PIXEL_CAPTIONS = {
  appear:        { eyebrow: 'YOUR WEEK',         body: 'This is your week in hours.' },
  shrink:        { eyebrow: 'YOUR FREE TIME',    body: 'But this is the free time you actually have.' },
  paintRed:      { eyebrow: 'WHAT IT ATE',       body: 'This is how much scrolling ate.' },
  clearRed:      { eyebrow: 'NOT ANYMORE',       body: 'But now you have <ratio>Ratio</ratio>.' },
  paintGreen:    { eyebrow: 'WHAT YOU MADE',     body: 'You used time rationally.' },
  paintNewRed:   { eyebrow: 'WHAT YOU SCROLLED', body: 'And only this much scrolled.' },
  done:          { eyebrow: 'YOU',               body: "You're in control. You said it's enough." },
};

// Pixel grid.
//
// Cell index 0..167 is row-major in a 12×14 grid (168 = 24h × 7d).
// Survivors are the FIRST `freeHours` cells (top of grid). During shrink,
// cells `freeHours..167` are deleted one-by-one in REVERSE order — so the
// bottom-right corner vanishes first, working backward, until only the
// top survivor block remains. The SVG then crops + zooms to that block
// via a viewBox + width transition (no transform tricks, just attribute
// animation), which naturally centers the survivors.

function PixelGrid({ variant, step, frame, totals }) {
  const isDark = variant === 'candlelight';
  const cellNeutralFill = isDark ? 'rgba(242,235,217,0.06)' : '#FAFAF8';
  const cellNeutralStroke = isDark ? 'rgba(242,235,217,0.35)' : COLORS.ink;
  const red = isDark ? '#E66A2A' : COLORS.accentRed;
  const green = COLORS.accentGreen;

  const COLS = 12;
  const ROWS = 14;
  const TOTAL = COLS * ROWS;          // 168
  const SURV = totals.freeHours;      // 34

  const CELL = 16;
  const GAP = 7;
  const fullW = COLS * CELL + (COLS - 1) * GAP;
  const fullH = ROWS * CELL + (ROWS - 1) * GAP;
  const survRows = Math.ceil(SURV / COLS);
  const survH = survRows * CELL + (survRows - 1) * GAP;

  // How many cells the "wave" overlaps mid-paint — higher = more watery.
  const FEATHER = 2.6;

  // Cell counts honour the half-pixel: a value of e.g. 8.4 paints 9 cells
  // (8 full + 1 half), 7.0 paints 7 cells (all full), 7.9 paints 8 cells
  // (all full — rounded up). Half-paint only happens in the (.2 .. .8)
  // fraction window.
  const slotsFor = (h) => {
    const frac = h - Math.floor(h);
    return frac < 0.05 ? Math.floor(h) : Math.floor(h) + 1;
  };
  const halfFor = (h) => {
    const frac = h - Math.floor(h);
    return frac > 0.2 && frac < 0.8;
  };

  const pastRedCount    = slotsFor(totals.pastScrollHours);
  const productiveCount = slotsFor(totals.productiveHours);
  const newRedCount     = slotsFor(totals.thisWeekScrollHours);

  const halfRedPast = halfFor(totals.pastScrollHours);
  const halfRedThis = halfFor(totals.thisWeekScrollHours);

  // Last index of each painted run (where the half-paint lands).
  const lastPastRedIdx = pastRedCount - 1;
  const lastNewRedIdx  = productiveCount + newRedCount - 1;

  // Determine the visual state of cell `i` for the current step + frame.
  // For paint/clear steps, `amount` (0..target) replaces the boolean half
  // flag — the leading edge fades in/out continuously across FEATHER cells
  // so the wave feels connected, like water filling the row.
  const cellState = (i) => {
    const isSurvivor = i < SURV;

    if (step === 'appear') {
      return i < frame ? { kind: 'neutral' } : { kind: 'hidden' };
    }
    if (step === 'shrink') {
      if (isSurvivor) return { kind: 'neutral' };
      const cutoff = TOTAL - frame;
      return i >= cutoff ? { kind: 'hidden' } : { kind: 'neutral' };
    }

    if (!isSurvivor) return { kind: 'hidden' };

    const inRedZone    = i < pastRedCount;
    const inGreenZone  = i < productiveCount;
    const inNewRedZone = i >= productiveCount && i < productiveCount + newRedCount;

    // target paint amount for a fully-painted cell within its zone.
    // The trailing half-cell tops out at 0.5; everything else at 1.
    const targetIn = (idxInRun, isLast, isHalf) => isLast && isHalf ? 0.5 : 1;

    if (step === 'paintRed') {
      if (!inRedZone) return { kind: 'neutral' };
      const isLast = i === lastPastRedIdx;
      const target = targetIn(i, isLast, halfRedPast);
      const amount = Math.max(0, Math.min(target, (frame - i) / FEATHER));
      if (amount <= 0) return { kind: 'neutral' };
      return { kind: 'red', amount, half: isLast && halfRedPast };
    }
    if (step === 'clearRed') {
      if (!inRedZone) return { kind: 'neutral' };
      const isLast = i === lastPastRedIdx;
      const target = targetIn(i, isLast, halfRedPast);
      // drain RIGHT-TO-LEFT — the last (rightmost) cell loses its paint first.
      const drainFrom = lastPastRedIdx - i;
      const amount = Math.max(0, Math.min(target, target - (frame - drainFrom) / FEATHER));
      if (amount <= 0) return { kind: 'neutral' };
      return { kind: 'red', amount, half: isLast && halfRedPast };
    }
    if (step === 'paintGreen') {
      if (!inGreenZone) return { kind: 'neutral' };
      const amount = Math.max(0, Math.min(1, (frame - i) / FEATHER));
      if (amount <= 0) return { kind: 'neutral' };
      return { kind: 'green', amount };
    }
    if (step === 'paintNewRed') {
      if (inGreenZone) return { kind: 'green', amount: 1 };
      if (!inNewRedZone) return { kind: 'neutral' };
      const idxInRun = i - productiveCount;
      const isLast = i === lastNewRedIdx;
      const target = targetIn(idxInRun, isLast, halfRedThis);
      const amount = Math.max(0, Math.min(target, (frame - idxInRun) / FEATHER));
      if (amount <= 0) return { kind: 'neutral' };
      return { kind: 'red', amount, half: isLast && halfRedThis };
    }
    if (step === 'done') {
      if (inGreenZone) return { kind: 'green', amount: 1 };
      if (inNewRedZone) {
        const isLast = i === lastNewRedIdx;
        const target = targetIn(0, isLast, halfRedThis);
        return { kind: 'red', amount: target, half: isLast && halfRedThis };
      }
      return { kind: 'neutral' };
    }
    return { kind: 'neutral' };
  };

  // Zoom is driven by CSS transform on a wrapper, NOT by changing viewBox
  // (viewBox is an attribute and doesn't transition smoothly). The SVG
  // dimensions stay constant; only the inner <g> scales. The outer
  // container's height transitions to match the post-zoom display area.
  const isPostShrink =
    (step === 'shrink' && frame >= TOTAL - SURV) ||
    ['paintRed','clearRed','paintGreen','paintNewRed','done'].includes(step);

  const ZOOM = 1.3;
  // Post-zoom display height: survivor rows scaled. Pre-zoom: full grid.
  const displayH = isPostShrink ? Math.round(survH * ZOOM) : fullH;

  return (
    <div style={{
      width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center',
      overflow: 'visible',
    }}>
      <div style={{
        width: fullW,
        height: displayH,
        overflow: 'visible',
        position: 'relative',
        transition: 'height 1.6s cubic-bezier(0.32, 0.72, 0, 1)',
      }}>
        <svg
          width={fullW}
          height={fullH}
          viewBox={`-1 -1 ${fullW + 2} ${fullH + 2}`}
          overflow="visible"
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            display: 'block',
            overflow: 'visible',
            transformOrigin: 'top center',
            transform: isPostShrink ? `scale(${ZOOM})` : 'scale(1)',
            transition: 'transform 1.6s cubic-bezier(0.32, 0.72, 0, 1)',
          }}
        >
          {Array.from({ length: TOTAL }, (_, i) => {
            const r = Math.floor(i / COLS);
            const c = i % COLS;
            const x = c * (CELL + GAP);
            const y = r * (CELL + GAP);
            const s = cellState(i);
            if (s.kind === 'hidden') return null;

            const paintColor =
              s.kind === 'red'   ? red   :
              s.kind === 'green' ? green : null;
            const amount = paintColor ? (s.amount != null ? s.amount : (s.half ? 0.5 : 1)) : 0;
            const paintW = CELL * amount;
            const isHalf = !!s.half;
            const strokeW = isPostShrink ? 0.75 : 1;

            return (
              <g key={i}>
                {/* Neutral background fill */}
                <rect
                  x={x} y={y}
                  width={CELL} height={CELL}
                  rx={2} ry={2}
                  fill={cellNeutralFill}
                />
                {/* Painted overlay — under the stroke so the outline stays visible */}
                {paintColor && paintW > 0.1 && (
                  <rect
                    x={x} y={y}
                    width={paintW} height={CELL}
                    rx={isHalf ? 0 : 2} ry={isHalf ? 0 : 2}
                    fill={paintColor}
                    shapeRendering="crispEdges"
                  />
                )}
                {/* Outline ALWAYS on top — survives paint */}
                <rect
                  x={x} y={y}
                  width={CELL} height={CELL}
                  rx={2} ry={2}
                  fill="none"
                  stroke={cellNeutralStroke}
                  strokeWidth={strokeW}
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

// WeekInPixels — Continue-paced.
//
// Each step plays its own mini-animation (cells appearing/vanishing/colouring),
// then PAUSES on completion. The outer Continue button drives the transition
// to the next step. Tapping Continue mid-animation snaps the current step to
// its end state instead of advancing — so the user can fast-forward without
// losing the beat. When Continue is pressed on the final 'done' step,
// `advanceRef.current()` returns false, signalling the parent to navigate to
// the next screen.

function WeekInPixels({ variant, onAdvance }) {
  const isDark = variant === 'candlelight';
  const ink = isDark ? COLORS.cream : COLORS.ink;
  const mid = isDark ? COLORS.creamMid : COLORS.inkMid;
  const red = isDark ? '#E66A2A' : COLORS.accentRed;
  const green = COLORS.accentGreen;

  const productiveMins = MOCK.thisWeek.productivePerDay.reduce((a,b) => a+b, 0);
  const productiveHours = productiveMins / 60;
  const thisWeekScrollPerDay = parseFloat(MOCK.thisWeek.scrollNow);
  const totals = {
    freeHours:            MOCK.freeHoursPerWeek,
    pastScrollHours:      MOCK.pastScrollHoursPerDay * 7,
    productiveHours:      productiveHours,
    thisWeekScrollHours:  thisWeekScrollPerDay * 7,
  };

  const [stepIdx, setStepIdx] = React.useState(0);
  const [frame, setFrame] = React.useState(0);
  const step = PIXEL_STEPS[stepIdx];

  const stepDuration = {
    appear:      1700,
    shrink:      1450,
    paintRed:    1400,
    clearRed:    1250,
    paintGreen:  1250,
    paintNewRed: 1150,
    done:        0,
  };

  const COLS = 12, ROWS = 14;
  const TOTAL = COLS * ROWS;
  const survivorCount = totals.freeHours;
  // Slot count must match PixelGrid.slotsFor — fractions in (0,.8) bump up.
  const slotsFor = (h) => {
    const frac = h - Math.floor(h);
    return frac < 0.05 ? Math.floor(h) : Math.floor(h) + 1;
  };
  const stepCounts = {
    appear:      TOTAL,
    shrink:      TOTAL - survivorCount,
    paintRed:    slotsFor(totals.pastScrollHours),
    clearRed:    slotsFor(totals.pastScrollHours),
    paintGreen:  slotsFor(totals.productiveHours),
    paintNewRed: slotsFor(totals.thisWeekScrollHours),
    done:        0,
  };

  // Drive frame forward; stop at total. Do NOT auto-advance step.
  // For paint/clear steps the frame is fractional so the per-cell
  // wave feels continuous; for appear/shrink it stays integer-ish.
  React.useEffect(() => {
    if (step === 'done') return;
    const total = stepCounts[step] || 0;
    if (total === 0) return;
    const dur = stepDuration[step];
    const FEATHER = 2.6; // must match PixelGrid.FEATHER
    const isPaint = step === 'paintRed' || step === 'clearRed'
                 || step === 'paintGreen' || step === 'paintNewRed';
    // Paint steps extend past `total` by FEATHER so the trailing edge of
    // the wave still finishes filling/draining by the time we hit 1.
    const maxFrame = isPaint ? total + FEATHER : total;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur);
      setFrame(isPaint ? t * maxFrame : Math.round(t * maxFrame));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [step]);

  // Stable refs for the advance handler so it sees latest state.
  const stepIdxRef = React.useRef(stepIdx);
  const frameRef = React.useRef(frame);
  stepIdxRef.current = stepIdx;
  frameRef.current = frame;

  React.useEffect(() => {
    if (!onAdvance) return;
    onAdvance.current = () => {
      const sIdx = stepIdxRef.current;
      const s = PIXEL_STEPS[sIdx];
      const total = stepCounts[s] || 0;
      if (s === 'done') return false; // bubble up — parent advances screen
      if (frameRef.current < total) {
        // Mid-animation: snap to end of this step (paint steps need the
        // FEATHER overshoot so the trailing wave fully resolves).
        const isPaint = s === 'paintRed' || s === 'clearRed'
                     || s === 'paintGreen' || s === 'paintNewRed';
        setFrame(isPaint ? total + 2.6 : total);
        return true;
      }
      // Animation finished: move to next step.
      setFrame(0);
      setStepIdx((i) => Math.min(i + 1, PIXEL_STEPS.length - 1));
      return true;
    };
  }, []);

  const cap = PIXEL_CAPTIONS[step];

  // Stat line under each caption. Numbers come straight from `totals` so
  // they track onboarding + app data.
  const totalWeek = 168;
  const past      = totals.pastScrollHours;
  const prod      = totals.productiveHours;
  const thisWk    = totals.thisWeekScrollHours;
  const reduction = past > 0 ? Math.max(0, Math.round((1 - thisWk / past) * 100)) : 0;
  const hoursBack = Math.max(0, +(past - thisWk).toFixed(1));
  const fmtHrs    = (h) => (Math.round(h * 10) / 10).toFixed(h % 1 === 0 ? 0 : 1);

  // ── Step 7 stat — three variants. Default is A. Swap by changing the
  // ── line below.
  // A: "26 hours back this week" — feel-good free-time recovered
  // B: "13 fewer hours scrolling · ~676 hrs/year" — projected annual save
  // C: "Past: 21h · Now: 8h scrolling" — direct before/after compare
  const doneStat = (() => {
    const A = `${fmtHrs(totals.freeHours - thisWk)} hours back this week`;
    const B = `${fmtHrs(hoursBack)} fewer hours scrolling · ~${Math.round(hoursBack * 52)} hrs/year`;
    const C = `Past: ${fmtHrs(past)}h · Now: ${fmtHrs(thisWk)}h scrolling`;
    return A; // ← change to B or C to taste
  })();

  const statByStep = {
    appear:      `${totalWeek} hours`,
    shrink:      `${fmtHrs(totals.freeHours)} hours`,
    paintRed:    `${fmtHrs(past)} hours on scrolling`,
    clearRed:    `${fmtHrs(past)} hours on scrolling`,
    paintGreen:  `${fmtHrs(prod)} hours of productivity`,
    paintNewRed: `${fmtHrs(prod)} hrs productive  ·  ${fmtHrs(thisWk)} hrs scrolling, ${reduction}% less`,
    done:        doneStat,
  };

  // Body parser: turns the caption body into JSX.
  //   • <ratio>…</ratio>  → highlighted brand word
  //   • the word "scroll"  → red on paint-scroll steps
  const renderBody = () => {
    const raw = cap.body;
    // First split on <ratio>…</ratio>.
    const ratioRe = /<ratio>(.*?)<\/ratio>/g;
    const parts = [];
    let last = 0, m;
    while ((m = ratioRe.exec(raw)) !== null) {
      if (m.index > last) parts.push({ t: 'text', v: raw.slice(last, m.index) });
      parts.push({ t: 'ratio', v: m[1] });
      last = m.index + m[0].length;
    }
    if (last < raw.length) parts.push({ t: 'text', v: raw.slice(last) });

    const highlightScroll = step === 'paintRed' || step === 'paintNewRed';
    // Match the FULL word containing "scroll" (scrolling, scrolled, etc.).
    const scrollWordRe = /\b\w*scroll\w*\b/gi;
    const renderText = (txt, key) => {
      if (!highlightScroll) return <React.Fragment key={key}>{txt}</React.Fragment>;
      const chunks = [];
      let cursor = 0, match;
      const re = new RegExp(scrollWordRe.source, scrollWordRe.flags);
      while ((match = re.exec(txt)) !== null) {
        if (match.index > cursor) chunks.push({ t: 'plain', v: txt.slice(cursor, match.index) });
        chunks.push({ t: 'scroll', v: match[0] });
        cursor = match.index + match[0].length;
      }
      if (cursor < txt.length) chunks.push({ t: 'plain', v: txt.slice(cursor) });
      return (
        <React.Fragment key={key}>
          {chunks.map((c, i) =>
            c.t === 'scroll'
              ? <span key={i} style={{ color: red, fontWeight: 600 }}>{c.v}</span>
              : <React.Fragment key={i}>{c.v}</React.Fragment>
          )}
        </React.Fragment>
      );
    };

    return parts.map((p, i) =>
      p.t === 'ratio' ? (
        <span key={i} style={{ color: red, fontWeight: 700 }}>{p.v}</span>
      ) : renderText(p.v, i)
    );
  };

  return (
    <div style={{
      flex: 1,
      display: 'flex', flexDirection: 'column',
      padding: '72px 24px 16px',
    }}>
      {/* Animation keyframes — injected once. */}
      <style>{`
        @keyframes pip-bud {
          0%   { transform: scale(0.5); opacity: 0.4; }
          55%  { transform: scale(1.35); opacity: 1; }
          100% { transform: scale(1);    opacity: 1; }
        }
      `}</style>

      {/* Step pip row — centered, proportional, with a budding pop on the
          active pip when the step changes. */}
      <div style={{
        display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8,
        marginBottom: 14,
      }}>
        {PIXEL_STEPS.map((s, idx) => {
          const active = idx === stepIdx;
          const passed = idx < stepIdx;
          return (
            <div
              key={active ? `a-${stepIdx}` : `i-${idx}`}
              style={{
                width: active ? 8 : 5, height: active ? 8 : 5,
                borderRadius: 999,
                background: active ? ink : (passed ? ink : (isDark ? 'rgba(242,235,217,0.25)' : COLORS.lineDim)),
                opacity: active ? 1 : (passed ? 0.55 : 1),
                transition: 'width 0.25s ease, height 0.25s ease, background 0.25s, opacity 0.25s',
                animation: active ? 'pip-bud 0.5s cubic-bezier(.2,.7,.2,1)' : 'none',
              }}
            />
          );
        })}
      </div>

      <div style={{ textAlign: 'center', minHeight: 110 }}>
        <MetaLabel color={mid}>{cap.eyebrow}</MetaLabel>
        <div style={{
          marginTop: 8,
          fontFamily: TYPE.face, fontSize: TYPE.sub, lineHeight: 1.25,
          letterSpacing: TYPE.trSub, color: ink, fontWeight: 500,
          fontFeatureSettings: TYPE.features,
        }}>
          {renderBody()}
        </div>
        {/* Stat line — sits between caption and grid, mono + tabular nums. */}
        <div style={{
          marginTop: 8,
          fontFamily: TYPE.mono, fontSize: 11, letterSpacing: 1.4,
          textTransform: 'uppercase', color: mid, fontWeight: 500,
          fontFeatureSettings: '"tnum"',
        }}>
          {statByStep[step] || ''}
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <PixelGrid variant={variant} step={step} frame={frame} totals={totals}/>
      </div>

      <div style={{
        display: 'flex', justifyContent: 'center', gap: 18,
        opacity: ['paintGreen','paintNewRed','done'].includes(step) ? 1 : 0,
        transition: 'opacity 0.4s ease',
        height: 18,
      }}>
        <LegendChip color={green} label="productive"/>
        <LegendChip color={red}   label="scrolling"/>
      </div>
    </div>
  );
}

function LegendChip({ color, label }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      fontFamily: TYPE.mono, fontSize: 10, letterSpacing: 1.4,
      textTransform: 'uppercase', color: COLORS.inkMid, fontWeight: 500,
    }}>
      <span style={{ width: 10, height: 10, background: color, borderRadius: 2 }}/>
      {label}
    </span>
  );
}

function ScreenWeekInPixels({ variant, advanceRef }) {
  const isDark = variant === 'candlelight';
  const bg = isDark ? COLORS.night : COLORS.bgCream;
  return (
    <div style={{ flex: 1, background: bg, display: 'flex', flexDirection: 'column' }}>
      <WeekInPixels variant={variant} onAdvance={advanceRef}/>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Screen 03 — Combined: Projection + Standard pricing + Discount offer
//
// Three stacked sections in one scroll:
//   1. Top    — projection ("at this point you'll likely have…")
//   2. Middle — standard paywall (regular pricing tiers, no discount)
//   3. Bottom — discount offer card (Claim 50% OFF → celebrate)
//
// The regular-pricing section is the anchor that makes the discount feel
// real; the Claim button on the discount card is the conversion path.
// ─────────────────────────────────────────────────────────────────────

function ScreenProjection({ variant, pricing, setPricing, claimed, setClaimed, onClaim }) {
  const isDark = variant === 'candlelight';
  const bg = isDark ? COLORS.night : COLORS.bgCream;
  const ink = isDark ? COLORS.cream : COLORS.ink;
  const mid = isDark ? COLORS.creamMid : COLORS.inkMid;
  const line = isDark ? 'rgba(242,235,217,0.16)' : COLORS.lineDim;

  // Regular-pricing tier picker (no discount, no badge). The choice flows
  // through to the bottom "Continue Ratio — $X" CTA via the shared
  // `pricing` state in the parent.
  const RegTier = ({ id, label, mainPrice, perUnit, hint }) => {
    const sel = pricing === id;
    return (
      <button
        onClick={() => setPricing(id)}
        style={{
          appearance: 'none', textAlign: 'left',
          border: `1px solid ${sel ? ink : line}`,
          background: sel ? (isDark ? 'rgba(242,235,217,0.04)' : COLORS.bgCard) : 'transparent',
          borderRadius: 12, padding: '12px 14px', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 12, transition: 'all 0.15s',
        }}
      >
        <Tick selected={sel} variant={variant}/>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontFamily: TYPE.mono, fontSize: 10, letterSpacing: 1.4,
            textTransform: 'uppercase', color: mid, fontWeight: 500,
          }}>{label}</div>
          <div style={{
            marginTop: 4,
            fontFamily: TYPE.face, fontSize: TYPE.sub, lineHeight: 1.05,
            color: ink, fontWeight: 600, letterSpacing: TYPE.trSub,
            fontFeatureSettings: TYPE.features,
          }}>
            {mainPrice}
            <span style={{
              fontFamily: TYPE.face, fontSize: TYPE.body, color: mid,
              fontWeight: 500, marginLeft: 4, letterSpacing: TYPE.trBody,
            }}>{perUnit}</span>
          </div>
          {hint && (
            <div style={{
              marginTop: 2,
              fontFamily: TYPE.face, fontSize: TYPE.body - 2, color: mid,
              letterSpacing: TYPE.trBody, fontWeight: 400,
            }}>{hint}</div>
          )}
        </div>
      </button>
    );
  };

  return (
    <div style={{ flex: 1, background: bg, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{
        flex: 1, overflowY: 'auto',
        padding: '88px 28px 24px',
        display: 'flex', flexDirection: 'column', gap: 30,
        WebkitOverflowScrolling: 'touch',
      }}>
        {/* 1 — Projection */}
        <div>
          <MetaLabel color={mid}>3 WEEKS FROM NOW</MetaLabel>
          <div style={{
            marginTop: 12,
            fontFamily: TYPE.face, fontSize: TYPE.heading, lineHeight: 1.05,
            letterSpacing: TYPE.trHeading, color: ink, fontWeight: 600,
            fontFeatureSettings: TYPE.features,
          }}>
            At this point,<br/>you'll likely have…
          </div>
        </div>

        <ProjectionInfographic variant={variant}/>

        {/* 2 — Standard paywall */}
        <div>
          <MetaLabel color={mid}>KEEP YOUR RATIO</MetaLabel>
          <div style={{
            marginTop: 10,
            fontFamily: TYPE.face, fontSize: TYPE.sub, lineHeight: 1.15,
            letterSpacing: TYPE.trSub, color: ink, fontWeight: 600,
            fontFeatureSettings: TYPE.features,
          }}>
            Standard pricing.
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <RegTier
            id="annual"
            label="ANNUAL"
            mainPrice={PRICING.annualRegular}
            perUnit="/yr"
            hint={`${PRICING.annualRegularMo}/mo · billed annually`}
          />
          <RegTier
            id="monthly"
            label="MONTHLY"
            mainPrice={PRICING.monthly}
            perUnit="/mo"
            hint="cancel anytime"
          />
        </div>

        {/* 3 — Discount offer */}
        <OfferCard
          claimed={claimed} setClaimed={setClaimed}
          pricing={pricing} setPricing={setPricing}
          variant={variant}
          onClaim={onClaim}
        />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// (Old Screen 04 — Hard paywall — has been merged into ScreenProjection.)
// ─────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────
// Screen 04 — Celebrate / "you locked it in" (reached after Claim)
// Congratulatory candle-relit moment, "all that's left is to purchase."
// Annual is pre-selected and visually weighted; monthly stays available.
// ─────────────────────────────────────────────────────────────────────

function ScreenCelebrate({ variant, pricing, setPricing }) {
  const isDark = variant === 'candlelight';
  const bg = isDark ? COLORS.night : COLORS.bgCream;
  const ink = isDark ? COLORS.cream : COLORS.ink;
  const mid = isDark ? COLORS.creamMid : COLORS.inkMid;
  const line = isDark ? 'rgba(242,235,217,0.18)' : COLORS.lineDim;
  const accent = isDark ? COLORS.amber : COLORS.accentRed;
  const cream = isDark ? COLORS.night : COLORS.bgCream;

  // Candle fades up and gets a glow — a clear "lit" beat.
  const [lit, setLit] = React.useState(false);
  React.useEffect(() => {
    const t = setTimeout(() => setLit(true), 180);
    return () => clearTimeout(t);
  }, []);

  const Tier = ({ id, label, mainPrice, perUnit, hint, big, badge }) => {
    const sel = pricing === id;
    return (
      <button
        onClick={() => setPricing(id)}
        style={{
          appearance: 'none', textAlign: 'left',
          border: `1.5px solid ${sel ? accent : line}`,
          background: sel
            ? (isDark ? 'rgba(243,156,28,0.08)' : 'rgba(192,75,42,0.05)')
            : 'transparent',
          borderRadius: 14, padding: '14px 16px', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 14, transition: 'all 0.15s',
          position: 'relative',
        }}
      >
        <Tick selected={sel} variant={variant}/>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{
              fontFamily: TYPE.mono, fontSize: 10, letterSpacing: 1.4,
              textTransform: 'uppercase', color: sel ? accent : mid, fontWeight: 500,
            }}>{label}</span>
            {badge && (
              <span style={{
                fontFamily: TYPE.mono, fontSize: 8, letterSpacing: 1.4,
                textTransform: 'uppercase', padding: '2px 7px', borderRadius: 999,
                background: accent, color: cream, fontWeight: 600,
              }}>{badge}</span>
            )}
          </div>
          <div style={{
            marginTop: 6,
            fontFamily: TYPE.face,
            fontSize: big ? TYPE.stat : TYPE.sub, lineHeight: 1.05,
            color: ink, fontWeight: 600,
            letterSpacing: big ? TYPE.trStat : TYPE.trSub,
            fontFeatureSettings: TYPE.features,
          }}>
            {mainPrice}
            <span style={{
              fontFamily: TYPE.face, fontSize: TYPE.body, color: mid,
              fontWeight: 500, marginLeft: 4, letterSpacing: TYPE.trBody,
            }}>{perUnit}</span>
          </div>
          {hint && (
            <div style={{
              marginTop: 4, fontFamily: TYPE.face, fontSize: TYPE.body - 2,
              color: mid, letterSpacing: TYPE.trBody, fontWeight: 400, lineHeight: 1.4,
            }}>{hint}</div>
          )}
        </div>
      </button>
    );
  };

  return (
    <div style={{ flex: 1, background: bg, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{
        flex: 1, overflowY: 'auto',
        padding: '72px 28px 20px',
        display: 'flex', flexDirection: 'column', gap: 24,
        WebkitOverflowScrolling: 'touch',
      }}>
        <div style={{ textAlign: 'center' }}>
          <MetaLabel color={accent}>DISCOUNT LOCKED IN · {PRICING.discount}</MetaLabel>
          <div style={{
            marginTop: 14,
            fontFamily: TYPE.face, fontSize: TYPE.heading, lineHeight: 1.0,
            letterSpacing: TYPE.trHeading, color: ink, fontWeight: 600,
            fontFeatureSettings: TYPE.features,
          }}>
            Your candle's lit.
          </div>
        </div>

        <div style={{
          position: 'relative', height: 240,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {/* glow halo */}
          <div style={{
            position: 'absolute', inset: 0,
            background: `radial-gradient(circle at 50% 45%, ${accent}33 0, transparent 55%)`,
            opacity: lit ? 1 : 0,
            transition: 'opacity 1.2s ease',
            pointerEvents: 'none',
          }}/>
          <div style={{
            opacity: lit ? 1 : 0,
            transform: lit ? 'scale(1)' : 'scale(0.94)',
            transition: 'opacity 1.0s ease, transform 1.0s ease',
          }}>
            <Candle size={320} lit={lit} glow={lit} sway={lit}/>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Tier
            id="annual"
            label="ANNUAL · BEST VALUE"
            mainPrice={PRICING.annualOffer}
            perUnit="/yr"
            hint={
              <>
                was{' '}
                <span style={{ textDecoration: 'line-through', textDecorationColor: mid }}>
                  {PRICING.annualRegular}/yr
                </span>{' '}
                · just <span style={{ color: accent, fontWeight: 600 }}>{PRICING.annualOfferMo}/mo</span> billed annually
              </>
            }
            badge={PRICING.discount}
            big
          />
          <Tier
            id="monthly"
            label="MONTHLY"
            mainPrice={PRICING.monthly}
            perUnit="/mo"
            hint="cancel anytime"
          />
        </div>

        {/* What you get · trimmed to the 4 strongest bullets */}
        <div style={{
          paddingTop: 18,
          borderTop: `1px solid ${line}`,
          display: 'flex', flexDirection: 'column', gap: 14,
        }}>
          <MetaLabel color={accent}>BY {MOCK.projection.date.toUpperCase()}</MetaLabel>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              '1 book finished',
              '600 Spanish words',
              '21 hrs/week reclaimed',
              `${MOCK.projection.streak}-day streak`,
            ].map((label, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'baseline', gap: 12,
                fontFamily: TYPE.face, fontSize: TYPE.body, color: ink,
                letterSpacing: TYPE.trBody, lineHeight: 1.35, fontWeight: 500,
              }}>
                <span style={{
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  width: 20, height: 20, borderRadius: 999,
                  background: accent, color: cream,
                  fontFamily: TYPE.face, fontSize: 13, fontWeight: 700,
                  flexShrink: 0, transform: 'translateY(2px)',
                }}>+</span>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Screen 06 (hidden) — Regression / last-chance
// Reachable directly (initialStep=5), no longer linked from the paywall.
// ─────────────────────────────────────────────────────────────────────

function ScreenRegression({ variant, pricing, setPricing, claimed, setClaimed, onCancel, onClaim }) {
  const isDark = variant === 'candlelight';
  const bg = isDark ? COLORS.night : COLORS.bgCream;
  const ink = isDark ? COLORS.cream : COLORS.ink;
  const mid = isDark ? COLORS.creamMid : COLORS.inkMid;

  return (
    <div style={{ flex: 1, background: bg, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{
        flex: 1, overflowY: 'auto',
        padding: '88px 24px 16px',
        display: 'flex', flexDirection: 'column', gap: 20,
        WebkitOverflowScrolling: 'touch',
      }}>
        <div>
          <MetaLabel color={mid}>IF YOU GO BACK</MetaLabel>
          <div style={{
            marginTop: 10,
            fontFamily: TYPE.face, fontSize: TYPE.heading, lineHeight: 1.05,
            letterSpacing: TYPE.trHeading, color: ink, fontWeight: 600,
            fontFeatureSettings: TYPE.features,
          }}>
            This is the future.
          </div>
        </div>

        <RegressionInfographic variant={variant}/>

        <OfferCard
          claimed={claimed} setClaimed={setClaimed}
          pricing={pricing} setPricing={setPricing}
          variant={variant}
          lastChance
          onClaim={onClaim}
        />

        <div style={{ textAlign: 'center', marginTop: 4 }}>
          <button
            onClick={onCancel}
            style={{
              appearance: 'none', border: 'none', background: 'transparent',
              fontFamily: TYPE.mono, fontSize: 10, letterSpacing: 1.6,
              textTransform: 'uppercase', color: mid,
              cursor: 'pointer', padding: 4, fontWeight: 500,
            }}
          >
            Cancel anyway
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Top-level — 5 screens (4 visible + 1 hidden regression)
// ─────────────────────────────────────────────────────────────────────

function WeekRecapPaywall({ variant = 'editorial', initialStep = 0 }) {
  const VISIBLE = 4;
  const [step, setStep] = React.useState(() => Math.min(Math.max(0, initialStep), 4));
  const [pricing, setPricing] = React.useState('annual');
  const [claimed, setClaimed] = React.useState(false);

  const ctaPrice = (() => {
    if (pricing === 'monthly') return `${PRICING.monthly}/mo`;
    // Celebrate (step 3) reflects the locked-in offer price; everywhere
    // else, follow the `claimed` state.
    const useOffer = step === 3 || claimed;
    return useOffer ? `${PRICING.annualOffer}/yr` : `${PRICING.annualRegular}/yr`;
  })();

  const advanceRef = React.useRef(null);

  // Step 1 (pixel screen) — Continue either advances the inner mini-step or
  // bubbles up to navigate to the next screen once WeekInPixels signals done.
  const step1Handler = () => {
    if (!advanceRef.current) { setStep(2); return; }
    const advanced = advanceRef.current();
    if (advanced === false) setStep(2);
  };

  // Claim path: lock in the offer, navigate to the celebration screen.
  const claim = () => { setClaimed(true); setStep(3); };

  const stepConfig = [
    // 0 — Intro
    { primary: 'Begin',                          onPrimary: () => setStep(1) },
    // 1 — Week in pixels
    { primary: 'Continue',                       onPrimary: step1Handler },
    // 2 — Combined: projection + standard pricing + discount offer
    { primary: `Continue Ratio — ${ctaPrice}`,   onPrimary: () => {/* purchase at regular */}, onBack: () => setStep(1) },
    // 3 — Celebration (no price on the button — discount is implicit)
    { primary: 'Continue',                        onPrimary: () => {/* billing — design no-op */}, onBack: () => setStep(2) },
    // 4 — Hidden regression (no longer linked from elsewhere)
    { primary: `Continue Ratio — ${ctaPrice}`,   onPrimary: () => {/* billing */}, onBack: () => setStep(2) },
  ];

  const cur = stepConfig[step];
  const isDark = variant === 'candlelight';
  const bg = isDark ? COLORS.night : COLORS.bgCream;

  const renderedPrimary = cur.primary;
  const renderedOnPrimary = cur.onPrimary;

  return (
    <div style={{
      width: '100%', height: '100%',
      display: 'flex', flexDirection: 'column',
      background: bg,
      position: 'relative',
      fontFamily: TYPE.face,
      fontFeatureSettings: TYPE.features,
    }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        {step === 0 && <ScreenIntro variant={variant}/>}
        {step === 1 && <ScreenWeekInPixels variant={variant} advanceRef={advanceRef}/>}
        {step === 2 && (
          <ScreenProjection
            variant={variant}
            pricing={pricing} setPricing={setPricing}
            claimed={claimed} setClaimed={setClaimed}
            onClaim={claim}
          />
        )}
        {step === 3 && (
          <ScreenCelebrate
            variant={variant}
            pricing={pricing} setPricing={setPricing}
          />
        )}
        {step === 4 && (
          <ScreenRegression
            variant={variant}
            pricing={pricing} setPricing={setPricing}
            claimed={claimed} setClaimed={setClaimed}
            onCancel={() => { /* design dead-end */ }}
            onClaim={claim}
          />
        )}
      </div>

      {cur && (
        <BottomBar
          step={step} total={VISIBLE}
          primary={renderedPrimary}
          onPrimary={renderedOnPrimary}
          onBack={cur.onBack || null}
          disabled={false}
          variant={variant}
          style="pill"
          hideProgress
        />
      )}
    </div>
  );
}

Object.assign(window, { WeekRecapPaywall });
