// home-shell.jsx — Ratio home screen. Candle-hero redesign.
//
// The green BalanceCard is gone. In its place is a big candle that shows
// your banked time as a flame intensity, in four states:
//
//   1 · Out       — 0 min                — fire is out, wick cold
//   2 · Catching  — 1..9 min             — small flame, just barely going
//   3 · Steady    — 10..24 min           — good flame, "keep it up"
//   4 · Roaring   — 25+ min              — full flame, halo, sparks
//
// Pressing-and-holding the claim button grows the flame in real time: the
// candle interpolates between the current state and the state it WILL be
// at after the claim. Release early → flame eases back. Hold to completion
// → flame stays at the new state. The big number counts up in sync.
//
// Everything below the candle hero is untouched (top stat strip, gear,
// earning/costs lists, nav bar).

const T = /*tokens*/ {
  bgCream: '#E8E6E0', bgCard: '#FAFAF8',
  lineSoft: '#F0EDE8', lineDim: '#E1DDD3',
  ink: '#1C1C1A', inkMid: '#6B6860', inkSoft: '#9B9890', inkFaint: '#BBB9B2',
  darkGreen: '#1C2B22', accentGreen: '#3B6D2E',
  ringGreen: '#4A7C59', tintGreen: '#EAF3E6',
  accentRed: '#C04B2A', ringRed: '#C04B2A', tintRed: '#FFF0EB',
  proInk: '#926B00', proTint: '#FFF8E6',
  navInactive: '#C2C0B8',
  creamOn80: 'rgba(232,230,224,0.8)',
  creamOn60: 'rgba(232,230,224,0.6)',
  creamOn40: 'rgba(232,230,224,0.4)',
  creamOn20: 'rgba(232,230,224,0.2)',
  // Candle hero specifically uses a warmer, lower-key dark than the green
  // card so the flame reads with proper contrast.
  heroBg: '#1A1814',
  heroBgWarm: '#2A1F12',
  fSans: '"Inter", system-ui, sans-serif',
  fSerif: '"Cormorant Garamond", Georgia, serif',
  fMono: '"JetBrains Mono", ui-monospace, monospace',
};

// ─────────────────────────────────────────────────────────────
// Flame state mapping (banked minutes → 0..1 flame progress)
// ─────────────────────────────────────────────────────────────
function flameFor(minutes) {
  if (minutes <= 0) return 0;
  if (minutes <= 9) {
    // Catching: 1 → 0.20 (a real small bulb), 9 → 0.48
    const t = (minutes - 1) / 8;
    return 0.20 + t * 0.28;
  }
  if (minutes <= 24) {
    // Steady: 10 → 0.52, 24 → 0.85
    const t = (minutes - 10) / 14;
    return 0.52 + t * 0.33;
  }
  // Roaring: 25+ is hard-capped at max. 25 min and 250 min look identical.
  return 1.0;
}

function flameStateFor(minutes) {
  if (minutes <= 0) return { id: 'out',      name: 'Out',         hint: 'Start a productive app to light it' };
  if (minutes <= 9) return { id: 'catching', name: 'Catching',    hint: 'Small flame · keep it fed' };
  if (minutes <= 24) return { id: 'steady',  name: 'Steady',      hint: 'Burning steady · keep it up' };
  return                    { id: 'roaring', name: 'Roaring',     hint: 'On fire — let’s go' };
}

// ─────────────────────────────────────────────────────────────
// Small bits (unchanged)
// ─────────────────────────────────────────────────────────────
function SectionLabel({ children }) {
  return (
    <div style={{
      fontFamily: T.fSans, fontSize: 10, fontWeight: 500,
      letterSpacing: 1.4, textTransform: 'uppercase', color: T.inkSoft,
    }}>{children}</div>
  );
}

function GearButton() {
  return (
    <button aria-label="Settings" style={{
      width: 36, height: 36, borderRadius: 999,
      border: `1px solid ${T.lineDim}`, background: T.bgCard,
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      padding: 0, cursor: 'pointer', color: T.inkMid,
    }}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M12 15a3 3 0 100-6 3 3 0 000 6z" stroke="currentColor" strokeWidth="1.6"/>
        <path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"
              stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </button>
  );
}

function Badge({ variant, children }) {
  const palette = {
    earning:  { bg: T.tintGreen, fg: T.accentGreen },
    locked:   { bg: T.tintRed,   fg: T.accentRed },
    unlocked: { bg: T.tintGreen, fg: T.accentGreen },
    pro:      { bg: T.proTint,   fg: T.proInk },
  }[variant];
  return (
    <span style={{
      display: 'inline-block', padding: '4px 10px', borderRadius: 999,
      background: palette.bg, color: palette.fg,
      fontFamily: T.fSans, fontSize: 10, fontWeight: 500,
      letterSpacing: 0.6, textTransform: 'uppercase',
    }}>{children}</span>
  );
}

function IconBubble({ name, color = T.ringGreen }) {
  const letter = (name || '?').trim()[0]?.toUpperCase() ?? '?';
  const bg = `hsl(${(name.charCodeAt(0) * 13) % 360} 40% 92%)`;
  const fg = `hsl(${(name.charCodeAt(0) * 13) % 360} 40% 28%)`;
  return (
    <div style={{
      width: 42, height: 42, borderRadius: 12,
      background: bg, color: fg,
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: T.fSans, fontWeight: 600, fontSize: 16,
      boxShadow: `inset 0 0 0 1.5px ${color}`,
      flexShrink: 0,
    }}>{letter}</div>
  );
}

function AppRow({ name, detail, ring, rightSlot }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 14,
      paddingTop: 14, paddingBottom: 14,
    }}>
      <IconBubble name={name} color={ring === 'red' ? T.ringRed : T.ringGreen} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontFamily: T.fSans, fontSize: 15, fontWeight: 500, color: T.ink,
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>{name}</div>
        {detail && (
          <div style={{
            fontFamily: T.fSans, fontSize: 12, color: T.inkMid, marginTop: 2,
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>{detail}</div>
        )}
      </div>
      {rightSlot && <div style={{ marginLeft: 8 }}>{rightSlot}</div>}
    </div>
  );
}

