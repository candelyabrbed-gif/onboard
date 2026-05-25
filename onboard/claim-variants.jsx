// claim-variants.jsx — Six press-and-hold "claim earned time" UIs.
//
// All variants share a single useHold() hook so timing/release semantics
// are consistent. The hold duration scales with the amount being claimed
// (same curve as the live ClaimButton.tsx: 500ms for 1 min → 1200ms for
// 30+ min) so a small grant doesn't punish, a big one feels deliberate.
//
// Variants differ in WHERE the hold-target lives, WHAT fills, and HOW the
// "amount" is communicated:
//
//  00 · Bar      — control. Horizontal pill below the card. (Faithful port.)
//  01 · Vessel   — inset. The whole balance card fills like a glass; the
//                  number counts up live. Strongest metaphor.
//  02 · Digit    — inset. The big number IS the button; it fills cream-
//                  from-bottom. No extra UI. Most minimal.
//  03 · Candle   — below. A candle tips; light pours into a basin. Brand-
//                  native (the candle is the through-line of the product).
//  04 · Dial     — below. A clock face sweeps from 0 to the unclaimed
//                  count. Tightest tie to "minutes".
//  05 · Ticks    — below. Discrete per-minute ticks light up in sequence.
//                  Opens the door to *partial* claims (release any time).

const TT = window.HomeShellTokens;

// ─────────────────────────────────────────────────────────────
// Hold core
// ─────────────────────────────────────────────────────────────
const HOLD_MIN_MS = 500;
const HOLD_MAX_MS = 1200;
const CAP_MIN = 30;

function holdMsFor(totalMs) {
  const totalMin = totalMs / 60_000;
  const t = Math.min(1, Math.max(0, (totalMin - 1) / (CAP_MIN - 1)));
  return HOLD_MIN_MS + t * (HOLD_MAX_MS - HOLD_MIN_MS);
}

/**
 * useHold(totalMs, onComplete) → { progress, holding, bind }
 * - progress: 0..1, advances via rAF while pressed
 * - bind: props you spread onto the pressable element
 */
