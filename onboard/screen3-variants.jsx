// screen3-variants.jsx
// 14 experimental variants of Screen 03 (Future Assumption / Optimistic Projection).
// Each variant is a full-screen replacement for ScreenProjection from paywall-flow.jsx.
// They share the same outer shell (88px top padding, scrollable column) and reuse
// COLORS / TYPE / MetaLabel / MOCK.projection from the canonical flow.
//
// Each variant leans on a different psychological lever:
//   01 Passport             — Identity
//   02 Two Selves           — Identity / Tension
//   03 Letter Future You    — Identity / Narrative
//   04 Trophy Case          — Tangibility
//   05 Receipt              — Tangibility
//   06 Library Shelf        — Tangibility
//   07 The Fork             — Tension
//   08 Then / Now / Soon    — Tension
//   09 Clock Faces          — Tension
//   10 Countdown            — Urgency
//   11 21-Day Calendar      — Urgency
//   12 Portfolio (ROI)      — Investment
//   13 Compound Curve       — Investment
//   14 Diary · June 1       — Narrative

// ─────────────────────────────────────────────────────────────────────
// Extra mock data the variants reach for (additive — does not mutate MOCK)
// ─────────────────────────────────────────────────────────────────────

const MOCK_V = {
  identityTags: ['READER', 'LEARNER', 'DISCIPLINED'],
  pastIdentityTags: ['SCROLLER', 'DISTRACTED', 'TIRED'],
  milestoneDays: [
    { day: 14, label: 'book finished' },
    { day: 18, label: '600 spanish words' },
    { day: 21, label: '21-day streak' },
  ],
  compoundPoints: [
    { wk: 0,  hrs: 0,    label: 'Now' },
    { wk: 3,  hrs: 21,   label: 'June 1' },
    { wk: 52, hrs: 1095, label: 'Next May' },
  ],
  currentSelf: { scrollPerDay: '1.2 hrs', productivePerDay: '27 min' },
  daysToProjection: 19,
  habitDays: 21,
  serialNumber: 'RTO-2026-0413',
  hrsReclaimedWk: 21,
};

// ─────────────────────────────────────────────────────────────────────
// Shared atoms
// ─────────────────────────────────────────────────────────────────────

function vTheme(variant) {
  const isDark = variant === 'candlelight';
  return {
    isDark,
    bg:       isDark ? COLORS.night         : COLORS.bgCream,
    ink:      isDark ? COLORS.cream         : COLORS.ink,
    mid:      isDark ? COLORS.creamMid      : COLORS.inkMid,
    soft:     isDark ? 'rgba(242,235,217,0.55)' : COLORS.inkSoft,
    line:     isDark ? 'rgba(242,235,217,0.16)' : COLORS.lineDim,
    lineSoft: isDark ? 'rgba(242,235,217,0.08)' : COLORS.lineSoft,
    card:     isDark ? 'rgba(242,235,217,0.04)' : COLORS.bgCard,
    accent:   isDark ? COLORS.amber         : COLORS.accentRed,
    green:    COLORS.accentGreen,
  };
}

function VShell({ variant, children, pad = '88px 24px 24px', gap = 20 }) {
  const t = vTheme(variant);
  return (
    <div style={{ flex: 1, background: t.bg, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{
        flex: 1, overflowY: 'auto',
        padding: pad,
        display: 'flex', flexDirection: 'column', gap,
        WebkitOverflowScrolling: 'touch',
      }}>
        {children}
      </div>
    </div>
  );
}

// Big page heading reused by most variants.
function VHeading({ variant, kicker, title, sub, color }) {
  const t = vTheme(variant);
  return (
    <div>
      {kicker && <MetaLabel color={color || t.mid}>{kicker}</MetaLabel>}
      {title && (
        <div style={{
          marginTop: 10,
          fontFamily: TYPE.face, fontSize: TYPE.heading, lineHeight: 1.05,
          letterSpacing: TYPE.trHeading, color: t.ink, fontWeight: 600,
          fontFeatureSettings: TYPE.features,
        }}>
          {title}
        </div>
      )}
      {sub && (
        <div style={{
          marginTop: 8,
          fontFamily: TYPE.face, fontSize: TYPE.body, color: t.mid,
          letterSpacing: TYPE.trBody, lineHeight: 1.4, fontWeight: 400,
        }}>
          {sub}
        </div>
      )}
    </div>
  );
}

// Pill / chip used by identity variants.
function VChip({ children, accent, variant, filled }) {
  const t = vTheme(variant);
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '6px 10px',
      borderRadius: 999,
      border: `1px solid ${accent || t.accent}`,
      background: filled ? (accent || t.accent) : 'transparent',
      color: filled ? (t.isDark ? COLORS.night : '#FFF') : (accent || t.accent),
      fontFamily: TYPE.mono, fontSize: 10, letterSpacing: 1.6,
      textTransform: 'uppercase', fontWeight: 500,
    }}>{children}</span>
  );
}

// ─────────────────────────────────────────────────────────────────────
// 01 — Passport (Identity)
// ─────────────────────────────────────────────────────────────────────

