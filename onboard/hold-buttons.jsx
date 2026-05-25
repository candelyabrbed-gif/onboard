// hold-buttons.jsx — registry of "press and hold to claim" CTA variants.
//
// All variants receive the same props from HoldButton in home-shell.jsx:
//   { unclaimedMs, holdProgress, holding, bind, postClaim }
//
// They share the useHold mechanic (timing/release/completion). They differ
// only in visual treatment — which is the whole point of the variant lab.
//
// The candle above the button is the primary "did it work?" feedback for
// all of them, so the buttons themselves are quieter than the old green
// slab — they're invitations to feed the flame, not the spectacle itself.

const TT = window.HomeShellTokens;

const minutesFrom = (ms) => Math.floor(ms / 60_000);
const liveClaimed = (ms, p) => Math.round(minutesFrom(ms) * p); // how many min "in" so far

// ─────────────────────────────────────────────────────────────
// A · Pill (warm gradient pill — original)
// ─────────────────────────────────────────────────────────────
function ButtonPill({ unclaimedMs, holdProgress, holding, bind, postClaim }) {
  const totalMin = minutesFrom(unclaimedMs);
  return (
    <div {...bind} style={{
      ...bind.style,
      position: 'relative', overflow: 'hidden',
      padding: '18px 22px', minHeight: 64, borderRadius: 18,
      background: postClaim ? TT.bgCard : 'linear-gradient(180deg, #2A1F12 0%, #1A1814 100%)',
      border: postClaim ? `1px solid ${TT.lineDim}` : '1px solid rgba(248,169,59,0.28)',
      cursor: unclaimedMs > 0 ? 'pointer' : 'default',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexDirection: 'column',
    }}>
      {!postClaim && (
        <div style={{
          position: 'absolute', inset: 0, width: `${holdProgress * 100}%`,
          background: 'linear-gradient(90deg, rgba(248,169,59,0.18) 0%, rgba(248,169,59,0.42) 100%)',
          transition: holding ? 'none' : 'width 220ms ease-out',
        }} />
      )}
      <div style={{ position: 'relative', textAlign: 'center' }}>
        <div style={{
          fontFamily: TT.fSans, fontSize: 15, fontWeight: 500,
          color: postClaim ? TT.ink : TT.bgCream,
        }}>{postClaim ? 'Claimed — keep the flame alive' : `Hold to feed the flame · +${totalMin} min`}</div>
        <div style={{
          fontFamily: TT.fSans, fontSize: 10, fontWeight: 500,
          color: postClaim ? TT.inkSoft : 'rgba(255,211,122,0.75)',
          marginTop: 4, letterSpacing: 1.0, textTransform: 'uppercase',
        }}>{postClaim ? '· · ·' : holding ? 'Keep holding' : 'Press and hold'}</div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// B · Minimal (subtle warm bordered card)
// ─────────────────────────────────────────────────────────────
function ButtonMinimal({ unclaimedMs, holdProgress, holding, bind, postClaim }) {
  const totalMin = minutesFrom(unclaimedMs);
  return (
    <div {...bind} style={{
      ...bind.style,
      position: 'relative', overflow: 'hidden',
      padding: '16px 22px', borderRadius: 16,
      background: 'rgba(248,169,59,0.08)',
      border: '1px solid rgba(248,169,59,0.32)',
      cursor: unclaimedMs > 0 ? 'pointer' : 'default', textAlign: 'center',
    }}>
      <div style={{
        position: 'absolute', inset: 0, width: `${holdProgress * 100}%`,
        background: 'linear-gradient(90deg, rgba(248,169,59,0.18), rgba(242,141,28,0.32))',
        transition: holding ? 'none' : 'width 220ms ease-out',
      }} />
      <div style={{ position: 'relative' }}>
        <div style={{
          fontFamily: TT.fSans, fontSize: 14, fontWeight: 500, color: TT.ink,
        }}>{postClaim ? 'Claimed — keep earning' : `Press & hold to feed the flame · +${totalMin} min`}</div>
        <div style={{
          fontFamily: TT.fSans, fontSize: 10, fontWeight: 500,
          letterSpacing: 1.2, textTransform: 'uppercase', color: TT.inkSoft, marginTop: 4,
        }}>{holding ? 'Keep holding' : postClaim ? '· · ·' : 'Watch the candle grow'}</div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// C · Ghost (dashed card with flame icon + thin progress)
// ─────────────────────────────────────────────────────────────
function ButtonGhost({ unclaimedMs, holdProgress, holding, bind, postClaim }) {
  const totalMin = minutesFrom(unclaimedMs);
  return (
    <div {...bind} style={{
      ...bind.style,
      position: 'relative', overflow: 'hidden',
      padding: '14px 18px', borderRadius: 14,
      background: TT.bgCard, border: `1px dashed ${TT.lineDim}`,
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
          fontFamily: TT.fSans, fontSize: 14, fontWeight: 500, color: TT.ink,
        }}>{postClaim ? 'Claimed.' : `+${totalMin} min ready`}</div>
        <div style={{
          fontFamily: TT.fSans, fontSize: 12, color: TT.inkMid, marginTop: 2,
        }}>{postClaim
          ? 'Keep using productive apps to keep the flame alive.'
          : holding ? 'Keep holding — the flame is growing' : 'Press & hold to feed the flame'}</div>
      </div>
      <div style={{
        width: 44, height: 4, borderRadius: 2, background: TT.lineSoft,
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', inset: 0, width: `${holdProgress * 100}%`,
          background: '#F8A93B', transition: holding ? 'none' : 'width 220ms ease-out',
        }} />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// D · Match — strike-a-match metaphor. Tilted match swipes across
// while you hold; a small flame ignites on its tip past 70%.
// ─────────────────────────────────────────────────────────────
function ButtonMatch({ unclaimedMs, holdProgress, holding, bind, postClaim }) {
  const totalMin = minutesFrom(unclaimedMs);
  const sx = -40 + holdProgress * 80; // -40px → +40px
  const tipLit = holdProgress > 0.7;
  return (
    <div {...bind} style={{
      ...bind.style,
      position: 'relative', overflow: 'hidden',
      padding: '14px 18px', borderRadius: 16, minHeight: 80,
      background: '#1A1814',
      border: '1px solid rgba(248,169,59,0.18)',
      cursor: unclaimedMs > 0 ? 'pointer' : 'default',
      display: 'flex', alignItems: 'center', gap: 16,
    }}>
      {/* Striker strip */}
      <div style={{ position: 'relative', width: 110, height: 56, flexShrink: 0 }}>
        <div aria-hidden style={{
          position: 'absolute', left: 0, right: 0, top: '50%',
          height: 16, transform: 'translateY(-50%)',
          background: 'repeating-linear-gradient(90deg, rgba(232,230,224,0.18) 0 4px, rgba(232,230,224,0.04) 4px 8px)',
          borderRadius: 8,
        }} />
        {/* Match (rotates ~15°, slides) */}
        <div aria-hidden style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: `translate(calc(-50% + ${sx}px), -50%) rotate(15deg)`,
          width: 70, height: 6, borderRadius: 3,
          background: 'linear-gradient(90deg, #F4D08C 70%, #E8A85C 100%)',
          boxShadow: holding ? '0 0 8px rgba(248,169,59,0.25)' : 'none',
          transition: holding ? 'none' : 'transform 220ms ease-out',
        }} />
        {/* Match head */}
        <div aria-hidden style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: `translate(calc(-50% + ${sx + 32}px), -50%) rotate(15deg)`,
          width: 12, height: 12, borderRadius: 6,
          background: tipLit ? '#FFD37A' : '#C04B2A',
          boxShadow: tipLit ? '0 0 14px rgba(255,211,122,0.85)' : 'none',
          transition: holding ? 'none' : 'transform 220ms ease-out, background 100ms, box-shadow 100ms',
        }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontFamily: TT.fSans, fontSize: 14, fontWeight: 500, color: TT.bgCream,
        }}>{postClaim ? 'Lit.' : `Strike to claim · +${totalMin} min`}</div>
        <div style={{
          fontFamily: TT.fSans, fontSize: 10, fontWeight: 500,
          letterSpacing: 1.0, textTransform: 'uppercase',
          color: 'rgba(255,211,122,0.75)', marginTop: 4,
        }}>{postClaim ? '· · ·' : holding ? 'Keep dragging' : 'Press & hold'}</div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// E · Ember bar — discrete embers light up one by one
// (Visual cousin of "ticks" but warmer / less geometric.)
// ─────────────────────────────────────────────────────────────
function ButtonEmbers({ unclaimedMs, holdProgress, holding, bind, postClaim }) {
  const totalMin = minutesFrom(unclaimedMs);
  const N = Math.max(1, totalMin);
  const lit = Math.round(holdProgress * N);
  return (
    <div {...bind} style={{
      ...bind.style,
      position: 'relative', overflow: 'hidden',
      padding: '14px 16px 16px', borderRadius: 16,
      background: '#1A1814',
      border: '1px solid rgba(248,169,59,0.22)',
      cursor: unclaimedMs > 0 ? 'pointer' : 'default',
    }}>
      <div style={{
        display: 'flex', alignItems: 'baseline', justifyContent: 'space-between',
        marginBottom: 10,
      }}>
        <div style={{
          fontFamily: TT.fSans, fontSize: 13, fontWeight: 500, color: TT.bgCream,
        }}>{postClaim ? 'Embers banked.' : `Hold to bank · +${totalMin} min`}</div>
        <div style={{
          fontFamily: TT.fSans, fontSize: 10, fontWeight: 500,
          letterSpacing: 1.0, textTransform: 'uppercase',
          color: 'rgba(255,211,122,0.72)',
        }}>{holding ? `${lit}/${N}` : postClaim ? '·' : 'Press & hold'}</div>
      </div>
      <div style={{ display: 'flex', gap: 4, alignItems: 'flex-end' }}>
        {Array.from({ length: N }).map((_, i) => {
          const isLit = i < lit;
          return (
            <div key={i} style={{
              flex: 1, height: isLit ? 26 : 14, borderRadius: 3,
              background: isLit
                ? 'linear-gradient(180deg, #FFD37A 0%, #F39C1C 60%, #C04B2A 100%)'
                : 'rgba(232,230,224,0.10)',
              boxShadow: isLit ? '0 0 10px rgba(248,169,59,0.55)' : 'none',
              transition: holding ? 'none' : 'height 160ms ease-out, background 160ms',
            }} />
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// F · Wax dial — radial sweep with a wax/amber fill
// ─────────────────────────────────────────────────────────────
function ButtonWaxDial({ unclaimedMs, holdProgress, holding, bind, postClaim }) {
  const totalMin = minutesFrom(unclaimedMs);
  const swept = Math.round(holdProgress * totalMin);
  const R = 28, C = 2 * Math.PI * R;
  const dash = C * holdProgress;
  return (
    <div {...bind} style={{
      ...bind.style,
      position: 'relative', overflow: 'hidden',
      padding: '14px 18px', borderRadius: 16,
      background: TT.bgCard, border: `1px solid ${TT.lineDim}`,
      cursor: unclaimedMs > 0 ? 'pointer' : 'default',
      display: 'flex', alignItems: 'center', gap: 16,
    }}>
      <div style={{ position: 'relative', width: 64, height: 64, flexShrink: 0 }}>
        <svg width="64" height="64" viewBox="0 0 64 64" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="32" cy="32" r={R} stroke={TT.lineDim} strokeWidth="3" fill="none"/>
          <circle cx="32" cy="32" r={R}
            stroke="url(#waxGrad)" strokeWidth="3" fill="none" strokeLinecap="round"
            strokeDasharray={`${dash} ${C - dash}`}
            style={{ transition: holding ? 'none' : 'stroke-dasharray 220ms ease-out' }}
          />
          <defs>
            <linearGradient id="waxGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFD37A"/>
              <stop offset="100%" stopColor="#E8740C"/>
            </linearGradient>
          </defs>
        </svg>
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: TT.fSerif, fontSize: 20, color: TT.ink,
        }}>{swept}</div>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontFamily: TT.fSans, fontSize: 14, fontWeight: 500, color: TT.ink,
        }}>{postClaim ? 'Claimed.' : `Hold to claim · +${totalMin} min`}</div>
        <div style={{
          fontFamily: TT.fSans, fontSize: 12, color: TT.inkMid, marginTop: 2,
        }}>{postClaim
          ? 'Candle is fed.'
          : holding ? 'Sweeping in…' : 'One sweep around the dial banks all of them.'}</div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// G · Wick handle — pull a wick down, lighting it as you go.
// A vertical handle on the right; hold lowers it & a wick fills.
// ─────────────────────────────────────────────────────────────
function ButtonWickHandle({ unclaimedMs, holdProgress, holding, bind, postClaim }) {
  const totalMin = minutesFrom(unclaimedMs);
  return (
    <div {...bind} style={{
      ...bind.style,
      position: 'relative', overflow: 'hidden',
      padding: '14px 18px', borderRadius: 16, minHeight: 80,
      background: '#1A1814',
      border: '1px solid rgba(248,169,59,0.22)',
      cursor: unclaimedMs > 0 ? 'pointer' : 'default',
      display: 'flex', alignItems: 'center', gap: 16,
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontFamily: TT.fSans, fontSize: 14, fontWeight: 500, color: TT.bgCream,
        }}>{postClaim ? 'Wick is lit.' : `Pull the wick · +${totalMin} min`}</div>
        <div style={{
          fontFamily: TT.fSans, fontSize: 10, fontWeight: 500,
          letterSpacing: 1.0, textTransform: 'uppercase',
          color: 'rgba(255,211,122,0.72)', marginTop: 4,
        }}>{postClaim ? '· · ·' : holding ? 'Hold steady' : 'Press & hold'}</div>
      </div>
      {/* Track + handle */}
      <div style={{
        position: 'relative', width: 26, height: 56, borderRadius: 13,
        background: 'rgba(232,230,224,0.08)',
        border: '1px solid rgba(232,230,224,0.16)',
        flexShrink: 0,
      }}>
        {/* Wick fill (top down) */}
        <div aria-hidden style={{
          position: 'absolute', top: 4, left: 11, width: 4,
          height: 4 + holdProgress * 44, borderRadius: 2,
          background: holdProgress > 0.05
            ? 'linear-gradient(180deg, #FFD37A 0%, #F39C1C 70%, #C04B2A 100%)'
            : 'rgba(232,230,224,0.18)',
          boxShadow: holdProgress > 0.1 ? '0 0 10px rgba(248,169,59,0.65)' : 'none',
          transition: holding ? 'none' : 'height 220ms ease-out',
        }} />
        {/* Handle dot */}
        <div aria-hidden style={{
          position: 'absolute', left: 4, top: 4 + holdProgress * 38,
          width: 18, height: 14, borderRadius: 7,
          background: holding ? '#FFD37A' : '#F4D08C',
          boxShadow: '0 1px 3px rgba(0,0,0,0.5)',
          transition: holding ? 'none' : 'top 220ms ease-out',
        }} />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// H · Inline whisper — bare minimum. Tiny text + underline that fills.
// For very confident UI: the candle does all the heavy lifting.
// ─────────────────────────────────────────────────────────────
function ButtonWhisper({ unclaimedMs, holdProgress, holding, bind, postClaim }) {
  const totalMin = minutesFrom(unclaimedMs);
  const live = liveClaimed(unclaimedMs, holdProgress);
  return (
    <div {...bind} style={{
      ...bind.style,
      position: 'relative', textAlign: 'center', padding: '10px 0',
      cursor: unclaimedMs > 0 ? 'pointer' : 'default',
    }}>
      <div style={{
        fontFamily: TT.fSans, fontSize: 13, fontWeight: 500,
        color: postClaim ? TT.inkMid : TT.ink,
        letterSpacing: 0.2,
      }}>
        {postClaim
          ? '— claimed —'
          : holding
            ? <>banking <span style={{ color: '#C95D14' }}>{live}</span> of {totalMin} min</>
            : <>press & hold to bank <span style={{ color: '#C95D14' }}>{totalMin} min</span></>}
      </div>
      {/* Animated underline */}
      <div style={{
        margin: '8px auto 0', width: 120, height: 2,
        background: TT.lineDim, borderRadius: 1, position: 'relative', overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', inset: 0, width: `${holdProgress * 100}%`,
          background: 'linear-gradient(90deg, #F8A93B, #C04B2A)',
          transition: holding ? 'none' : 'width 220ms ease-out',
        }} />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// I · Orb — a single tappable glowing orb in the center.
// Smallest target, biggest theater.
// ─────────────────────────────────────────────────────────────
function ButtonOrb({ unclaimedMs, holdProgress, holding, bind, postClaim }) {
  const totalMin = minutesFrom(unclaimedMs);
  const live = liveClaimed(unclaimedMs, holdProgress);
  const glow = 6 + holdProgress * 38;
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      gap: 16, padding: '6px 4px',
    }}>
      <div style={{
        fontFamily: TT.fSans, fontSize: 12, color: TT.inkMid, lineHeight: '18px',
      }}>
        <div style={{
          fontFamily: TT.fSans, fontSize: 14, fontWeight: 500, color: TT.ink,
        }}>{postClaim ? 'Banked.' : `+${totalMin} min ready`}</div>
        {postClaim ? 'Candle is fed.' : holding ? `banking ${live}…` : 'Press & hold the orb'}
      </div>
      <div {...bind} aria-label="Hold to claim" style={{
        ...bind.style,
        position: 'relative', width: 72, height: 72, borderRadius: 36,
        background: 'radial-gradient(circle at 35% 35%, #FFE6A6 0%, #F8A93B 55%, #C04B2A 100%)',
        boxShadow: `0 0 ${glow}px rgba(248,169,59,${0.35 + holdProgress * 0.5})`,
        cursor: unclaimedMs > 0 ? 'pointer' : 'default',
        transform: holding ? 'scale(0.94)' : 'scale(1)',
        transition: holding ? 'none' : 'transform 220ms ease-out, box-shadow 220ms',
      }}>
        {/* Progress ring around the orb */}
        <svg width="84" height="84" viewBox="0 0 84 84" style={{
          position: 'absolute', left: -6, top: -6, pointerEvents: 'none',
          transform: 'rotate(-90deg)',
        }}>
          <circle cx="42" cy="42" r="38" stroke="rgba(0,0,0,0.10)" strokeWidth="2" fill="none"/>
          <circle cx="42" cy="42" r="38"
            stroke="#1A1814" strokeWidth="2" fill="none" strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 38 * holdProgress} ${2 * Math.PI * 38}`}
            style={{ transition: holding ? 'none' : 'stroke-dasharray 220ms ease-out' }}
          />
        </svg>
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: TT.fSerif, fontSize: 22, color: '#1A1814',
          fontWeight: 500,
        }}>{holding ? live : totalMin}</div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// J · Twin (split) — left ghost ‘not now’, right warm CTA.
// Both visible; only the right side is press-and-hold.
// ─────────────────────────────────────────────────────────────
function ButtonTwin({ unclaimedMs, holdProgress, holding, bind, postClaim }) {
  const totalMin = minutesFrom(unclaimedMs);
  return (
    <div style={{
      display: 'flex', gap: 10, alignItems: 'stretch',
    }}>
      <button style={{
        flex: '0 0 auto', padding: '14px 18px', borderRadius: 14,
        background: TT.bgCard, border: `1px solid ${TT.lineDim}`,
        fontFamily: TT.fSans, fontSize: 13, color: TT.inkMid, cursor: 'pointer',
      }}>Not now</button>
      <div {...bind} style={{
        ...bind.style,
        flex: 1, position: 'relative', overflow: 'hidden',
        padding: '14px 18px', borderRadius: 14, minHeight: 50,
        background: 'linear-gradient(180deg, #2A1F12 0%, #1A1814 100%)',
        border: '1px solid rgba(248,169,59,0.32)',
        cursor: unclaimedMs > 0 ? 'pointer' : 'default',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{
          position: 'absolute', inset: 0, width: `${holdProgress * 100}%`,
          background: 'linear-gradient(90deg, rgba(248,169,59,0.22) 0%, rgba(248,169,59,0.5) 100%)',
          transition: holding ? 'none' : 'width 220ms ease-out',
        }} />
        <div style={{ position: 'relative', textAlign: 'center' }}>
          <div style={{
            fontFamily: TT.fSans, fontSize: 14, fontWeight: 500, color: TT.bgCream,
          }}>{postClaim ? 'Banked.' : `Hold · +${totalMin} min`}</div>
          <div style={{
            fontFamily: TT.fSans, fontSize: 10, fontWeight: 500,
            color: 'rgba(255,211,122,0.75)',
            marginTop: 2, letterSpacing: 1.0, textTransform: 'uppercase',
          }}>{postClaim ? '· · ·' : holding ? 'Keep holding' : 'Press & hold'}</div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Registry — order is what appears in the picker
// ─────────────────────────────────────────────────────────────
const HOLD_BUTTON_VARIANTS = [
  { id: 'pill',     name: 'A · Pill',       subtitle: 'Warm gradient pill (default)',           C: ButtonPill },
  { id: 'minimal',  name: 'B · Minimal',    subtitle: 'Subtle warm card',                       C: ButtonMinimal },
  { id: 'ghost',    name: 'C · Ghost',      subtitle: 'Dashed card · flame icon · thin meter',  C: ButtonGhost },
  { id: 'match',    name: 'D · Match',      subtitle: 'Strike a match across a striker strip',  C: ButtonMatch },
  { id: 'embers',   name: 'E · Embers',     subtitle: 'Per-minute embers light up one by one',  C: ButtonEmbers },
  { id: 'wax-dial', name: 'F · Wax dial',   subtitle: 'Radial sweep with amber fill',           C: ButtonWaxDial },
  { id: 'wick',     name: 'G · Wick',       subtitle: 'Pull a vertical wick down',              C: ButtonWickHandle },
  { id: 'whisper',  name: 'H · Whisper',    subtitle: 'Inline text · underline fills',          C: ButtonWhisper },
  { id: 'orb',      name: 'I · Orb',        subtitle: 'Single glowing orb · live count',        C: ButtonOrb },
  { id: 'twin',     name: 'J · Twin',       subtitle: 'Split: not-now ghost + warm hold',       C: ButtonTwin },
];

Object.assign(window, {
  HOLD_BUTTON_VARIANTS,
  ButtonPill, ButtonMinimal, ButtonGhost, ButtonMatch, ButtonEmbers,
  ButtonWaxDial, ButtonWickHandle, ButtonWhisper, ButtonOrb, ButtonTwin,
});