function useHold(totalMs, onComplete) {
  const [progress, setProgress] = React.useState(0);
  const [holding, setHolding] = React.useState(false);
  const rafRef = React.useRef(0);
  const startRef = React.useRef(0);
  const heldRef  = React.useRef(0); // progress at last release, for snap-back
  const doneRef  = React.useRef(false);

  React.useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const start = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (totalMs <= 0 || doneRef.current) return;
    setHolding(true);
    const duration = holdMsFor(totalMs);
    const begin = performance.now() - (heldRef.current * duration);
    startRef.current = begin;
    const tick = (now) => {
      const t = Math.min(1, (now - startRef.current) / duration);
      setProgress(t);
      if (t >= 1) {
        doneRef.current = true;
        setHolding(false);
        // small linger so the fill is visible at 100% before fade
        setTimeout(() => {
          onComplete && onComplete();
          // reset for the next claim cycle
          setTimeout(() => {
            doneRef.current = false;
            heldRef.current = 0;
            setProgress(0);
          }, 600);
        }, 80);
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
    // snap back to 0 over ~180ms
    const from = progress;
    heldRef.current = 0;
    const t0 = performance.now();
    const snap = (now) => {
      const u = Math.min(1, (now - t0) / 180);
      const eased = 1 - Math.pow(1 - u, 2);
      const next = from * (1 - eased);
      setProgress(next);
      if (u < 1) rafRef.current = requestAnimationFrame(snap);
    };
    rafRef.current = requestAnimationFrame(snap);
  };

  const bind = {
    onMouseDown:   start,
    onTouchStart:  start,
    onMouseUp:     end,
    onMouseLeave:  end,
    onTouchEnd:    end,
    onTouchCancel: end,
    onContextMenu: (e) => e.preventDefault(),
    style: { userSelect: 'none', WebkitUserSelect: 'none', touchAction: 'none' },
  };

  return { progress, holding, bind, isDone: doneRef.current };
}

// ─────────────────────────────────────────────────────────────
// 00 · Bar — control. Mirrors src/components/ClaimButton.tsx
// ─────────────────────────────────────────────────────────────
function ClaimBar({ unclaimedMs, onComplete }) {
  const { progress, holding, bind } = useHold(unclaimedMs, onComplete);
  const totalMin = Math.floor(unclaimedMs / 60_000);
  return (
    <div
      {...bind}
      style={{
        ...bind.style,
        position: 'relative', overflow: 'hidden',
        background: TT.accentGreen, borderRadius: 20,
        padding: '18px 24px', minHeight: 72,
        cursor: 'pointer', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        flexDirection: 'column',
      }}
    >
      <div style={{
        position: 'absolute', inset: 0, width: `${progress * 100}%`,
        background: TT.ringGreen, opacity: 0.55, transition: 'opacity 80ms',
      }} />
      <div style={{ position: 'relative', textAlign: 'center' }}>
        <div style={{
          fontFamily: TT.fSans, fontSize: 15, fontWeight: 500,
          color: TT.bgCream,
        }}>{`Hold to claim ${totalMin} min`}</div>
        <div style={{
          fontFamily: TT.fSans, fontSize: 11, fontWeight: 400,
          color: TT.creamOn60, marginTop: 4,
          letterSpacing: 0.4, textTransform: 'uppercase',
        }}>{holding ? 'Keep holding…' : 'Press and hold'}</div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// 01 · Vessel — INSET. Card fills like a glass; number counts up live.
// ─────────────────────────────────────────────────────────────
function ClaimVessel({ unclaimedMs, creditMs, onComplete }) {
  const { progress, holding, bind } = useHold(unclaimedMs, onComplete);
  const totalMin = Math.floor(unclaimedMs / 60_000);
  const displayMin = Math.floor(creditMs / 60_000) + Math.round(progress * totalMin);
  const fillH = `${Math.round(progress * 100)}%`;
  return (
    <div>
      {/* Number display (counts up live) */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
        <div style={{
          fontFamily: TT.fSerif, fontSize: 58, lineHeight: '62px',
          color: TT.bgCream, fontWeight: 400,
          transform: holding ? 'scale(1.02)' : 'scale(1)',
          transition: 'transform 180ms ease-out',
        }}>{displayMin}</div>
        <div style={{ fontFamily: TT.fSans, fontSize: 14, color: TT.creamOn60 }}>min</div>
        <div style={{ flex: 1 }} />
        <div style={{
          fontFamily: TT.fSans, fontSize: 11, color: TT.creamOn60,
          letterSpacing: 0.4, textTransform: 'uppercase',
        }}>
          {holding ? 'Pouring…' : `+${totalMin} ready`}
        </div>
      </div>
      {/* Liquid fill (absolute, behind glows but in front of card bg) */}
      <div aria-hidden style={{
        position: 'absolute', left: 0, right: 0, bottom: 0,
        height: fillH,
        background: `linear-gradient(180deg,
          rgba(155,197,140,0.18) 0%,
          rgba(74,124,89,0.28)  60%,
          rgba(74,124,89,0.42)  100%)`,
        pointerEvents: 'none',
        transition: holding ? 'none' : 'height 180ms ease-out',
      }}>
        {/* Surface meniscus */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 2,
          background: 'rgba(232,230,224,0.4)',
          boxShadow: '0 1px 8px rgba(232,230,224,0.25)',
        }} />
      </div>
      {/* Press handle pinned to lower-right of card */}
      <div
        {...bind}
        style={{
          ...bind.style,
          position: 'absolute', right: 24, bottom: 24, zIndex: 5,
          width: 56, height: 56, borderRadius: 28,
          background: holding ? TT.bgCream : 'rgba(232,230,224,0.92)',
          color: TT.darkGreen,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 6px 16px rgba(0,0,0,0.25)',
          cursor: 'pointer', transition: 'transform 120ms',
          transform: holding ? 'scale(0.94)' : 'scale(1)',
        }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M12 4v10m0 0l-4-4m4 4l4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M5 19h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// 02 · Digit — INSET. The big number IS the button; cream fills bottom-up.
// ─────────────────────────────────────────────────────────────
function ClaimDigit({ unclaimedMs, creditMs, onComplete }) {
  const { progress, holding, bind } = useHold(unclaimedMs, onComplete);
  const totalMin = Math.floor(unclaimedMs / 60_000);
  const displayMin = Math.floor(creditMs / 60_000) + Math.round(progress * totalMin);
  const fillH = `${Math.round(progress * 100)}%`;
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
        <div
          {...bind}
          style={{
            ...bind.style,
            position: 'relative', display: 'inline-block',
            cursor: 'pointer', padding: '0 4px', marginLeft: -4,
            borderRadius: 12,
            outline: holding ? `1px dashed ${TT.creamOn40}` : 'none',
          }}
        >
          {/* Base outlined digit — low-opacity cream */}
          <div style={{
            fontFamily: TT.fSerif, fontSize: 64, lineHeight: '68px',
            color: TT.creamOn40, fontWeight: 400,
            WebkitTextStroke: `1px ${TT.creamOn80}`,
          }}>{displayMin}</div>
          {/* Filled digit, clipped to progress height, absolutely overlaid */}
          <div aria-hidden style={{
            position: 'absolute', left: 4, right: 4, bottom: 0,
            height: fillH, overflow: 'hidden',
            transition: holding ? 'none' : 'height 180ms ease-out',
          }}>
            <div style={{
              fontFamily: TT.fSerif, fontSize: 64, lineHeight: '68px',
              color: TT.bgCream, fontWeight: 400,
              position: 'absolute', bottom: 0, left: 0,
            }}>{displayMin}</div>
          </div>
        </div>
        <div style={{ fontFamily: TT.fSans, fontSize: 14, color: TT.creamOn60 }}>min</div>
        <div style={{ flex: 1 }} />
        <div style={{
          fontFamily: TT.fSans, fontSize: 11, color: TT.creamOn60,
          letterSpacing: 0.4, textTransform: 'uppercase', textAlign: 'right',
        }}>
          {holding
            ? 'Filling…'
            : <>+{totalMin} ready<br/>hold the number</>}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// 03 · Candle — BELOW. Brand-native pour.
// ─────────────────────────────────────────────────────────────
function ClaimCandle({ unclaimedMs, onComplete }) {
  const { progress, holding, bind } = useHold(unclaimedMs, onComplete);
  const totalMin = Math.floor(unclaimedMs / 60_000);
  const tilt = progress * 38; // degrees
  const basinFill = progress;
  return (
    <div
      {...bind}
      style={{
        ...bind.style,
        position: 'relative', overflow: 'hidden',
        background: TT.bgCard, border: `1px solid ${TT.lineDim}`,
        borderRadius: 20, padding: '20px 22px', cursor: 'pointer',
        display: 'flex', alignItems: 'center', gap: 18,
      }}
    >
      {/* Candle */}
      <div style={{
        width: 64, height: 92, position: 'relative',
        transform: `rotate(-${tilt}deg)`,
        transformOrigin: '50% 92%',
        transition: holding ? 'transform 60ms linear' : 'transform 220ms ease-out',
      }}>
        {/* flame */}
        <div style={{
          position: 'absolute', left: '50%', top: -6, transform: 'translateX(-50%)',
          width: 14, height: 22, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
          background: 'radial-gradient(ellipse at 50% 70%, #FFE6A6 0%, #F2A53C 55%, rgba(242,165,60,0) 80%)',
          filter: 'blur(0.3px)',
          animation: 'candle-flicker 1.6s ease-in-out infinite',
        }} />
        {/* wick */}
        <div style={{
          position: 'absolute', left: '50%', top: 14, width: 1.5, height: 8,
          background: '#3C2E1F', transform: 'translateX(-50%)',
        }} />
        {/* body */}
        <div style={{
          position: 'absolute', left: 8, right: 8, top: 18, bottom: 6,
          borderRadius: 8,
          background: 'linear-gradient(180deg, #F4EAD0 0%, #E8D9B0 100%)',
          boxShadow: 'inset -2px 0 0 rgba(0,0,0,0.06), inset 2px 0 0 rgba(255,255,255,0.5)',
        }} />
        {/* base */}
        <div style={{
          position: 'absolute', left: 4, right: 4, bottom: 0, height: 8,
          background: '#C8B89A', borderRadius: 3,
        }} />
      </div>

      {/* Stream from tip to basin */}
      {progress > 0.03 && (
        <div style={{
          position: 'absolute',
          left: 22 + 32, top: 18, // near candle tip
          width: 2, height: 60 + progress * 8,
          background: 'linear-gradient(180deg, rgba(242,165,60,0.85), rgba(242,165,60,0.0))',
          transform: `rotate(${tilt - 6}deg)`,
          transformOrigin: '50% 0%',
          opacity: 0.9,
          pointerEvents: 'none',
        }} />
      )}

      {/* Basin */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontFamily: TT.fSans, fontSize: 11, fontWeight: 500,
          letterSpacing: 1.2, textTransform: 'uppercase', color: TT.inkSoft,
        }}>Pour into balance</div>
        <div style={{
          marginTop: 6, height: 38, borderRadius: 10,
          background: TT.lineSoft, position: 'relative', overflow: 'hidden',
          border: `1px solid ${TT.lineDim}`,
        }}>
          <div style={{
            position: 'absolute', left: 0, bottom: 0, right: 0,
            height: `${basinFill * 100}%`,
            background: 'linear-gradient(180deg, #F2A53C 0%, #D7872B 100%)',
            transition: holding ? 'none' : 'height 180ms ease-out',
          }} />
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: TT.fSans, fontSize: 13, fontWeight: 500,
            color: basinFill > 0.55 ? TT.bgCream : TT.ink,
            mixBlendMode: 'normal',
          }}>{`+${totalMin} min ready · hold to pour`}</div>
        </div>
      </div>

      <style>{`
        @keyframes candle-flicker {
          0%,100% { transform: translateX(-50%) scaleY(1) scaleX(1); opacity: 1; }
          50%     { transform: translateX(-50%) scaleY(1.06) scaleX(0.96); opacity: 0.92; }
        }
      `}</style>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// 04 · Dial — BELOW. Radial sweep of minutes.
// ─────────────────────────────────────────────────────────────
function ClaimDial({ unclaimedMs, onComplete }) {
  const { progress, holding, bind } = useHold(unclaimedMs, onComplete);
  const totalMin = Math.floor(unclaimedMs / 60_000);
  const swept = Math.round(progress * totalMin);
  const R = 38, C = 2 * Math.PI * R;
  const dash = C * progress;
  return (
    <div
      {...bind}
      style={{
        ...bind.style,
        background: TT.bgCard, border: `1px solid ${TT.lineDim}`,
        borderRadius: 20, padding: '18px 22px', cursor: 'pointer',
        display: 'flex', alignItems: 'center', gap: 18,
      }}
    >
      <div style={{ position: 'relative', width: 88, height: 88, flexShrink: 0 }}>
        <svg width="88" height="88" viewBox="0 0 88 88" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="44" cy="44" r={R} stroke={TT.lineDim} strokeWidth="3" fill="none"/>
          <circle cx="44" cy="44" r={R}
            stroke={TT.accentGreen} strokeWidth="3" fill="none"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${C - dash}`}
            style={{ transition: holding ? 'none' : 'stroke-dasharray 180ms ease-out' }}
          />
          {/* Tick marks every minute */}
          {Array.from({ length: totalMin }).map((_, i) => {
            const a = (i / totalMin) * 2 * Math.PI - Math.PI / 2;
            const x1 = 44 + Math.cos(a) * (R + 6);
            const y1 = 44 + Math.sin(a) * (R + 6);
            const x2 = 44 + Math.cos(a) * (R + 2);
            const y2 = 44 + Math.sin(a) * (R + 2);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
              stroke={i < swept ? TT.accentGreen : TT.inkFaint}
              strokeWidth="1.5" strokeLinecap="round"
              transform="rotate(90 44 44)"
            />;
          })}
        </svg>
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{
            fontFamily: TT.fSerif, fontSize: 26, lineHeight: '28px',
            color: TT.ink,
          }}>{swept}</div>
          <div style={{
            fontFamily: TT.fSans, fontSize: 9, letterSpacing: 1.4,
            textTransform: 'uppercase', color: TT.inkSoft,
          }}>of {totalMin}</div>
        </div>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontFamily: TT.fSans, fontSize: 11, fontWeight: 500,
          letterSpacing: 1.2, textTransform: 'uppercase', color: TT.inkSoft,
        }}>Press · hold · sweep</div>
        <div style={{
          fontFamily: TT.fSerif, fontSize: 22, lineHeight: '26px',
          color: TT.ink, marginTop: 4,
        }}>{holding ? 'Counting them in…' : `Claim ${totalMin} minutes`}</div>
        <div style={{
          fontFamily: TT.fSans, fontSize: 12, color: TT.inkMid, marginTop: 4,
        }}>One sweep around the dial banks all of them.</div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// 05 · Ticks — BELOW. Discrete per-minute ticks light up.
// Opens the door to partial claims (release-to-bank-what-you've-got).
// ─────────────────────────────────────────────────────────────
function ClaimTicks({ unclaimedMs, onComplete }) {
  const { progress, holding, bind } = useHold(unclaimedMs, onComplete);
  const totalMin = Math.floor(unclaimedMs / 60_000);
  const litCount = Math.round(progress * totalMin);
  return (
    <div
      {...bind}
      style={{
        ...bind.style,
        background: TT.darkGreen, borderRadius: 20,
        padding: '20px 22px 18px', cursor: 'pointer',
        position: 'relative', overflow: 'hidden',
      }}
    >
      <div style={{
        display: 'flex', alignItems: 'baseline', justifyContent: 'space-between',
        marginBottom: 14,
      }}>
        <div>
          <div style={{
            fontFamily: TT.fSans, fontSize: 10, fontWeight: 500,
            letterSpacing: 1.4, textTransform: 'uppercase', color: TT.creamOn60,
          }}>{holding ? 'Banking…' : 'Press & hold · release any time'}</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
            <div style={{
              fontFamily: TT.fSerif, fontSize: 38, lineHeight: '40px',
              color: TT.bgCream,
            }}>{litCount}</div>
            <div style={{
              fontFamily: TT.fSans, fontSize: 12, color: TT.creamOn60,
            }}>{`/ ${totalMin} min`}</div>
          </div>
        </div>
        <div style={{
          fontFamily: TT.fSans, fontSize: 11, color: TT.creamOn60,
          letterSpacing: 0.4, textTransform: 'uppercase',
        }}>{holding ? 'Keep going' : 'Hold'}</div>
      </div>

      {/* Per-minute ticks */}
      <div style={{ display: 'flex', gap: 4, alignItems: 'flex-end' }}>
        {Array.from({ length: totalMin }).map((_, i) => {
          const lit = i < litCount;
          return (
            <div key={i} style={{
              flex: 1,
              height: lit ? 38 : 26,
              borderRadius: 4,
              background: lit ? '#9BC58C' : 'rgba(232,230,224,0.18)',
              boxShadow: lit ? '0 0 12px rgba(155,197,140,0.45)' : 'none',
              transition: holding ? 'none' : 'height 160ms ease-out, background 160ms',
            }} />
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Registry
// ─────────────────────────────────────────────────────────────
const CLAIM_VARIANTS = [
  { id: 'bar',     name: '00 · Bar',     subtitle: 'Control — current ClaimButton',           placement: 'below', C: ClaimBar },
  { id: 'vessel',  name: '01 · Vessel',  subtitle: 'Card fills like a glass · number live',   placement: 'inset', C: ClaimVessel },
  { id: 'digit',   name: '02 · Digit',   subtitle: 'The number is the button',                placement: 'inset', C: ClaimDigit },
  { id: 'candle',  name: '03 · Candle',  subtitle: 'Brand-native pour',                       placement: 'below', C: ClaimCandle },
  { id: 'dial',    name: '04 · Dial',    subtitle: 'Sweep around a minute clock',             placement: 'below', C: ClaimDial },
  { id: 'ticks',   name: '05 · Ticks',   subtitle: 'Per-minute · release for partial claim',  placement: 'below', C: ClaimTicks },
];

Object.assign(window, {
  CLAIM_VARIANTS, useHold, holdMsFor,
  ClaimBar, ClaimVessel, ClaimDigit, ClaimCandle, ClaimDial, ClaimTicks,
});