function Divider() { return <div style={{ height: 1, background: T.lineSoft }} />; }

function Stat({ label, value }) {
  return (
    <div style={{ paddingRight: 14 }}>
      <div style={{
        fontFamily: T.fSans, fontSize: 10, fontWeight: 500,
        letterSpacing: 1.2, textTransform: 'uppercase', color: T.inkSoft,
      }}>{label}</div>
      <div style={{
        fontFamily: T.fSans, fontSize: 15, fontWeight: 500, color: T.ink, marginTop: 2,
      }}>{value}</div>
    </div>
  );
}

function NavBar({ active = 'home' }) {
  const TABS = ['home', 'earn', 'block'];
  return (
    <div style={{
      background: T.bgCream, paddingTop: 10, paddingBottom: 18,
      position: 'relative', borderTop: `0.5px solid ${T.inkFaint}`,
      marginLeft: 28, marginRight: 28,
    }}>
      <div style={{ display: 'flex' }}>
        {TABS.map((k) => {
          const isActive = k === active;
          return (
            <button key={k} style={{
              flex: 1, padding: '14px 0', background: 'transparent',
              border: 'none', cursor: 'pointer', position: 'relative',
              fontFamily: T.fSans, fontSize: 13, fontWeight: 500,
              letterSpacing: 1.0, textTransform: 'lowercase',
              color: isActive ? T.accentGreen : T.navInactive,
            }}>
              {k}
              {isActive && <span style={{
                position: 'absolute', top: -1, left: '15%', right: '15%',
                height: 1.5, background: T.accentGreen,
              }} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// CandleHero — DISPATCHER. We keep multiple hero variants alive at
// the same time so they can be compared in the design canvas. The
// `variant` prop chooses which one renders; default is 'altar' (the
// cream centered one).
//
// Variants:
//   'dark'      — original: dark warm card, candle | numerals side-by-side
//   'altar'     — cream page, candle centered, big serif count below
//   'cathedral' — tall dark chamber, candle dominates vertically
//   'hearth'    — cream page with a warm fireplace arch behind the candle
// ─────────────────────────────────────────────────────────────
function CandleHero(props) {
  const Comp = {
    dark: CandleHeroDark,
    altar: CandleHeroAltar,
    cathedral: CandleHeroCathedral,
    hearth: CandleHeroHearth,
    pillar: CandleHeroPillar,
  }[props.variant] || CandleHeroAltar;
  return <Comp {...props} />;
}

// ─────────────────────────────────────────────────────────────
// Variant A — DARK CARD (the original). Dark warm card, candle on
// the left in a 120px column, big serif minutes on the right.
// ─────────────────────────────────────────────────────────────
function CandleHeroDark({ displayMinutes, flameProgress, state, isHolding }) {
  const halo = Math.max(0, Math.min(1, flameProgress));
  return (
    <div style={{
      position: 'relative', overflow: 'hidden', borderRadius: 26,
      background: `linear-gradient(180deg, ${T.heroBg} 0%, #221C14 100%)`,
      boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
      paddingTop: 20, paddingBottom: 20, paddingLeft: 20, paddingRight: 22,
      minHeight: 360,
    }}>
      <div aria-hidden style={{
        position: 'absolute',
        left: 110, top: '50%', width: 380, height: 380,
        transform: 'translate(-50%, -50%)',
        borderRadius: '50%', pointerEvents: 'none',
        background: 'radial-gradient(circle, rgba(248,169,59,0.55) 0%, rgba(248,169,59,0.18) 30%, rgba(248,169,59,0) 65%)',
        opacity: 0.03 + halo * 0.92,
        transition: isHolding ? 'opacity 60ms linear' : 'opacity 260ms ease-out',
        filter: `blur(${4 + halo * 4}px)`,
      }} />
      <div aria-hidden style={{
        position: 'absolute', inset: 0, borderRadius: 26, pointerEvents: 'none',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.04), inset 0 0 0 1px rgba(255,255,255,0.02)',
      }} />
      <div style={{
        position: 'relative', zIndex: 2,
        fontFamily: T.fSans, fontSize: 10, fontWeight: 500,
        letterSpacing: 1.4, textTransform: 'uppercase', color: T.creamOn60,
      }}>Earned time</div>
      <div style={{
        position: 'relative', zIndex: 2,
        display: 'grid', gridTemplateColumns: '120px 1fr',
        alignItems: 'center', gap: 16, marginTop: 8,
      }}>
        <div style={{
          height: 270, display: 'flex',
          alignItems: 'flex-end', justifyContent: 'center', position: 'relative',
        }}>
          <Candle size={270} lit={flameProgress > 0.02} flameProgress={flameProgress} glow={flameProgress > 0.6} sway />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
            <div style={{
              fontFamily: T.fSans, fontSize: 86, lineHeight: '88px',
              color: T.bgCream, fontWeight: 600, letterSpacing: -3,
              fontVariantNumeric: 'tabular-nums',
              transform: isHolding ? 'scale(1.015)' : 'scale(1)',
              transformOrigin: 'left bottom',
              transition: 'transform 180ms ease-out',
            }}>{displayMinutes}</div>
            <div style={{
              fontFamily: T.fSans, fontSize: 14, color: T.creamOn60, paddingBottom: 6,
            }}>min</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Variant B — ALTAR (cream, centered). Candle is the page hero;
// candle is BIG so it carries the screen. Halo lives on the cream.
// ─────────────────────────────────────────────────────────────
function CandleHeroAltar({ displayMinutes, flameProgress, state, isHolding }) {
  const halo = Math.max(0, Math.min(1, flameProgress));
  const CANDLE = 320; // bigger than before per feedback
  return (
    <div style={{
      position: 'relative', overflow: 'visible',
      paddingTop: 14, paddingBottom: 6,
      display: 'flex', flexDirection: 'column', alignItems: 'center',
    }}>
      <div aria-hidden style={{
        position: 'absolute',
        left: '50%', top: 190,
        width: 420, height: 420,
        transform: 'translate(-50%, -50%)',
        borderRadius: '50%', pointerEvents: 'none',
        background: 'radial-gradient(circle, rgba(248,169,59,0.55) 0%, rgba(248,169,59,0.16) 32%, rgba(248,169,59,0) 65%)',
        opacity: 0.10 + halo * 0.85,
        transition: isHolding ? 'opacity 60ms linear' : 'opacity 260ms ease-out',
        filter: `blur(${2 + halo * 4}px)`,
        zIndex: 0,
      }} />
      <div style={{
        position: 'relative', zIndex: 2,
        fontFamily: T.fSans, fontSize: 10, fontWeight: 500,
        letterSpacing: 1.8, textTransform: 'uppercase', color: T.inkSoft,
      }}>Earned time</div>
      <div style={{
        position: 'relative', zIndex: 2,
        marginTop: 4, height: CANDLE,
        display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
      }}>
        <Candle size={CANDLE} lit={flameProgress > 0.02} flameProgress={flameProgress} glow={flameProgress > 0.6} sway />
      </div>
      <div style={{
        position: 'relative', zIndex: 2,
        marginTop: 10,
        display: 'flex', alignItems: 'baseline', gap: 8,
      }}>
        <div style={{
          fontFamily: T.fSans, fontSize: 78, lineHeight: '76px',
          color: T.ink, fontWeight: 600, letterSpacing: -3,
          fontVariantNumeric: 'tabular-nums',
          transform: isHolding ? 'scale(1.015)' : 'scale(1)',
          transformOrigin: 'center bottom',
          transition: 'transform 180ms ease-out',
        }}>{displayMinutes}</div>
        <div style={{
          fontFamily: T.fSans, fontSize: 14, color: T.inkMid, paddingBottom: 4,
        }}>min</div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Variant C — CATHEDRAL. A tall, narrow dark chamber. Candle is
// HUGE and dominates vertically. Number sits small at the base
// like a monastery wall plaque. Two thin warm pinstripes hint at
// chamber walls catching firelight.
// ─────────────────────────────────────────────────────────────
function CandleHeroCathedral({ displayMinutes, flameProgress, state, isHolding }) {
  const halo = Math.max(0, Math.min(1, flameProgress));
  const CANDLE = 420;
  return (
    <div style={{
      position: 'relative', overflow: 'hidden', borderRadius: 22,
      background: 'radial-gradient(ellipse at 50% 22%, #2A1F12 0%, #14110D 60%, #0B0907 100%)',
      boxShadow: '0 10px 30px rgba(0,0,0,0.30)',
      minHeight: 540,
      paddingTop: 18, paddingBottom: 20,
      display: 'flex', flexDirection: 'column', alignItems: 'center',
    }}>
      {/* warm pinstripes on the chamber walls */}
      <div aria-hidden style={{
        position: 'absolute', left: 16, top: 40, bottom: 80, width: 1,
        background: 'linear-gradient(180deg, rgba(248,169,59,0) 0%, rgba(248,169,59,0.18) 30%, rgba(248,169,59,0.30) 50%, rgba(248,169,59,0) 100%)',
        opacity: 0.4 + halo * 0.5,
      }} />
      <div aria-hidden style={{
        position: 'absolute', right: 16, top: 40, bottom: 80, width: 1,
        background: 'linear-gradient(180deg, rgba(248,169,59,0) 0%, rgba(248,169,59,0.18) 30%, rgba(248,169,59,0.30) 50%, rgba(248,169,59,0) 100%)',
        opacity: 0.4 + halo * 0.5,
      }} />
      {/* halo near the flame (top of candle) */}
      <div aria-hidden style={{
        position: 'absolute',
        left: '50%', top: 90,
        width: 460, height: 460,
        transform: 'translate(-50%, -50%)',
        borderRadius: '50%', pointerEvents: 'none',
        background: 'radial-gradient(circle, rgba(248,169,59,0.85) 0%, rgba(248,169,59,0.20) 32%, rgba(248,169,59,0) 65%)',
        opacity: 0.04 + halo * 0.92,
        transition: isHolding ? 'opacity 60ms linear' : 'opacity 260ms ease-out',
        filter: `blur(${4 + halo * 5}px)`,
        zIndex: 0,
      }} />
      <div style={{
        position: 'relative', zIndex: 2,
        fontFamily: T.fSans, fontSize: 10, fontWeight: 500,
        letterSpacing: 2.0, textTransform: 'uppercase', color: T.creamOn60,
      }}>Earned time</div>
      <div style={{
        position: 'relative', zIndex: 2,
        marginTop: 8, height: CANDLE,
        display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
      }}>
        <Candle size={CANDLE} lit={flameProgress > 0.02} flameProgress={flameProgress} glow={flameProgress > 0.6} sway />
      </div>
      {/* plaque at the base */}
      <div style={{
        position: 'relative', zIndex: 2,
        marginTop: 14, paddingTop: 10,
        borderTop: '1px solid rgba(248,169,59,0.18)',
        width: '70%',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
      }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <div style={{
            fontFamily: T.fSans, fontSize: 56, lineHeight: '56px',
            color: T.bgCream, fontWeight: 600, letterSpacing: -2,
            fontVariantNumeric: 'tabular-nums',
            transform: isHolding ? 'scale(1.02)' : 'scale(1)',
            transformOrigin: 'center bottom',
            transition: 'transform 180ms ease-out',
          }}>{displayMinutes}</div>
          <div style={{
            fontFamily: T.fSans, fontSize: 13, color: T.creamOn60, paddingBottom: 4,
          }}>min</div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Variant E — PILLAR. Cathedral, stripped. Same dominant-candle
// layout (huge candle, plaque numerals beneath a hairline rule)
// but no dark chamber — it sits on the cream page so the candle
// is even more the page itself. A subtle warm halo lives behind
// the flame and "lights the room" rather than the chamber.
// ─────────────────────────────────────────────────────────────
function CandleHeroPillar({ displayMinutes, flameProgress, state, isHolding }) {
  const halo = Math.max(0, Math.min(1, flameProgress));
  const CANDLE = 420;
  return (
    <div style={{
      position: 'relative', overflow: 'visible',
      paddingTop: 14, paddingBottom: 4,
      minHeight: 540,
      display: 'flex', flexDirection: 'column', alignItems: 'center',
    }}>
      {/* warm halo near the flame, on the cream page */}
      <div aria-hidden style={{
        position: 'absolute',
        left: '50%', top: 110,
        width: 460, height: 460,
        transform: 'translate(-50%, -50%)',
        borderRadius: '50%', pointerEvents: 'none',
        background: 'radial-gradient(circle, rgba(248,169,59,0.55) 0%, rgba(248,169,59,0.15) 32%, rgba(248,169,59,0) 65%)',
        opacity: 0.10 + halo * 0.85,
        transition: isHolding ? 'opacity 60ms linear' : 'opacity 260ms ease-out',
        filter: `blur(${3 + halo * 5}px)`,
        zIndex: 0,
      }} />

      <div style={{
        position: 'relative', zIndex: 2,
        fontFamily: T.fSans, fontSize: 10, fontWeight: 500,
        letterSpacing: 2.0, textTransform: 'uppercase', color: T.inkSoft,
      }}>Earned time</div>

      <div style={{
        position: 'relative', zIndex: 2,
        marginTop: 6, height: CANDLE,
        display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
      }}>
        <Candle size={CANDLE} lit={flameProgress > 0.02} flameProgress={flameProgress} glow={flameProgress > 0.6} sway />
      </div>

      {/* plaque hairline + numerals — cream-bg version */}
      <div style={{
        position: 'relative', zIndex: 2,
        marginTop: 14, paddingTop: 12,
        borderTop: `1px solid ${T.lineDim}`,
        width: '70%',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
      }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <div style={{
            fontFamily: T.fSans, fontSize: 56, lineHeight: '56px',
            color: T.ink, fontWeight: 600, letterSpacing: -2,
            fontVariantNumeric: 'tabular-nums',
            transform: isHolding ? 'scale(1.02)' : 'scale(1)',
            transformOrigin: 'center bottom',
            transition: 'transform 180ms ease-out',
          }}>{displayMinutes}</div>
          <div style={{
            fontFamily: T.fSans, fontSize: 13, color: T.inkMid, paddingBottom: 4,
          }}>min</div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Variant D — HEARTH. The candle stands inside a warm "fireplace"
// arch — a tall pill-cut bronze niche on the cream page. The
// candle is large, flame brightens the inside of the arch.
// ─────────────────────────────────────────────────────────────
function CandleHeroHearth({ displayMinutes, flameProgress, state, isHolding }) {
  const halo = Math.max(0, Math.min(1, flameProgress));
  const CANDLE = 320;
  const ARCH_W = 200;
  const ARCH_H = 380;
  return (
    <div style={{
      position: 'relative', overflow: 'visible',
      paddingTop: 14, paddingBottom: 4,
      minHeight: 460,
      display: 'flex', flexDirection: 'column', alignItems: 'center',
    }}>
      <div style={{
        position: 'relative', zIndex: 2,
        fontFamily: T.fSans, fontSize: 10, fontWeight: 500,
        letterSpacing: 1.8, textTransform: 'uppercase', color: T.inkSoft,
      }}>Earned time</div>

      {/* arch + candle stack */}
      <div style={{
        position: 'relative',
        marginTop: 10,
        width: ARCH_W, height: ARCH_H,
      }}>
        {/* the arch itself — tall pill cut top */}
        <div aria-hidden style={{
          position: 'absolute', inset: 0,
          borderTopLeftRadius: ARCH_W / 2,
          borderTopRightRadius: ARCH_W / 2,
          background: `linear-gradient(180deg, #2A1B0D 0%, #1A1208 55%, #0E0905 100%)`,
          boxShadow: 'inset 0 12px 30px rgba(248,169,59,0.10), 0 6px 22px rgba(0,0,0,0.18)',
        }} />
        {/* warm glow inside the arch */}
        <div aria-hidden style={{
          position: 'absolute',
          left: '50%', top: '55%',
          width: ARCH_W * 1.3, height: ARCH_W * 1.3,
          transform: 'translate(-50%, -50%)',
          borderRadius: '50%', pointerEvents: 'none',
          background: 'radial-gradient(circle, rgba(248,169,59,0.65) 0%, rgba(248,169,59,0.18) 35%, rgba(248,169,59,0) 65%)',
          opacity: 0.10 + halo * 0.85,
          transition: isHolding ? 'opacity 60ms linear' : 'opacity 260ms ease-out',
          filter: `blur(${3 + halo * 4}px)`,
        }} />
        {/* the candle inside */}
        <div style={{
          position: 'absolute', left: 0, right: 0, bottom: 12,
          display: 'flex', justifyContent: 'center',
        }}>
          <Candle size={CANDLE} lit={flameProgress > 0.02} flameProgress={flameProgress} glow={flameProgress > 0.6} sway />
        </div>
      </div>

      {/* mantel hairline */}
      <div aria-hidden style={{
        marginTop: -2, height: 2, width: ARCH_W + 60,
        background: 'linear-gradient(90deg, rgba(28,28,26,0) 0%, rgba(28,28,26,0.35) 50%, rgba(28,28,26,0) 100%)',
      }} />

      {/* numerals on the mantel */}
      <div style={{
        marginTop: 10,
        display: 'flex', alignItems: 'baseline', gap: 8,
      }}>
        <div style={{
          fontFamily: T.fSans, fontSize: 64, lineHeight: '64px',
          color: T.ink, fontWeight: 600, letterSpacing: -2.5,
          fontVariantNumeric: 'tabular-nums',
          transform: isHolding ? 'scale(1.015)' : 'scale(1)',
          transformOrigin: 'center bottom',
          transition: 'transform 180ms ease-out',
        }}>{displayMinutes}</div>
        <div style={{
          fontFamily: T.fSans, fontSize: 14, color: T.inkMid, paddingBottom: 4,
        }}>min</div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// useHold — shared press-and-hold mechanic. Exposes live progress
// to the parent so the candle (and number) can react in real time.
// ─────────────────────────────────────────────────────────────
const HOLD_MIN_MS = 600;
const HOLD_MAX_MS = 1400;
const CAP_MIN = 30;

function holdMsFor(totalMs) {
  const totalMin = totalMs / 60_000;
  const t = Math.min(1, Math.max(0, (totalMin - 1) / (CAP_MIN - 1)));
  return HOLD_MIN_MS + t * (HOLD_MAX_MS - HOLD_MIN_MS);
}

function useHold({ totalMs, onProgress, onComplete }) {
  const [holding, setHolding] = React.useState(false);
  const rafRef = React.useRef(0);
  const doneRef = React.useRef(false);
  const progressRef = React.useRef(0);

  React.useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const setP = (p) => { progressRef.current = p; onProgress && onProgress(p); };

  const start = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (totalMs <= 0 || doneRef.current) return;
    setHolding(true);
    const duration = holdMsFor(totalMs);
    const begin = performance.now() - (progressRef.current * duration);
    const tick = (now) => {
      const t = Math.min(1, (now - begin) / duration);
      setP(t);
      if (t >= 1) {
        doneRef.current = true;
        setHolding(false);
        setTimeout(() => {
          onComplete && onComplete();
          setTimeout(() => {
            doneRef.current = false;
            setP(0);
          }, 800);
        }, 120);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const end = () => {
    if (doneRef.current) return;
    cancelAnimationFrame(rafRef.current);
    setHolding(false);
    // ease progress back to 0
    const from = progressRef.current;
    const t0 = performance.now();
    const snap = (now) => {
      const u = Math.min(1, (now - t0) / 220);
      const eased = 1 - Math.pow(1 - u, 2);
      const p = from * (1 - eased);
      setP(p);
      if (u < 1) rafRef.current = requestAnimationFrame(snap);
    };
    rafRef.current = requestAnimationFrame(snap);
  };

  const bind = {
    onMouseDown: start, onTouchStart: start,
    onMouseUp: end, onMouseLeave: end,
    onTouchEnd: end, onTouchCancel: end,
    onContextMenu: (e) => e.preventDefault(),
    style: { userSelect: 'none', WebkitUserSelect: 'none', touchAction: 'none' },
  };

  return { holding, bind };
}

// ─────────────────────────────────────────────────────────────
// HoldButton — claim trigger. Comes in a few styles. All use useHold.
// The PRIMARY feedback is the candle above, so these buttons are
// quieter than the original green slab.
// ─────────────────────────────────────────────────────────────
function HoldButton({ unclaimedMs, holdProgress, onProgress, onComplete, style = 'pill', isReady, postClaim }) {
  const { holding, bind } = useHold({
    totalMs: unclaimedMs, onProgress, onComplete,
  });
  const totalMin = Math.floor(unclaimedMs / 60_000);

  if (style === 'minimal') {
    return (
      <div {...bind} style={{
        ...bind.style,
        position: 'relative', overflow: 'hidden',
        padding: '16px 22px', borderRadius: 16,
        background: 'rgba(248,169,59,0.08)',
        border: '1px solid rgba(248,169,59,0.32)',
        cursor: unclaimedMs > 0 ? 'pointer' : 'default',
        textAlign: 'center',
      }}>
        <div style={{
          position: 'absolute', inset: 0, width: `${holdProgress * 100}%`,
          background: 'linear-gradient(90deg, rgba(248,169,59,0.18), rgba(242,141,28,0.32))',
          transition: holding ? 'none' : 'width 220ms ease-out',
        }} />
        <div style={{ position: 'relative' }}>
          <div style={{
            fontFamily: T.fSans, fontSize: 14, fontWeight: 500, color: T.ink,
          }}>{postClaim
            ? 'Claimed — keep earning'
            : `Press & hold to feed the flame · +${totalMin} min`}</div>
          <div style={{
            fontFamily: T.fSans, fontSize: 10, fontWeight: 500,
            letterSpacing: 1.2, textTransform: 'uppercase', color: T.inkSoft,
            marginTop: 4,
          }}>{holding ? 'Keep holding' : postClaim ? '· · ·' : 'Watch the candle grow'}</div>
        </div>
      </div>
    );
  }

  if (style === 'ghost') {
    return (
      <div {...bind} style={{
        ...bind.style,
        position: 'relative', overflow: 'hidden',
        padding: '14px 18px', borderRadius: 14,
        background: T.bgCard, border: `1px dashed ${T.lineDim}`,
        cursor: unclaimedMs > 0 ? 'pointer' : 'default',
        display: 'flex', alignItems: 'center', gap: 14,
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 18,
          background: holding ? 'rgba(248,169,59,0.95)' : 'rgba(248,169,59,0.75)',
          color: '#1A1814', flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: `0 0 ${6 + holdProgress * 14}px rgba(248,169,59,${0.3 + holdProgress * 0.6})`,
          transition: 'box-shadow 60ms linear',
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M12 2C10.5 5 8 7 8 11a4 4 0 008 0c0-3-1.5-5-2.5-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M9.5 16 a2.5 2.5 0 105 0 c0-1.5-2.5-2.5-2.5-4 0 1.5-2.5 2.5-2.5 4z" fill="currentColor"/>
          </svg>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{
            fontFamily: T.fSans, fontSize: 14, fontWeight: 500, color: T.ink,
          }}>{postClaim ? 'Claimed.' : `+${totalMin} min ready`}</div>
          <div style={{
            fontFamily: T.fSans, fontSize: 12, color: T.inkMid, marginTop: 2,
          }}>{postClaim
            ? 'Keep using productive apps to keep the flame alive.'
            : holding ? 'Keep holding — the flame is growing' : 'Press & hold to feed the flame'}</div>
        </div>
        <div style={{
          width: 44, height: 4, borderRadius: 2, background: T.lineSoft,
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute', inset: 0, width: `${holdProgress * 100}%`,
            background: '#F8A93B',
            transition: holding ? 'none' : 'width 220ms ease-out',
          }} />
        </div>
      </div>
    );
  }

  // ── DISC ─────────────────────────────────────────────────────
  // Circular hold button with an animated progress ring. The disc
  // itself glows hot when held — like striking a match.
  if (style === 'disc') {
    const R = 46;            // ring radius (svg coords 0..100)
    const C = 2 * Math.PI * R;
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
        paddingTop: 6,
      }}>
        <div {...bind} style={{
          ...bind.style,
          position: 'relative', width: 96, height: 96,
          cursor: unclaimedMs > 0 ? 'pointer' : 'default',
        }}>
          <svg viewBox="0 0 100 100" width={96} height={96}
               style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}>
            <circle cx={50} cy={50} r={R} fill="none" stroke="rgba(28,28,26,0.10)" strokeWidth={4}/>
            {!postClaim && (
              <circle cx={50} cy={50} r={R} fill="none"
                      stroke="#F8A93B" strokeWidth={4}
                      strokeDasharray={C}
                      strokeDashoffset={C * (1 - holdProgress)}
                      strokeLinecap="round"
                      style={{
                        transition: holding ? 'none' : 'stroke-dashoffset 220ms ease-out',
                        filter: 'drop-shadow(0 0 6px rgba(248,169,59,0.55))',
                      }}/>
            )}
          </svg>
          <div aria-hidden style={{
            position: 'absolute', inset: 10, borderRadius: '50%',
            background: holding
              ? 'radial-gradient(circle, #FFD37A 0%, #F39C1C 60%, #C8650A 100%)'
              : postClaim ? T.bgCard
                          : 'radial-gradient(circle, #2A1F12 0%, #14110D 100%)',
            boxShadow: holding
              ? '0 0 28px rgba(248,169,59,0.70), inset 0 0 10px rgba(255,221,160,0.6)'
              : '0 4px 14px rgba(0,0,0,0.20)',
            transition: 'background 200ms, box-shadow 200ms',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: holding ? '#1A1814' : '#F8A93B',
          }}>
            <svg width="30" height="32" viewBox="0 0 24 26" fill="currentColor">
              <path d="M12 1.5c-1.6 3.3-4 5.4-4 9.2 a4 4 0 008 0c0-2.6-1-4.6-2.2-7 0 3-1.4 4.2-1.8 6.2-0.2-1.5-0.3-3.2 0-8.4z"/>
            </svg>
          </div>
        </div>
        <div style={{
          fontFamily: T.fSans, fontSize: 11, fontWeight: 500,
          letterSpacing: 1.8, textTransform: 'uppercase', color: T.inkSoft,
        }}>{postClaim
          ? '✓ Claimed'
          : holding ? 'Keep holding' : `Hold · +${totalMin} min`}</div>
      </div>
    );
  }

  // ── WAX ──────────────────────────────────────────────────────
  // Frosted-glass pill; warm wax bleeds in from the left as you hold,
  // a tiny flame icon rides at the leading edge of the drip.
  if (style === 'wax') {
    return (
      <div {...bind} style={{
        ...bind.style,
        position: 'relative', overflow: 'hidden',
        minHeight: 60, borderRadius: 100,
        paddingLeft: 26, paddingRight: 22,
        background: postClaim ? T.bgCard : 'rgba(255,250,240,0.7)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: postClaim ? `1px solid ${T.lineDim}` : '1px solid rgba(248,169,59,0.40)',
        cursor: unclaimedMs > 0 ? 'pointer' : 'default',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: holding
          ? '0 8px 24px rgba(248,169,59,0.30), inset 0 0 0 1px rgba(248,169,59,0.40)'
          : '0 4px 16px rgba(248,169,59,0.18)',
        transition: 'box-shadow 200ms',
      }}>
        {/* hot wax drip fill */}
        {!postClaim && (
          <div aria-hidden style={{
            position: 'absolute', left: 0, top: 0, bottom: 0,
            width: `${holdProgress * 100}%`,
            background: 'linear-gradient(90deg, rgba(248,169,59,0.20) 0%, rgba(242,141,28,0.55) 70%, #E07F08 100%)',
            transition: holding ? 'none' : 'width 220ms ease-out',
            borderRadius: 100,
          }} />
        )}
        {/* leading-edge flame riding the drip */}
        {!postClaim && holdProgress > 0.04 && (
          <div aria-hidden style={{
            position: 'absolute',
            left: `calc(${holdProgress * 100}% - 9px)`,
            top: 6, bottom: 6,
            display: 'flex', alignItems: 'center',
            transition: holding ? 'none' : 'left 220ms ease-out',
          }}>
            <svg width="14" height="18" viewBox="0 0 14 18">
              <path d="M7 0.5C5 4.2 2 6 2 10.5 a5 5 0 0010 0 c0-2.6-1.2-4.6-2.4-6.8 0 3-1.6 4.4-1.8 6.4-0.4-1.6-0.4-3.2 0-9.6z" fill="#FBB840"
                    style={{ filter: 'drop-shadow(0 0 4px rgba(248,169,59,0.8))' }}/>
            </svg>
          </div>
        )}
        <div style={{
          position: 'relative', zIndex: 1,
          fontFamily: T.fSans, fontSize: 14, fontWeight: 500,
          color: postClaim ? T.ink : (holdProgress > 0.5 ? '#FAF5EB' : T.ink),
          letterSpacing: 0.2, textAlign: 'center',
          transition: 'color 240ms',
        }}>{postClaim
          ? 'Sealed — keep the flame alive'
          : holding ? 'Keep holding…' : `Hold to seal · +${totalMin} min`}</div>
      </div>
    );
  }

  // ── STAMP ────────────────────────────────────────────────────
  // Wax-seal style: double-bordered rectangle, serif numeral,
  // warm wax flood that bleeds inward from the border as you hold.
  if (style === 'stamp') {
    const SEAL = '#6B4423';
    const SEAL_WARM = '#C04B2A';
    return (
      <div {...bind} style={{
        ...bind.style,
        position: 'relative', overflow: 'hidden',
        minHeight: 80, borderRadius: 12,
        background: '#FAF5EB',
        cursor: unclaimedMs > 0 ? 'pointer' : 'default',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: holding
          ? `0 0 0 4px rgba(192,75,42,0.18), inset 0 0 0 2px ${SEAL_WARM}, inset 0 0 0 4px #FAF5EB, inset 0 0 0 6px ${SEAL_WARM}`
          : `inset 0 0 0 2px ${SEAL}, inset 0 0 0 4px #FAF5EB, inset 0 0 0 5px ${SEAL}, 0 4px 14px rgba(107,68,35,0.18)`,
        transition: 'box-shadow 200ms',
      }}>
        {/* hot wax bleeding in from the left */}
        {!postClaim && (
          <div aria-hidden style={{
            position: 'absolute', left: 6, top: 6, bottom: 6,
            width: `calc(${holdProgress * 100}% - 12px)`,
            background: 'linear-gradient(90deg, rgba(192,75,42,0.18) 0%, rgba(192,75,42,0.38) 100%)',
            transition: holding ? 'none' : 'width 220ms ease-out',
            borderRadius: 6,
          }} />
        )}
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <div style={{
            fontFamily: T.fSans, fontSize: 24, lineHeight: '24px',
            color: holding ? SEAL_WARM : SEAL, fontWeight: 600, letterSpacing: -0.5,
            fontVariantNumeric: 'tabular-nums',
            transition: 'color 200ms',
          }}>{postClaim ? '✓ sealed' : `+${totalMin} min`}</div>
          <div style={{
            fontFamily: T.fSans, fontSize: 9, fontWeight: 600,
            letterSpacing: 2.2, textTransform: 'uppercase',
            color: holding ? SEAL_WARM : SEAL, marginTop: 4,
            transition: 'color 200ms',
          }}>{postClaim ? '· · ·' : holding ? 'Pressing…' : 'Press to seal'}</div>
        </div>
      </div>
    );
  }

  // default: warm capsule with a flame dot + bottom progress underline
  return (
    <div {...bind} style={{
      ...bind.style,
      position: 'relative', overflow: 'hidden',
      minHeight: 60, borderRadius: 100,
      paddingLeft: 22, paddingRight: 22,
      background: postClaim ? T.bgCard : 'linear-gradient(180deg, #2A1F12 0%, #14110D 100%)',
      border: postClaim ? `1px solid ${T.lineDim}` : '1px solid rgba(248,169,59,0.30)',
      cursor: unclaimedMs > 0 ? 'pointer' : 'default',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: holding
        ? '0 0 0 6px rgba(248,169,59,0.16), 0 8px 22px rgba(0,0,0,0.22)'
        : '0 4px 18px rgba(0,0,0,0.14)',
      transition: 'box-shadow 200ms ease-out',
    }}>
      {/* warm wash that fills the pill as you hold */}
      {!postClaim && (
        <div aria-hidden style={{
          position: 'absolute', left: 0, top: 0, bottom: 0,
          width: `${holdProgress * 100}%`,
          background: 'linear-gradient(90deg, rgba(248,169,59,0.10) 0%, rgba(242,141,28,0.55) 100%)',
          transition: holding ? 'none' : 'width 220ms ease-out',
        }} />
      )}
      {/* glowing flame underline */}
      {!postClaim && (
        <div aria-hidden style={{
          position: 'absolute', left: 0, bottom: 0,
          height: 2, width: `${holdProgress * 100}%`,
          background: 'linear-gradient(90deg, #FBB840, #F39C1C)',
          boxShadow: '0 0 8px rgba(248,169,59,0.7)',
          transition: holding ? 'none' : 'width 220ms ease-out',
        }} />
      )}

      {/* glowing flame dot — primary affordance */}
      {!postClaim && (
        <div aria-hidden style={{
          position: 'relative', zIndex: 1,
          width: 10, height: 10, marginRight: 12,
          borderRadius: '50%',
          background: holding ? '#FFD37A' : '#F8A93B',
          boxShadow: `0 0 ${holding ? 14 : 6}px rgba(248,169,59,${0.5 + holdProgress * 0.5})`,
          transition: 'box-shadow 100ms linear, background 200ms',
        }} />
      )}

      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
        <div style={{
          fontFamily: T.fSans, fontSize: 14, fontWeight: 500,
          color: postClaim ? T.ink : '#FAF5EB',
          letterSpacing: 0.2,
        }}>{postClaim
          ? 'Claimed — keep the flame alive'
          : holding ? 'Keep holding…' : `Hold to feed · +${totalMin} min`}</div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Mock data — same shape as the live store, frozen for the mock
// ─────────────────────────────────────────────────────────────
function formatHM(ms) {
  const total = Math.max(0, Math.floor(ms / 60_000));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h <= 0) return `${m}m`;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

const MOCK = {
  todayBankedMs: 73 * 60_000,
  // All-time productive minutes the user has accumulated. Shown in the
  // top stat strip as "TOTAL" — gives a sense of long-arc progress.
  totalBankedMs: (47 * 60 + 22) * 60_000,
  creditMs: 8 * 60_000,        // starts in "Catching" state
  unclaimedMs: 12 * 60_000,    // hold pushes it into "Steady"
  ratio: 1.2,
  earning: [
    { key: 'kindle', name: 'Kindle',   detail: 'Active · banking 1.2×', active: true },
    { key: 'duo',    name: 'Duolingo', detail: '34m today',             active: false },
    { key: 'nyt',    name: 'NYTimes',  detail: '12m today',             active: false },
  ],
  costs: [
    { key: 'tt', name: 'TikTok',      detail: '18m today' },
    { key: 'ig', name: 'Instagram',   detail: '6m today' },
    { key: 'yt', name: 'youtube.com', detail: 'Costs your balance to open' },
  ],
};

// ─────────────────────────────────────────────────────────────
// HomeScreen
// ─────────────────────────────────────────────────────────────
function HomeScreen({
  startingCreditMs = MOCK.creditMs,
  unclaimedMsOverride,
  buttonStyle = 'pill',
  heroVariant = 'altar',
}) {
  const [credit, setCredit] = React.useState(startingCreditMs);
  const [unclaimed, setUnclaimed] = React.useState(
    unclaimedMsOverride ?? MOCK.unclaimedMs,
  );
  const [holdProgress, setHoldProgress] = React.useState(0);
  const [postClaim, setPostClaim] = React.useState(false);

  const currentMin = Math.floor(credit / 60_000);
  const addMin = Math.floor(unclaimed / 60_000);
  // Live values DURING hold — number counts up, flame grows toward target state
  const displayMin = currentMin + Math.round(addMin * holdProgress);
  const flameProgress = flameFor(displayMin);
  const state = flameStateFor(displayMin);

  const onComplete = () => {
    setCredit((c) => c + unclaimed);
    setUnclaimed(0);
    setHoldProgress(0);
    setPostClaim(true);
    // Allow replay
    setTimeout(() => {
      setPostClaim(false);
      setUnclaimed(unclaimedMsOverride ?? MOCK.unclaimedMs);
    }, 1800);
  };

  return (
    <div style={{
      flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column',
      background: T.bgCream,
    }}>
      <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: '8px 28px 24px' }}>
        {/* Top row: stat strip + gear (untouched) */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8,
        }}>
          <div style={{ display: 'flex', alignItems: 'stretch' }}>
            <Stat label="today" value={formatHM(MOCK.todayBankedMs)} />
            <div style={{ width: 1, background: T.inkFaint, opacity: 0.5, margin: '0 14px' }} />
            <Stat label="total" value={formatHM(MOCK.totalBankedMs)} />
          </div>
          <GearButton />
        </div>

        {/* Candle hero (variant chosen via heroVariant prop) */}
        <div style={{ marginTop: 14 }}>
          <CandleHero
            variant={heroVariant}
            minutes={currentMin}
            ratio={MOCK.ratio}
            displayMinutes={displayMin}
            flameProgress={flameProgress}
            state={state}
            isHolding={holdProgress > 0 && holdProgress < 1}
          />
        </div>

        {/* Hold button — directly under the hero so they read as one unit */}
        <div style={{ marginTop: 12 }}>
          <HoldButton
            unclaimedMs={postClaim ? 0 : unclaimed}
            holdProgress={holdProgress}
            onProgress={setHoldProgress}
            onComplete={onComplete}
            style={buttonStyle}
            postClaim={postClaim}
          />
        </div>

        {/* Earning now (untouched) */}
        <div style={{ marginTop: 28 }}>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6,
          }}>
            <SectionLabel>Earning now</SectionLabel>
            <span style={{ fontFamily: T.fSans, fontSize: 10, color: T.inkFaint }}>
              {MOCK.earning.length}
            </span>
          </div>
          {MOCK.earning.map((item, i) => (
            <React.Fragment key={item.key}>
              {i > 0 && <Divider />}
              <AppRow
                name={item.name}
                detail={item.detail}
                ring="green"
                rightSlot={item.active ? <Badge variant="earning">Earning</Badge> : null}
              />
            </React.Fragment>
          ))}
        </div>

        {/* Costs to open (untouched) */}
        <div style={{ marginTop: 22 }}>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6,
          }}>
            <SectionLabel>Costs to open</SectionLabel>
            <span style={{ fontFamily: T.fSans, fontSize: 10, color: T.inkFaint }}>
              {MOCK.costs.length}
            </span>
          </div>
          {MOCK.costs.map((item, i) => (
            <React.Fragment key={item.key}>
              {i > 0 && <Divider />}
              <AppRow
                name={item.name}
                detail={item.detail}
                ring="red"
                rightSlot={<Badge variant={credit > 0 ? 'unlocked' : 'locked'}>
                  {credit > 0 ? 'Unlocked' : 'Locked'}
                </Badge>}
              />
            </React.Fragment>
          ))}
        </div>
      </div>

      <NavBar active="home" />
    </div>
  );
}

Object.assign(window, {
  HomeShellTokens: T,
  HomeScreen, CandleHero, HoldButton, useHold,
  CandleHeroDark, CandleHeroAltar, CandleHeroCathedral, CandleHeroHearth, CandleHeroPillar,
  AppRow, Badge, SectionLabel, GearButton, NavBar, IconBubble, Divider, Stat,
  MOCK, formatHM, flameFor, flameStateFor,
});