function Variant01Passport({ variant }) {
  const t = vTheme(variant);
  return (
    <VShell variant={variant}>
      <VHeading variant={variant} kicker="ISSUED · JUNE 1, 2026" title={<>Your new<br/>ratio identity.</>} />

      <div style={{
        position: 'relative',
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 20,
        background: t.card,
        overflow: 'hidden',
      }}>
        {/* watermark crest */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.06,
          backgroundImage: `radial-gradient(circle at 80% 20%, ${t.accent} 0, transparent 38%)`,
        }}/>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <MetaLabel color={t.mid}>RATIO IDENTITY</MetaLabel>
          <MetaLabel color={t.mid}>NO. {MOCK_V.serialNumber}</MetaLabel>
        </div>
        <div style={{ marginTop: 16, display: 'flex', gap: 16, alignItems: 'center' }}>
          {/* portrait silhouette */}
          <svg width="72" height="86" viewBox="0 0 72 86" style={{ flexShrink: 0 }}>
            <rect x="0.5" y="0.5" width="71" height="85" rx="4" fill="none" stroke={t.line}/>
            <circle cx="36" cy="34" r="14" fill={t.accent} opacity="0.85"/>
            <path d="M12 78 C 12 60, 60 60, 60 78 L 60 84 L 12 84 Z" fill={t.accent} opacity="0.85"/>
          </svg>
          <div style={{ flex: 1 }}>
            <div style={{
              fontFamily: TYPE.face, fontSize: 22, fontWeight: 600,
              letterSpacing: -0.3, color: t.ink, lineHeight: 1.1,
            }}>
              You · June 1
            </div>
            <div style={{
              marginTop: 4,
              fontFamily: TYPE.mono, fontSize: 10, letterSpacing: 1.6,
              textTransform: 'uppercase', color: t.mid,
            }}>
              valid while the candle burns
            </div>
          </div>
        </div>

        <div style={{ marginTop: 18, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {MOCK_V.identityTags.map((tag) => (
            <VChip key={tag} variant={variant}>{tag}</VChip>
          ))}
        </div>

        <div style={{ marginTop: 18, paddingTop: 14, borderTop: `1px solid ${t.line}` }}>
          <MetaLabel color={t.mid}>ENDORSEMENTS</MetaLabel>
          <div style={{ marginTop: 8, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {MOCK.projection.bullets.map((b, i) => (
              <div key={i} style={{
                fontFamily: TYPE.face, fontSize: 13, fontWeight: 500, color: t.ink,
                lineHeight: 1.3, display: 'flex', gap: 6, alignItems: 'baseline',
              }}>
                <span style={{ color: t.accent, fontFamily: TYPE.mono, fontSize: 11 }}>✓</span>{b}
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginTop: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <div style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: 26, fontStyle: 'italic', color: t.ink, lineHeight: 1,
            }}>
              {MOCK.projection.date}
            </div>
            <MetaLabel color={t.mid} style={{ marginTop: 2 }}>SIGNATURE · FUTURE YOU</MetaLabel>
          </div>
          <div style={{
            border: `1.5px solid ${t.accent}`, color: t.accent,
            fontFamily: TYPE.mono, fontSize: 9, letterSpacing: 2,
            padding: '4px 8px', transform: 'rotate(-6deg)',
            textTransform: 'uppercase',
          }}>
            valid
          </div>
        </div>
      </div>
    </VShell>
  );
}

// ─────────────────────────────────────────────────────────────────────
// 02 — Two Selves (Identity / Tension)
// ─────────────────────────────────────────────────────────────────────

function Variant02TwoSelves({ variant }) {
  const t = vTheme(variant);
  const Col = ({ title, sub, tags, big, bigLabel, dimmed }) => (
    <div style={{
      flex: 1,
      border: `1px solid ${t.line}`,
      borderRadius: 14,
      padding: 14,
      background: dimmed ? 'transparent' : t.card,
      opacity: dimmed ? 0.7 : 1,
      display: 'flex', flexDirection: 'column', gap: 12,
    }}>
      <MetaLabel color={dimmed ? t.soft : t.accent}>{title}</MetaLabel>
      <div style={{
        fontFamily: TYPE.face, fontSize: 20, fontWeight: 600, lineHeight: 1.1,
        letterSpacing: -0.3, color: dimmed ? t.mid : t.ink,
      }}>{sub}</div>
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        {tags.map((tag) => (
          <span key={tag} style={{
            fontFamily: TYPE.mono, fontSize: 9, letterSpacing: 1.4,
            textTransform: 'uppercase',
            padding: '4px 7px', borderRadius: 4,
            border: `1px solid ${dimmed ? t.line : t.accent}`,
            color: dimmed ? t.mid : t.accent,
          }}>{tag}</span>
        ))}
      </div>
      <div style={{ marginTop: 'auto' }}>
        <div style={{
          fontFamily: TYPE.face, fontSize: 26, fontWeight: 600,
          letterSpacing: -0.4, color: dimmed ? t.mid : t.ink,
          fontFeatureSettings: TYPE.features,
        }}>{big}</div>
        <div style={{
          marginTop: 2,
          fontFamily: TYPE.face, fontSize: 12, color: t.mid,
          letterSpacing: TYPE.trBody, lineHeight: 1.3,
        }}>{bigLabel}</div>
      </div>
    </div>
  );

  return (
    <VShell variant={variant}>
      <VHeading variant={variant} kicker="SAME PERSON · 19 DAYS APART"
        title={<>Pick the one<br/>you'd rather be.</>} />

      <div style={{ display: 'flex', gap: 10, minHeight: 280 }}>
        <Col
          dimmed
          title="TODAY"
          sub="The one who scrolls."
          tags={MOCK_V.pastIdentityTags}
          big={MOCK_V.currentSelf.productivePerDay}
          bigLabel="productive / day"
        />
        <Col
          title="JUNE 1"
          sub="The one who shipped."
          tags={MOCK_V.identityTags}
          big={MOCK.projection.productivePerDay}
          bigLabel={`${MOCK.projection.productiveMultiplier} the pace`}
        />
      </div>

      <div style={{
        textAlign: 'center',
        fontFamily: TYPE.face, fontSize: TYPE.body, fontWeight: 500,
        color: t.ink, letterSpacing: TYPE.trBody, lineHeight: 1.4,
      }}>
        It's the <span style={{ color: t.accent }}>same 24 hours.</span>
        <br/>
        <span style={{ color: t.mid }}>
          The only thing that changes is what the candle's lit for.
        </span>
      </div>
    </VShell>
  );
}

// ─────────────────────────────────────────────────────────────────────
// 03 — Letter From Future You (Identity / Narrative)
// ─────────────────────────────────────────────────────────────────────

function Variant03LetterFutureYou({ variant }) {
  const t = vTheme(variant);
  return (
    <VShell variant={variant}>
      <VHeading variant={variant} kicker="POSTMARKED JUNE 1, 2026" title={<>A letter from<br/>future you.</>} />

      <div style={{
        position: 'relative',
        border: `1px solid ${t.line}`,
        borderRadius: 12,
        padding: '22px 22px 26px',
        background: t.isDark ? 'rgba(242,235,217,0.03)' : '#FBF8F0',
        fontFamily: TYPE.mono,
        fontSize: 13,
        lineHeight: 1.65,
        letterSpacing: 0.1,
        color: t.ink,
      }}>
        {/* ruled paper hint */}
        <div style={{
          position: 'absolute', inset: '22px 22px 26px',
          backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent 20px, ${t.lineSoft} 20px, ${t.lineSoft} 21px)`,
          pointerEvents: 'none', opacity: 0.5,
        }}/>

        <div style={{ position: 'relative' }}>
          <div>Dear past me,</div>
          <div style={{ marginTop: 14 }}>
            I finished the book today. The one you kept opening
            and closing on the train. <span style={{ color: t.accent }}>1 book</span>.
            Doesn't sound like much. It felt like everything.
          </div>
          <div style={{ marginTop: 14 }}>
            Spanish is at <span style={{ color: t.accent }}>600 words</span> —
            enough to read a menu and not lie about it. The streak
            hit <span style={{ color: t.accent }}>21 days</span>.
            I forgot what the feed even looks like.
          </div>
          <div style={{ marginTop: 14 }}>
            The hard part wasn't the time.<br/>
            The hard part was choosing to be me.
          </div>
          <div style={{ marginTop: 18 }}>— You, on {MOCK.projection.date}</div>
        </div>
      </div>
    </VShell>
  );
}

// ─────────────────────────────────────────────────────────────────────
// 04 — Trophy Case (Tangibility)
// A scrollable case packed with concrete, varied trophies. Each row is one
// "moment of the new you." Icons are SVG primitives; the tiles are 40%
// larger than v1 and the case has an internal scroll so 12 trophies fit
// without changing the outer shell.
// ─────────────────────────────────────────────────────────────────────

function TrophyIcon({ kind, t }) {
  const dark = t.isDark;
  const onAccent = dark ? COLORS.night : '#FFFFFF';
  const paper = dark ? 'rgba(242,235,217,0.04)' : '#FFFFFF';

  switch (kind) {
    case 'book': return (
      <svg width="78" height="100" viewBox="0 0 78 100">
        <rect x="6" y="6" width="66" height="90" rx="3" fill={t.accent} opacity="0.95"/>
        <rect x="6" y="6" width="66" height="90" rx="3" fill="none" stroke={t.ink} opacity="0.18"/>
        <line x1="14" y1="22" x2="64" y2="22" stroke={onAccent} opacity="0.65" strokeWidth="1.2"/>
        <line x1="14" y1="78" x2="64" y2="78" stroke={onAccent} opacity="0.65" strokeWidth="1.2"/>
        <text x="39" y="56" fill={onAccent} fontSize="7" fontFamily={TYPE.mono} textAnchor="middle" letterSpacing="2">RATIO</text>
      </svg>
    );
    case 'cards': return (
      <svg width="108" height="86" viewBox="0 0 108 86">
        <rect x="14" y="30" width="76" height="48" rx="4" fill={paper} stroke={t.line}/>
        <rect x="20" y="20" width="76" height="48" rx="4" fill={paper} stroke={t.line}/>
        <rect x="26" y="10" width="76" height="48" rx="4" fill={paper} stroke={t.accent}/>
        <text x="64" y="40" fill={t.ink} fontSize="15" fontFamily={TYPE.face} fontWeight="600" textAnchor="middle">hola</text>
      </svg>
    );
    case 'journal': return (
      <svg width="108" height="86" viewBox="0 0 108 86">
        <rect x="16" y="10" width="60" height="68" rx="2" fill={paper} stroke={t.line}/>
        <line x1="24" y1="22" x2="68" y2="22" stroke={t.mid} strokeWidth="1" opacity="0.55"/>
        <line x1="24" y1="32" x2="68" y2="32" stroke={t.mid} strokeWidth="1" opacity="0.55"/>
        <line x1="24" y1="42" x2="68" y2="42" stroke={t.mid} strokeWidth="1" opacity="0.55"/>
        <line x1="24" y1="52" x2="60" y2="52" stroke={t.mid} strokeWidth="1" opacity="0.55"/>
        <line x1="24" y1="62" x2="68" y2="62" stroke={t.mid} strokeWidth="1" opacity="0.55"/>
        <rect x="80" y="6" width="6" height="56" rx="2.5" fill={t.accent} transform="rotate(22 83 34)"/>
      </svg>
    );
    case 'candle': return (
      <svg width="60" height="108" viewBox="0 0 60 108">
        <ellipse cx="30" cy="22" rx="10" ry="15" fill={t.accent}/>
        <ellipse cx="30" cy="28" rx="5.5" ry="9" fill={dark ? COLORS.cream : '#FFF6E0'}/>
        <rect x="20" y="44" width="20" height="56" rx="2" fill={dark ? COLORS.cream : '#F2E6CC'} opacity="0.88"/>
        <line x1="30" y1="40" x2="30" y2="48" stroke={t.ink} strokeWidth="0.9"/>
        <ellipse cx="30" cy="44" rx="10" ry="2" fill={t.ink} opacity="0.15"/>
      </svg>
    );
    case 'cap': return (
      // graduation mortarboard
      <svg width="108" height="86" viewBox="0 0 108 86">
        <path d="M54 14 L10 36 L54 58 L98 36 Z" fill={t.accent}/>
        <path d="M54 58 L22 46 L22 62 Q54 78 86 62 L86 46 Z" fill={t.ink} opacity="0.86"/>
        <line x1="98" y1="36" x2="98" y2="64" stroke={t.accent} strokeWidth="2.5"/>
        <circle cx="98" cy="68" r="4" fill={t.accent}/>
        <circle cx="54" cy="36" r="3" fill={onAccent}/>
      </svg>
    );
    case 'phoneoff': return (
      // phone in airplane mode / sleeping
      <svg width="68" height="108" viewBox="0 0 68 108">
        <rect x="6" y="6" width="56" height="96" rx="8" fill="none" stroke={t.ink} strokeWidth="2"/>
        <line x1="22" y1="14" x2="46" y2="14" stroke={t.mid} strokeWidth="1.5" strokeLinecap="round"/>
        {/* moon symbol on screen */}
        <path d="M44 50 C 28 50, 22 70, 38 80 C 50 84, 60 78, 58 68 C 46 72, 38 60, 44 50 Z"
          fill={t.accent}/>
        <circle cx="22" cy="48" r="1.5" fill={t.accent} opacity="0.7"/>
        <circle cx="50" cy="38" r="1.2" fill={t.accent} opacity="0.7"/>
      </svg>
    );
    case 'pulse': return (
      // heart with ECG line — recovery
      <svg width="108" height="92" viewBox="0 0 108 92">
        <path d="M54 78 C 14 56, 4 30, 24 16 C 36 8, 48 18, 54 30 C 60 18, 72 8, 84 16 C 104 30, 94 56, 54 78 Z"
          fill={t.accent} opacity="0.95"/>
        <path d="M8 46 L 26 46 L 34 28 L 44 60 L 54 38 L 62 50 L 100 50"
          fill="none" stroke={onAccent} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    );
    case 'dumbbell': return (
      <svg width="120" height="68" viewBox="0 0 120 68">
        <rect x="28" y="29" width="64" height="10" rx="2" fill={t.ink}/>
        <rect x="12" y="18" width="14" height="32" rx="2" fill={t.accent}/>
        <rect x="94" y="18" width="14" height="32" rx="2" fill={t.accent}/>
        <rect x="4" y="24" width="6" height="20" rx="1" fill={t.ink}/>
        <rect x="110" y="24" width="6" height="20" rx="1" fill={t.ink}/>
      </svg>
    );
    case 'lotus': return (
      // simple meditation figure
      <svg width="108" height="100" viewBox="0 0 108 100">
        <circle cx="54" cy="26" r="11" fill={t.accent}/>
        <path d="M54 38 Q 26 52, 22 80 Q 22 90, 34 90 L 74 90 Q 86 90, 86 80 Q 82 52, 54 38 Z"
          fill={t.accent} opacity="0.92"/>
        {/* lotus petals at base */}
        <path d="M22 88 Q 14 92, 18 96 Q 26 94, 28 90 Z" fill={t.accent} opacity="0.6"/>
        <path d="M86 88 Q 94 92, 90 96 Q 82 94, 80 90 Z" fill={t.accent} opacity="0.6"/>
        <path d="M40 90 Q 54 96, 68 90" fill="none" stroke={t.ink} strokeWidth="2" opacity="0.4"/>
      </svg>
    );
    case 'moon': return (
      // crescent moon w/ stars — early nights
      <svg width="108" height="96" viewBox="0 0 108 96">
        <path d="M74 14 C 38 14, 26 50, 60 72 C 84 82, 100 72, 96 56 C 70 68, 54 44, 74 14 Z"
          fill={t.accent}/>
        <circle cx="22" cy="30" r="2" fill={t.accent}/>
        <circle cx="34" cy="18" r="1.4" fill={t.accent} opacity="0.8"/>
        <circle cx="14" cy="58" r="1.4" fill={t.accent} opacity="0.7"/>
        <circle cx="42" cy="76" r="1.8" fill={t.accent} opacity="0.6"/>
      </svg>
    );
    case 'rocket': return (
      <svg width="80" height="108" viewBox="0 0 80 108">
        <path d="M40 6 C 22 22, 18 46, 18 70 L 18 82 L 62 82 L 62 70 C 62 46, 58 22, 40 6 Z"
          fill={t.accent}/>
        <circle cx="40" cy="40" r="7" fill={onAccent}/>
        <path d="M18 70 L 6 92 L 22 86 Z" fill={t.ink} opacity="0.7"/>
        <path d="M62 70 L 74 92 L 58 86 Z" fill={t.ink} opacity="0.7"/>
        <path d="M30 82 L 40 104 L 50 82 Z" fill={t.accent} opacity="0.7"/>
        <path d="M34 90 L 40 106 L 46 90 Z" fill={t.green || t.accent}/>
      </svg>
    );
    case 'phone-heart': return (
      <svg width="68" height="108" viewBox="0 0 68 108">
        <rect x="6" y="6" width="56" height="96" rx="8" fill="none" stroke={t.ink} strokeWidth="2"/>
        <line x1="22" y1="14" x2="46" y2="14" stroke={t.mid} strokeWidth="1.5" strokeLinecap="round"/>
        <path d="M34 78 C 14 64, 6 50, 18 38 C 26 32, 34 38, 34 48 C 34 38, 42 32, 50 38 C 62 50, 54 64, 34 78 Z"
          fill={t.accent}/>
      </svg>
    );
    case 'sunrise': return (
      <svg width="120" height="76" viewBox="0 0 120 76">
        <path d="M0 60 L 120 60" stroke={t.line} strokeWidth="1"/>
        <path d="M30 60 A 30 30 0 0 1 90 60 Z" fill={t.accent}/>
        {/* rays */}
        {[
          [60, 8, 60, 22],
          [22, 38, 32, 44],
          [98, 38, 88, 44],
          [10, 60, 24, 60],
          [110, 60, 96, 60],
        ].map(([x1,y1,x2,y2], i) => (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={t.accent} strokeWidth="2.5" strokeLinecap="round" opacity="0.65"/>
        ))}
      </svg>
    );
    default: return null;
  }
}

function Variant04TrophyCase({ variant }) {
  const t = vTheme(variant);

  const TROPHIES = [
    { icon: 'book',        count: '1 book',                  label: 'finished'    },
    { icon: 'cards',       count: '600 spanish words',       label: 'learned'     },
    { icon: 'journal',     count: '5,000 journal words',     label: 'written'     },
    { icon: 'candle',      count: '21-day streak',           label: 'kept lit'    },
    { icon: 'cap',         count: 'prepared for finals',     label: 'studied'     },
    { icon: 'phoneoff',    count: '14-day internet detox',   label: 'unplugged'   },
    { icon: 'pulse',       count: 'recovery week',           label: 'healed'      },
    { icon: 'dumbbell',    count: '12 workouts',             label: 'moved'       },
    { icon: 'lotus',       count: '21 meditations',          label: 'stilled'     },
    { icon: 'moon',        count: '18 early nights',         label: 'rested'      },
    { icon: 'rocket',      count: 'side project shipped',    label: 'launched'    },
    { icon: 'phone-heart', count: 'called mom · weekly',     label: 'closer'      },
    { icon: 'sunrise',     count: '21 sunrises',             label: 'awake'       },
  ];

  const TrophyTile = ({ icon, count, label }) => (
    <div style={{
      border: `1px solid ${t.line}`,
      borderRadius: 14,
      padding: '18px 14px',
      background: t.card,
      display: 'flex', flexDirection: 'column', gap: 12,
      minHeight: 182,
    }}>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <TrophyIcon kind={icon} t={t}/>
      </div>
      <div style={{
        textAlign: 'center',
        fontFamily: TYPE.face, fontSize: 14, fontWeight: 600,
        color: t.ink, letterSpacing: -0.15, lineHeight: 1.2,
      }}>{count}</div>
      <MetaLabel color={t.mid} style={{ textAlign: 'center' }}>{label}</MetaLabel>
    </div>
  );

  return (
    <VShell variant={variant} pad="72px 16px 20px" gap={16}>
      <VHeading variant={variant} kicker={`WHAT YOU'LL HAVE EARNED · ${TROPHIES.length} THINGS`}
        title={<>Real things,<br/>not "hours saved."</>} />

      <div style={{
        position: 'relative',
        border: `1px solid ${t.line}`,
        borderRadius: 18,
        background: t.card,
        overflow: 'hidden',
        // visual cue: this is a case, with a thin top "rail"
        boxShadow: t.isDark ? 'inset 0 1px 0 rgba(242,235,217,0.06)' : 'inset 0 1px 0 rgba(255,255,255,0.6)',
      }}>
        {/* case header rail */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '10px 14px',
          borderBottom: `1px solid ${t.line}`,
          background: t.isDark ? 'rgba(242,235,217,0.02)' : 'rgba(28,28,26,0.02)',
        }}>
          <MetaLabel color={t.accent}>TROPHY CASE · JUNE 1</MetaLabel>
          <MetaLabel color={t.mid}>↓ SCROLL</MetaLabel>
        </div>

        <div style={{
          maxHeight: 540,
          overflowY: 'auto',
          padding: 14,
          WebkitOverflowScrolling: 'touch',
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {TROPHIES.map((tr) => <TrophyTile key={tr.icon} {...tr}/>)}
          </div>
        </div>

        {/* bottom fade signals "more in here" */}
        <div style={{
          position: 'absolute', left: 0, right: 0, bottom: 0, height: 36,
          background: `linear-gradient(to top, ${t.isDark ? COLORS.night : COLORS.bgCream}, transparent)`,
          pointerEvents: 'none',
        }}/>
      </div>

      <div style={{
        textAlign: 'center',
        fontFamily: TYPE.face, fontSize: TYPE.body, color: t.mid,
        letterSpacing: TYPE.trBody, lineHeight: 1.4,
      }}>
        Three weeks of <span style={{ color: t.ink, fontWeight: 500 }}>your ratio</span>,
        held as <span style={{ color: t.accent, fontWeight: 600 }}>{TROPHIES.length}</span> real things.
      </div>
    </VShell>
  );
}

// ─────────────────────────────────────────────────────────────────────
// 05 — Receipt (Tangibility)
// ─────────────────────────────────────────────────────────────────────

function Variant05Receipt({ variant }) {
  const t = vTheme(variant);
  const paper = t.isDark ? '#1B1610' : '#FBF7EB';
  const ink = t.isDark ? COLORS.cream : '#1C1611';

  const Row = ({ left, right }) => (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
      fontFamily: TYPE.mono, fontSize: 11, color: ink, letterSpacing: 1.2,
      textTransform: 'uppercase',
    }}>
      <span>{left}</span>
      <span style={{ flex: 1, borderBottom: `1px dotted ${t.mid}`, margin: '0 6px', transform: 'translateY(-2px)' }}/>
      <span style={{ fontWeight: 500, color: t.accent }}>{right}</span>
    </div>
  );

  return (
    <VShell variant={variant}>
      <VHeading variant={variant} kicker="THREE-WEEK RECEIPT"
        title={<>An itemized<br/>future.</>} />

      <div style={{
        position: 'relative',
        background: paper,
        padding: '24px 22px 28px',
        boxShadow: t.isDark ? 'none' : '0 1px 0 rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)',
        // perforated edges via radial gradient
        clipPath: 'polygon(0 4px, 4% 0, 8% 4px, 12% 0, 16% 4px, 20% 0, 24% 4px, 28% 0, 32% 4px, 36% 0, 40% 4px, 44% 0, 48% 4px, 52% 0, 56% 4px, 60% 0, 64% 4px, 68% 0, 72% 4px, 76% 0, 80% 4px, 84% 0, 88% 4px, 92% 0, 96% 4px, 100% 0, 100% calc(100% - 4px), 96% 100%, 92% calc(100% - 4px), 88% 100%, 84% calc(100% - 4px), 80% 100%, 76% calc(100% - 4px), 72% 100%, 68% calc(100% - 4px), 64% 100%, 60% calc(100% - 4px), 56% 100%, 52% calc(100% - 4px), 48% 100%, 44% calc(100% - 4px), 40% 100%, 36% calc(100% - 4px), 32% 100%, 28% calc(100% - 4px), 24% 100%, 20% calc(100% - 4px), 16% 100%, 12% calc(100% - 4px), 8% 100%, 4% calc(100% - 4px), 0 100%)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 14 }}>
          <div style={{
            fontFamily: TYPE.mono, fontSize: 14, fontWeight: 500,
            letterSpacing: 3, color: ink,
          }}>RATIO · CO.</div>
          <div style={{
            marginTop: 4, fontFamily: TYPE.mono, fontSize: 9,
            letterSpacing: 1.4, color: t.mid,
          }}>{MOCK.projection.date.toUpperCase()} · NO. {MOCK_V.serialNumber}</div>
        </div>
        <div style={{ borderTop: `1px dashed ${t.mid}`, paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Row left="Books finished"     right="+1" />
          <Row left="Spanish words"      right="+600" />
          <Row left="Journal words"      right="+5,000" />
          <Row left="Productive hours"   right="+21" />
          <Row left="Scroll hours"       right="−42" />
          <Row left="Streak days"        right="21" />
        </div>
        <div style={{
          marginTop: 14, paddingTop: 12, borderTop: `1px dashed ${t.mid}`,
          display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
          fontFamily: TYPE.mono, fontSize: 12, letterSpacing: 1.6,
          textTransform: 'uppercase', color: ink, fontWeight: 600,
        }}>
          <span>TOTAL</span>
          <span style={{ color: t.accent }}>1 NEW YOU</span>
        </div>
        <div style={{
          marginTop: 16, textAlign: 'center',
          fontFamily: TYPE.mono, fontSize: 9, letterSpacing: 1.6,
          textTransform: 'uppercase', color: t.mid, lineHeight: 1.6,
        }}>
          to: future you<br/>
          from: this week's you<br/>
          ── thank you ──
        </div>
      </div>
    </VShell>
  );
}

// ─────────────────────────────────────────────────────────────────────
// 06 — Library Shelf (Tangibility)
// ─────────────────────────────────────────────────────────────────────

function Variant06LibraryShelf({ variant }) {
  const t = vTheme(variant);
  // mix of past dull spines + future vivid spines, growing across the eye
  const shelf = [
    { w: 16, h: 0.55, c: t.line,   label: '',              dim: true },
    { w: 14, h: 0.62, c: t.lineSoft, label: '',            dim: true },
    { w: 20, h: 0.70, c: t.mid,    label: '',              dim: true },
    { w: 18, h: 0.65, c: t.mid,    label: '',              dim: true },
    // present
    { w: 16, h: 0.58, c: t.soft,   label: 'this week',     dim: false },
    // future
    { w: 22, h: 0.92, c: t.accent, label: 'the book',      dim: false, glow: true },
    { w: 18, h: 0.78, c: t.green,  label: '600 words',     dim: false },
    { w: 16, h: 0.86, c: t.accent, label: 'journal',       dim: false },
    { w: 24, h: 0.95, c: t.ink,    label: '21 days',       dim: false },
  ];
  const maxH = 150;
  return (
    <VShell variant={variant}>
      <VHeading variant={variant} kicker="YOUR SHELF · JUNE 1"
        title={<>Things that<br/>didn't exist yet.</>} />

      <div style={{
        position: 'relative',
        padding: '24px 12px 0',
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 6, height: maxH + 22 }}>
          {shelf.map((s, i) => (
            <div key={i} style={{
              position: 'relative',
              width: s.w + 'px',
              height: maxH * s.h,
              background: s.c,
              borderRadius: '2px 2px 0 0',
              opacity: s.dim ? 0.4 : 1,
              boxShadow: s.glow ? `0 0 16px ${t.accent}` : 'none',
            }}>
              {/* spine ridges */}
              <div style={{
                position: 'absolute', top: '12%', left: 3, right: 3,
                borderTop: `1px solid ${t.isDark ? COLORS.night : '#FFF'}`,
                opacity: 0.3,
              }}/>
              <div style={{
                position: 'absolute', bottom: '12%', left: 3, right: 3,
                borderTop: `1px solid ${t.isDark ? COLORS.night : '#FFF'}`,
                opacity: 0.3,
              }}/>
            </div>
          ))}
        </div>
        {/* shelf line */}
        <div style={{ height: 6, background: t.line, marginTop: -1, borderRadius: 1 }}/>
        <div style={{ height: 1, background: t.mid, opacity: 0.3 }}/>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
        {shelf.filter((s) => s.label).map((s, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: 8,
            fontFamily: TYPE.face, fontSize: 13, color: s.dim ? t.mid : t.ink,
            letterSpacing: TYPE.trBody, fontWeight: s.dim ? 400 : 500,
          }}>
            <span style={{ width: 10, height: 10, background: s.c, borderRadius: 2, opacity: s.dim ? 0.4 : 1 }}/>
            {s.label}
            {s.glow && <span style={{ color: t.accent, fontFamily: TYPE.mono, fontSize: 9, letterSpacing: 1.6 }}>← lit</span>}
          </div>
        ))}
      </div>
    </VShell>
  );
}

// ─────────────────────────────────────────────────────────────────────
// 07 — The Fork (Tension)
// ─────────────────────────────────────────────────────────────────────

function Variant07TheFork({ variant }) {
  const t = vTheme(variant);
  const W = 340, H = 200;
  return (
    <VShell variant={variant}>
      <VHeading variant={variant} kicker="YOU ARE HERE"
        title={<>Two versions<br/>of June 1.</>} />

      <div style={{
        border: `1px solid ${t.line}`, borderRadius: 14, padding: '18px 14px',
        background: t.card,
      }}>
        <svg width="100%" height={H + 20} viewBox={`0 0 ${W} ${H + 20}`} style={{ display: 'block', overflow: 'visible' }}>
          {/* origin */}
          <circle cx="40" cy={H/2} r="6" fill={t.ink}/>
          <text x="40" y={H/2 + 22} fill={t.mid} fontSize="9" fontFamily={TYPE.mono} textAnchor="middle" letterSpacing="1.4">NOW</text>

          {/* up path — keep ratio */}
          <path
            d={`M40 ${H/2} C 140 ${H/2}, 200 30, ${W-20} 20`}
            fill="none" stroke={t.accent} strokeWidth="2.5" strokeLinecap="round"
          />
          {[80, 160, 240].map((x, i) => (
            <circle key={i} cx={x} cy={H/2 - (x-40)*0.5} r="3" fill={t.accent}/>
          ))}
          <circle cx={W-20} cy="20" r="6" fill={t.accent}/>
          <text x={W-20} y="10" fill={t.accent} fontSize="10" fontFamily={TYPE.face} fontWeight="600" textAnchor="end" letterSpacing="-0.2">
            keep the ratio
          </text>

          {/* down path — go back */}
          <path
            d={`M40 ${H/2} C 140 ${H/2}, 200 ${H-30}, ${W-20} ${H-10}`}
            fill="none" stroke={t.mid} strokeWidth="2" strokeLinecap="round" strokeDasharray="2 5" opacity="0.6"
          />
          <circle cx={W-20} cy={H-10} r="5" fill="none" stroke={t.mid} strokeWidth="1.5"/>
          <text x={W-20} y={H+8} fill={t.mid} fontSize="10" fontFamily={TYPE.face} fontWeight="500" textAnchor="end" letterSpacing="-0.2">
            go back to scroll
          </text>
        </svg>

        <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div>
            <MetaLabel color={t.accent}>↑ KEEP</MetaLabel>
            <div style={{ marginTop: 6, fontFamily: TYPE.face, fontSize: 13, color: t.ink, lineHeight: 1.4 }}>
              1 book · 600 words · 21-day streak
            </div>
          </div>
          <div>
            <MetaLabel color={t.mid}>↓ DRIFT</MetaLabel>
            <div style={{ marginTop: 6, fontFamily: TYPE.face, fontSize: 13, color: t.mid, lineHeight: 1.4 }}>
              feed, feed, feed
            </div>
          </div>
        </div>
      </div>

      <div style={{
        textAlign: 'center',
        fontFamily: TYPE.face, fontSize: TYPE.sub, fontWeight: 500,
        color: t.ink, letterSpacing: TYPE.trSub, lineHeight: 1.3,
      }}>
        The next click is the fork.
      </div>
    </VShell>
  );
}

// ─────────────────────────────────────────────────────────────────────
// 08 — Then / Now / Soon (Tension)
// ─────────────────────────────────────────────────────────────────────

function Variant08ThenNowSoon({ variant }) {
  const t = vTheme(variant);
  const Col = ({ kicker, accent, scroll, prod, items, glow }) => (
    <div style={{
      flex: 1, padding: 12,
      border: `1px solid ${glow ? t.accent : t.line}`,
      background: glow ? t.card : 'transparent',
      borderRadius: 12,
      display: 'flex', flexDirection: 'column', gap: 8,
    }}>
      <MetaLabel color={accent || t.mid}>{kicker}</MetaLabel>
      <div>
        <div style={{
          fontFamily: TYPE.face, fontSize: 22, fontWeight: 600,
          color: t.ink, letterSpacing: -0.4, fontFeatureSettings: TYPE.features,
        }}>{scroll}</div>
        <div style={{
          fontFamily: TYPE.face, fontSize: 11, color: t.mid,
          letterSpacing: TYPE.trBody,
        }}>scroll / day</div>
      </div>
      <div>
        <div style={{
          fontFamily: TYPE.face, fontSize: 16, fontWeight: 600,
          color: t.ink, letterSpacing: -0.2,
        }}>{prod}</div>
        <div style={{
          fontFamily: TYPE.face, fontSize: 11, color: t.mid,
          letterSpacing: TYPE.trBody,
        }}>productive / day</div>
      </div>
      <div style={{ marginTop: 4, display: 'flex', flexDirection: 'column', gap: 4 }}>
        {items.map((s, i) => (
          <div key={i} style={{
            fontFamily: TYPE.face, fontSize: 11, color: glow ? t.ink : t.mid,
            letterSpacing: TYPE.trBody, lineHeight: 1.3,
          }}>· {s}</div>
        ))}
      </div>
    </div>
  );

  return (
    <VShell variant={variant}>
      <VHeading variant={variant} kicker="TRAJECTORY"
        title={<>The slope you're<br/>standing on.</>} />

      <div style={{ display: 'flex', gap: 8, alignItems: 'stretch' }}>
        <Col kicker="THEN" scroll="3.0 hrs" prod="~0 min" items={['no streak', '0 books']} />
        <Col kicker="NOW" scroll={MOCK_V.currentSelf.scrollPerDay} prod={MOCK_V.currentSelf.productivePerDay}
             items={['streak: 5', 'momentum']} />
        <Col kicker="JUNE 1" accent={t.accent} glow
             scroll={MOCK.projection.scrollPerDay} prod={MOCK.projection.productivePerDay}
             items={['1 book', '600 words', '21-day streak']} />
      </div>

      <div style={{
        position: 'relative', height: 36, marginTop: 4,
      }}>
        <svg width="100%" height="36" viewBox="0 0 340 36" preserveAspectRatio="none">
          <path d="M 20 24 Q 100 26, 170 18 T 320 4" fill="none" stroke={t.accent} strokeWidth="2"/>
          <circle cx="20" cy="24" r="3" fill={t.mid}/>
          <circle cx="170" cy="18" r="3" fill={t.mid}/>
          <circle cx="320" cy="4" r="5" fill={t.accent}/>
        </svg>
      </div>

      <div style={{
        textAlign: 'center',
        fontFamily: TYPE.face, fontSize: TYPE.body, color: t.mid,
        letterSpacing: TYPE.trBody, lineHeight: 1.4,
      }}>
        You already turned the curve.
        <span style={{ color: t.ink, fontWeight: 500 }}> Don't let it flatten.</span>
      </div>
    </VShell>
  );
}

// ─────────────────────────────────────────────────────────────────────
// 09 — Clock Faces (Tension)
// ─────────────────────────────────────────────────────────────────────

function Variant09ClockFaces({ variant }) {
  const t = vTheme(variant);

  // Pie wedge helper
  const wedge = (cx, cy, r, a0, a1) => {
    const toXY = (a) => [cx + r * Math.cos(a - Math.PI/2), cy + r * Math.sin(a - Math.PI/2)];
    const [x0, y0] = toXY(a0), [x1, y1] = toXY(a1);
    const large = a1 - a0 > Math.PI ? 1 : 0;
    return `M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`;
  };

  const Clock = ({ title, segs, kicker }) => {
    const cx = 60, cy = 60, r = 52;
    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
        <MetaLabel color={t.mid}>{kicker}</MetaLabel>
        <svg width="120" height="120" viewBox="0 0 120 120">
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={t.line} strokeWidth="1"/>
          {segs.map((s, i) => (
            <path key={i} d={wedge(cx, cy, r, s.a0, s.a1)} fill={s.c} opacity={s.o ?? 1}/>
          ))}
          <circle cx={cx} cy={cy} r="3" fill={t.ink}/>
          {[0,3,6,9].map((h) => {
            const a = (h/12) * Math.PI*2 - Math.PI/2;
            return <line key={h} x1={cx+Math.cos(a)*48} y1={cy+Math.sin(a)*48}
              x2={cx+Math.cos(a)*52} y2={cy+Math.sin(a)*52}
              stroke={t.mid} strokeWidth="1.5" strokeLinecap="round"/>;
          })}
        </svg>
        <div style={{ textAlign: 'center', fontFamily: TYPE.face, fontSize: 14, fontWeight: 600, color: t.ink, letterSpacing: -0.2 }}>
          {title}
        </div>
      </div>
    );
  };

  const TAU = Math.PI * 2;
  const scrollSegs = [
    { a0: 0,        a1: TAU * 0.50, c: t.mid, o: 0.45 }, // 12h scroll
    { a0: TAU*0.50, a1: TAU * 0.55, c: t.green, o: 0.8 }, // 1h productive
    { a0: TAU*0.55, a1: TAU * 0.95, c: t.line }, // sleep / etc.
    { a0: TAU*0.95, a1: TAU,        c: t.mid, o: 0.45 },
  ];
  const ratioSegs = [
    { a0: 0,         a1: TAU * 0.08, c: t.accent }, // reading
    { a0: TAU*0.08,  a1: TAU * 0.14, c: t.green }, // journaling
    { a0: TAU*0.14,  a1: TAU * 0.22, c: t.accent, o: 0.7 }, // spanish
    { a0: TAU*0.22,  a1: TAU * 0.30, c: t.green, o: 0.85 }, // deep work
    { a0: TAU*0.30,  a1: TAU * 0.34, c: t.mid, o: 0.45 }, // a touch of scroll
    { a0: TAU*0.34,  a1: TAU,        c: t.line },
  ];

  return (
    <VShell variant={variant}>
      <VHeading variant={variant} kicker="SAME 24 HOURS"
        title={<>Two different<br/>days.</>} />

      <div style={{
        display: 'flex', gap: 10,
        border: `1px solid ${t.line}`, borderRadius: 14,
        padding: '20px 12px', background: t.card,
      }}>
        <Clock kicker="TODAY · SCROLL" title={`${MOCK_V.currentSelf.scrollPerDay} burned`} segs={scrollSegs}/>
        <Clock kicker="JUNE 1 · RATIO" title="1 book · 600 words" segs={ratioSegs}/>
      </div>

      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
        {[
          { c: t.accent, l: 'reading' },
          { c: t.green, l: 'making' },
          { c: t.mid, l: 'scrolling' },
        ].map((k) => (
          <span key={k.l} style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            fontFamily: TYPE.mono, fontSize: 9, letterSpacing: 1.4,
            textTransform: 'uppercase', color: t.mid,
          }}>
            <span style={{ width: 9, height: 9, background: k.c, borderRadius: 2 }}/>{k.l}
          </span>
        ))}
      </div>
    </VShell>
  );
}

// ─────────────────────────────────────────────────────────────────────
// 10 — Countdown (Urgency)
// ─────────────────────────────────────────────────────────────────────

function Variant10Countdown({ variant }) {
  const t = vTheme(variant);
  return (
    <VShell variant={variant}>
      <VHeading variant={variant} kicker="COUNTDOWN TO JUNE 1" title="It's already moving." />

      <div style={{
        border: `1px solid ${t.line}`, borderRadius: 14,
        padding: '24px 18px', background: t.card,
        textAlign: 'center',
      }}>
        <div style={{
          display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 14,
          fontFamily: TYPE.face, fontFeatureSettings: TYPE.features,
        }}>
          <div>
            <div style={{ fontSize: 64, fontWeight: 600, letterSpacing: -2, color: t.ink, lineHeight: 1 }}>
              {MOCK_V.daysToProjection}
            </div>
            <MetaLabel color={t.mid} style={{ marginTop: 4 }}>DAYS</MetaLabel>
          </div>
          <div style={{ fontSize: 40, color: t.line, fontWeight: 300 }}>:</div>
          <div>
            <div style={{ fontSize: 64, fontWeight: 600, letterSpacing: -2, color: t.ink, lineHeight: 1 }}>06</div>
            <MetaLabel color={t.mid} style={{ marginTop: 4 }}>HRS</MetaLabel>
          </div>
          <div style={{ fontSize: 40, color: t.line, fontWeight: 300 }}>:</div>
          <div>
            <div style={{ fontSize: 64, fontWeight: 600, letterSpacing: -2, color: t.ink, lineHeight: 1 }}>42</div>
            <MetaLabel color={t.mid} style={{ marginTop: 4 }}>MIN</MetaLabel>
          </div>
        </div>
      </div>

      <div style={{
        border: `1px solid ${t.line}`, borderRadius: 14, padding: 16, background: t.card,
        display: 'flex', flexDirection: 'column', gap: 12,
      }}>
        <MetaLabel color={t.accent}>LOCKED IN BY THEN</MetaLabel>
        {MOCK_V.milestoneDays.map((m) => (
          <div key={m.day} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{
              width: 22, height: 22, borderRadius: 6, background: t.accent,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              color: t.isDark ? COLORS.night : '#FFF',
              fontFamily: TYPE.face, fontSize: 12, fontWeight: 700,
            }}>✓</span>
            <div style={{ flex: 1, fontFamily: TYPE.face, fontSize: 14, color: t.ink, fontWeight: 500, letterSpacing: -0.1 }}>
              {m.label}
            </div>
            <span style={{
              fontFamily: TYPE.mono, fontSize: 10, letterSpacing: 1.4,
              textTransform: 'uppercase', color: t.mid,
            }}>day {m.day}</span>
          </div>
        ))}
      </div>

      <div style={{
        textAlign: 'center',
        fontFamily: TYPE.mono, fontSize: 10, letterSpacing: 1.6,
        textTransform: 'uppercase', color: t.mid,
      }}>
        habit half-life · {MOCK_V.habitDays} days · don't let the clock reset
      </div>
    </VShell>
  );
}

// ─────────────────────────────────────────────────────────────────────
// 11 — 21-Day Calendar (Urgency)
// ─────────────────────────────────────────────────────────────────────

function Variant11Calendar21({ variant }) {
  const t = vTheme(variant);
  const ms = Object.fromEntries(MOCK_V.milestoneDays.map((m) => [m.day, m.label]));
  return (
    <VShell variant={variant}>
      <VHeading variant={variant} kicker="THE NEXT 21 DAYS"
        title={<>Empty squares,<br/>waiting.</>} />

      <div style={{
        border: `1px solid ${t.line}`, borderRadius: 14,
        padding: 14, background: t.card,
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
          {Array.from({ length: 21 }, (_, i) => {
            const day = i + 1;
            const done = day <= 7;
            const milestone = ms[day];
            const bg = done ? t.accent : 'transparent';
            const border = milestone ? t.accent : t.line;
            return (
              <div key={day} style={{
                aspectRatio: '1 / 1',
                border: `1px solid ${border}`,
                background: bg,
                borderRadius: 6,
                padding: 4,
                display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                position: 'relative',
              }}>
                <div style={{
                  fontFamily: TYPE.mono, fontSize: 9, letterSpacing: 1,
                  color: done ? (t.isDark ? COLORS.night : '#FFF') : t.mid,
                  fontWeight: 500,
                }}>{day}</div>
                {milestone && (
                  <div style={{
                    fontFamily: TYPE.face, fontSize: 9, fontWeight: 600,
                    color: t.accent, lineHeight: 1.1, letterSpacing: -0.1,
                  }}>{milestone}</div>
                )}
              </div>
            );
          })}
        </div>
        <div style={{
          marginTop: 12,
          display: 'flex', justifyContent: 'space-between',
          fontFamily: TYPE.mono, fontSize: 9, letterSpacing: 1.4,
          textTransform: 'uppercase', color: t.mid,
        }}>
          <span>Today · day 7</span>
          <span style={{ color: t.accent }}>June 1 · day 21</span>
        </div>
      </div>

      <div style={{
        textAlign: 'center',
        fontFamily: TYPE.face, fontSize: TYPE.body, color: t.mid,
        letterSpacing: TYPE.trBody, lineHeight: 1.45,
      }}>
        Seven cells already filled.
        <br/>
        <span style={{ color: t.ink, fontWeight: 500 }}>
          Fourteen more between you and the new you.
        </span>
      </div>
    </VShell>
  );
}

// ─────────────────────────────────────────────────────────────────────
// 12 — Portfolio / ROI (Investment)
// ─────────────────────────────────────────────────────────────────────

function Variant12Portfolio({ variant }) {
  const t = vTheme(variant);
  const Row = ({ k, v, accent, sub }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '10px 0', borderBottom: `1px solid ${t.lineSoft}` }}>
      <div>
        <div style={{ fontFamily: TYPE.face, fontSize: 13, color: t.mid, letterSpacing: TYPE.trBody, fontWeight: 400 }}>{k}</div>
        {sub && <div style={{ fontFamily: TYPE.mono, fontSize: 9, letterSpacing: 1.2, textTransform: 'uppercase', color: t.soft, marginTop: 2 }}>{sub}</div>}
      </div>
      <div style={{
        fontFamily: TYPE.face, fontSize: 18, fontWeight: 600,
        color: accent || t.ink, letterSpacing: -0.3,
        fontFeatureSettings: TYPE.features,
      }}>{v}</div>
    </div>
  );

  return (
    <VShell variant={variant}>
      <VHeading variant={variant} kicker="STATEMENT · WEEK 1"
        title={<>You opened a<br/>position in yourself.</>} />

      <div style={{
        border: `1px solid ${t.line}`, borderRadius: 14, padding: '4px 16px 16px',
        background: t.card,
      }}>
        <Row k="Time invested"      v="7 days" />
        <Row k="Realized (now)"     v="1.2 hrs/day" sub="productive" accent={t.green} />
        <Row k="Streak"             v="5 days" />
        <div style={{ height: 8 }}/>
        <MetaLabel color={t.accent} style={{ paddingTop: 8 }}>UNREALIZED · BY JUNE 1</MetaLabel>
        <Row k="+ Books"            v="+1" accent={t.accent} />
        <Row k="+ Spanish words"    v="+600" accent={t.accent} />
        <Row k="+ Journal words"    v="+5,000" accent={t.accent} />
        <Row k="+ Productive hrs"   v="+21" accent={t.accent} />
        <Row k="− Scroll hrs"       v="−42" accent={t.green} />
      </div>

      <div style={{
        border: `1px dashed ${t.line}`, borderRadius: 14, padding: 14,
        display: 'flex', flexDirection: 'column', gap: 4,
      }}>
        <MetaLabel color={t.mid}>COMPOUND · 52 WEEKS</MetaLabel>
        <div style={{
          fontFamily: TYPE.face, fontSize: 26, fontWeight: 600, color: t.ink,
          letterSpacing: -0.5, fontFeatureSettings: TYPE.features,
        }}>
          1,095 hrs · ~17 books
        </div>
        <div style={{
          fontFamily: TYPE.face, fontSize: 13, color: t.mid,
          letterSpacing: TYPE.trBody, lineHeight: 1.4,
        }}>
          That's the position. <span style={{ color: t.accent }}>Hold it.</span>
        </div>
      </div>
    </VShell>
  );
}

// ─────────────────────────────────────────────────────────────────────
// 13 — Compound Curve (Investment)
// ─────────────────────────────────────────────────────────────────────

function Variant13CompoundCurve({ variant }) {
  const t = vTheme(variant);
  const W = 320, H = 200;
  const pts = MOCK_V.compoundPoints; // 0, 21, 1095
  const maxY = pts[pts.length-1].hrs;
  const maxX = pts[pts.length-1].wk;
  const x = (wk) => 20 + (wk / maxX) * (W - 40);
  const y = (hrs) => H - 20 - Math.pow(hrs / maxY, 0.4) * (H - 40);

  // smooth curve via cubic between points
  const d = `M ${x(0)} ${y(0)}
             C ${x(0.5)} ${y(0)}, ${x(2)} ${y(15)}, ${x(3)} ${y(21)}
             S ${x(20)} ${y(400)}, ${x(52)} ${y(1095)}`;

  return (
    <VShell variant={variant}>
      <VHeading variant={variant} kicker="THE SLOPE"
        title={<>Three weeks<br/>compounds.</>} />

      <div style={{
        border: `1px solid ${t.line}`, borderRadius: 14, padding: '20px 12px 14px',
        background: t.card,
      }}>
        <svg width="100%" height={H + 30} viewBox={`0 0 ${W} ${H + 30}`} style={{ display: 'block' }}>
          {/* axes */}
          <line x1="20" y1={H-20} x2={W-20} y2={H-20} stroke={t.line} strokeWidth="1"/>
          <line x1="20" y1="10" x2="20" y2={H-20} stroke={t.line} strokeWidth="1"/>

          {/* grid */}
          {[200, 600, 1000].map((g) => (
            <line key={g} x1="20" x2={W-20} y1={y(g)} y2={y(g)} stroke={t.line} strokeWidth="1" strokeDasharray="2 4" opacity="0.5"/>
          ))}

          {/* fill under curve */}
          <path
            d={`${d} L ${x(52)} ${H-20} L ${x(0)} ${H-20} Z`}
            fill={t.accent} opacity="0.12"
          />
          {/* curve */}
          <path d={d} fill="none" stroke={t.accent} strokeWidth="2.5" strokeLinecap="round"/>

          {/* anchor points */}
          {pts.map((p, i) => (
            <g key={i}>
              <circle cx={x(p.wk)} cy={y(p.hrs)} r={i === 1 ? 6 : 4} fill={i === 1 ? t.accent : t.ink}/>
              <text x={x(p.wk)} y={H-4} fill={t.mid} fontSize="9" fontFamily={TYPE.mono} textAnchor={i === 0 ? 'start' : i === 2 ? 'end' : 'middle'} letterSpacing="1">
                {p.label.toUpperCase()}
              </text>
              {i > 0 && (
                <text x={x(p.wk)} y={y(p.hrs) - 10} fill={t.ink} fontSize="11" fontFamily={TYPE.face} fontWeight="600" textAnchor="middle">
                  {p.hrs} hrs
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>

      <div style={{
        fontFamily: TYPE.face, fontSize: TYPE.body, color: t.mid,
        letterSpacing: TYPE.trBody, lineHeight: 1.5, textAlign: 'center',
      }}>
        Three weeks is <span style={{ color: t.accent, fontWeight: 600 }}>21 hours</span>.
        <br/>
        A year on the same curve is <span style={{ color: t.ink, fontWeight: 600 }}>1,095</span>.
        <br/>
        <span style={{ fontSize: 13 }}>This is the slope you're buying.</span>
      </div>
    </VShell>
  );
}

// ─────────────────────────────────────────────────────────────────────
// 14 — Diary · June 1 (Narrative)
// ─────────────────────────────────────────────────────────────────────

function Variant14DiaryJune1({ variant }) {
  const t = vTheme(variant);
  const paper = t.isDark ? 'rgba(242,235,217,0.03)' : '#FBF7EB';
  const ink = t.isDark ? COLORS.cream : '#1C1611';
  return (
    <VShell variant={variant}>
      <VHeading variant={variant} kicker="A PAGE FROM JUNE 1"
        title={<>You, in your<br/>own words.</>} />

      <div style={{
        position: 'relative',
        background: paper,
        border: `1px solid ${t.line}`,
        borderRadius: 8,
        padding: '20px 24px 26px',
        overflow: 'hidden',
      }}>
        {/* ruled lines */}
        <div style={{
          position: 'absolute', inset: '20px 24px 26px',
          backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent 23px, ${t.line} 23px, ${t.line} 24px)`,
          opacity: 0.55, pointerEvents: 'none',
        }}/>
        {/* margin line */}
        <div style={{
          position: 'absolute', top: 20, bottom: 26, left: 56, width: 1,
          background: t.accent, opacity: 0.4,
        }}/>

        <div style={{ position: 'relative', paddingLeft: 36, fontFamily: '"Cormorant Garamond", Georgia, serif', fontSize: 17, lineHeight: 24/17, color: ink, letterSpacing: 0.1 }}>
          <div style={{ fontStyle: 'italic', opacity: 0.7, fontSize: 14 }}>{MOCK.projection.date}, evening.</div>
          <div style={{ marginTop: 8 }}>
            Finished the book. The one I'd been carrying for weeks.
            I sat down at 9 and the pages just kept turning.
          </div>
          <div style={{ marginTop: 8 }}>
            Spanish hit 600 words. A small fluency, but mine.
            I read a menu in Lima yesterday without faking it.
          </div>
          <div style={{ marginTop: 8 }}>
            The streak is at 21. I can't remember the last time
            I picked up my phone for nothing.
          </div>
          <div style={{ marginTop: 16, fontStyle: 'italic' }}>
            — You'd be proud of us.
          </div>
        </div>
      </div>

      <div style={{
        textAlign: 'center',
        fontFamily: TYPE.mono, fontSize: 10, letterSpacing: 1.6,
        textTransform: 'uppercase', color: t.mid,
      }}>
        a real page · written in advance
      </div>
    </VShell>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Registry — name + lever for the variant lab to render side-by-side
// ─────────────────────────────────────────────────────────────────────

const SCREEN3_VARIANTS = [
  { id: 'v01', name: '01 · Passport',             lever: 'Identity',              C: Variant01Passport      },
  { id: 'v02', name: '02 · Two Selves',           lever: 'Identity / Tension',    C: Variant02TwoSelves     },
  { id: 'v03', name: '03 · Letter From Future You', lever: 'Identity / Narrative', C: Variant03LetterFutureYou },
  { id: 'v04', name: '04 · Trophy Case',          lever: 'Tangibility',           C: Variant04TrophyCase    },
  { id: 'v05', name: '05 · Receipt',              lever: 'Tangibility',           C: Variant05Receipt       },
  { id: 'v06', name: '06 · Library Shelf',        lever: 'Tangibility',           C: Variant06LibraryShelf  },
  { id: 'v07', name: '07 · The Fork',             lever: 'Tension',               C: Variant07TheFork       },
  { id: 'v08', name: '08 · Then / Now / Soon',    lever: 'Tension',               C: Variant08ThenNowSoon   },
  { id: 'v09', name: '09 · Clock Faces',          lever: 'Tension',               C: Variant09ClockFaces    },
  { id: 'v10', name: '10 · Countdown',            lever: 'Urgency',               C: Variant10Countdown     },
  { id: 'v11', name: '11 · 21-Day Calendar',      lever: 'Urgency',               C: Variant11Calendar21    },
  { id: 'v12', name: '12 · Portfolio (ROI)',      lever: 'Investment',            C: Variant12Portfolio     },
  { id: 'v13', name: '13 · Compound Curve',       lever: 'Investment',            C: Variant13CompoundCurve },
  { id: 'v14', name: '14 · Diary · June 1',       lever: 'Narrative',             C: Variant14DiaryJune1    },
];
