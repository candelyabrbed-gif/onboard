// onboarding-flow.jsx
// The 4-screen Ratio onboarding, built from the user's storyboard:
//   1. Candle in glow — "Every minute is already burning" → "The question is what you're burning it for"
//   2. "Nothing is given. Everything is earned." + Begin
//   3. Set your ratio — Hard/Soft slider, default 1:1
//   4. Light it — permissions (Usage Access + Accessibility)
//
// Two variants: 'editorial' (faithful, cream/ink) and 'candlelight' (bolder, dark/warm).
// Both share the same step component shape.

const COLORS = {
  // editorial (matches src/theme/index.ts)
  bgCream:   '#E8E6E0',
  bgCard:    '#FAFAF8',
  lineDim:   '#E1DDD3',
  lineSoft:  '#F0EDE8',
  ink:       '#1C1C1A',
  inkMid:    '#6B6860',
  inkSoft:   '#9B9890',
  accentRed: '#C04B2A',
  accentGreen: '#3F7A4A',
  // candlelight
  night:     '#15110C',
  nightSoft: '#1F1A12',
  nightLine: '#2A2419',
  cream:     '#F2EBD9',
  creamMid:  '#A8A08E',
  amber:     '#F39C1C',
};

const FONTS = {
  serif: '"Cormorant Garamond", "Cormorant", Georgia, serif',
  sans:  '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
  mono:  '"JetBrains Mono", ui-monospace, "SF Mono", monospace',
};

// ─────────────────────────────────────────────────────────────────────
// Shared atoms
// ─────────────────────────────────────────────────────────────────────

function MetaLabel({ children, color, style }) {
  return (
    <div style={{
      fontFamily: FONTS.mono,
      fontSize: 10,
      letterSpacing: 2.4,
      textTransform: 'uppercase',
      color: color || COLORS.inkMid,
      ...style,
    }}>
      {children}
    </div>
  );
}

function ProgressDots({ step, total = 7, dark = false }) {
  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
      {Array.from({ length: total }, (_, i) => {
        const active = i === step;
        const passed = i < step;
        const base = dark ? 'rgba(242,235,217,0.22)' : COLORS.lineDim;
        const passedColor = dark ? 'rgba(242,235,217,0.55)' : COLORS.inkMid;
        const activeColor = dark ? COLORS.cream : COLORS.ink;
        return (
          <div key={i} style={{
            width: active ? 22 : 10,
            height: 2,
            borderRadius: 999,
            background: active ? activeColor : passed ? passedColor : base,
            transition: 'all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)',
          }}/>
        );
      })}
    </div>
  );
}

// Bottom button row. Style chosen by tweak.
// styles: 'pill' | 'split' | 'sticky' | 'floating'
function BottomBar({
  step, total, primary, onPrimary, onBack, dark = false,
  style = 'pill',
  hideProgress = false,
  disabled = false,
  variant = 'editorial',
}) {
  const isDark = dark || variant === 'candlelight';
  const inkColor = isDark ? COLORS.cream : COLORS.ink;
  const cream = isDark ? COLORS.night : COLORS.bgCream;
  const lineColor = isDark ? 'rgba(242,235,217,0.18)' : COLORS.lineDim;
  const ghostBg = isDark ? 'rgba(242,235,217,0.04)' : COLORS.bgCard;
  const mid = isDark ? COLORS.creamMid : COLORS.inkMid;

  const PrimaryBtn = ({ children, onClick, full = true }) => (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        appearance: 'none',
        border: 'none',
        background: inkColor,
        color: cream,
        fontFamily: FONTS.sans,
        fontWeight: 500,
        fontSize: 15,
        letterSpacing: 0.1,
        height: 54,
        borderRadius: 999,
        flex: full ? 1 : 'none',
        paddingInline: 24,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        transition: 'transform 0.1s, opacity 0.2s',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        gap: 10,
      }}
    >
      <span>{children}</span>
      <span style={{ fontFamily: FONTS.serif, fontSize: 20, marginTop: -2 }}>→</span>
    </button>
  );

  const BackBtn = () => (
    <button
      onClick={onBack}
      style={{
        appearance: 'none',
        width: 54, height: 54, borderRadius: 999,
        border: `1px solid ${lineColor}`,
        background: ghostBg,
        color: inkColor,
        fontFamily: FONTS.sans,
        fontSize: 18,
        cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >←</button>
  );

  if (style === 'sticky') {
    return (
      <div style={{
        padding: '14px 24px 22px',
        borderTop: `1px solid ${lineColor}`,
        background: cream,
        display: 'flex', alignItems: 'center', gap: 14,
      }}>
        {!hideProgress && <ProgressDots step={step} total={total} dark={isDark}/>}
        <div style={{ flex: 1 }}/>
        {onBack && <BackBtn/>}
        <PrimaryBtn onClick={onPrimary} full={false}>{primary}</PrimaryBtn>
      </div>
    );
  }

  if (style === 'floating') {
    return (
      <div style={{ padding: '8px 24px 28px', display: 'flex', justifyContent: 'center' }}>
        <button
          onClick={onPrimary}
          disabled={disabled}
          style={{
            appearance: 'none', border: 'none',
            background: inkColor, color: cream,
            fontFamily: FONTS.sans, fontWeight: 500, fontSize: 15,
            height: 56, paddingInline: 32, borderRadius: 999,
            boxShadow: isDark
              ? '0 16px 40px rgba(243, 156, 28, 0.18), 0 4px 14px rgba(0,0,0,0.4)'
              : '0 12px 32px rgba(28, 28, 26, 0.16), 0 2px 8px rgba(28,28,26,0.08)',
            cursor: disabled ? 'not-allowed' : 'pointer',
            opacity: disabled ? 0.5 : 1,
            display: 'inline-flex', alignItems: 'center', gap: 12,
          }}
        >
          {primary}
          <span style={{ fontFamily: FONTS.serif, fontSize: 22, marginTop: -2 }}>→</span>
        </button>
      </div>
    );
  }

  if (style === 'split') {
    return (
      <div style={{ padding: '12px 24px 28px', display: 'flex', gap: 10 }}>
        <button
          onClick={onBack || (() => {})}
          disabled={!onBack}
          style={{
            flex: 1, height: 54, borderRadius: 999,
            border: `1px solid ${lineColor}`,
            background: 'transparent',
            color: onBack ? inkColor : mid,
            fontFamily: FONTS.sans, fontWeight: 500, fontSize: 14,
            cursor: onBack ? 'pointer' : 'default',
            opacity: onBack ? 1 : 0.4,
          }}
        >Back</button>
        <PrimaryBtn onClick={onPrimary}>{primary}</PrimaryBtn>
      </div>
    );
  }

  // default: 'pill' — circle back + filled forward, full-width
  return (
    <div style={{ padding: '12px 24px 28px', display: 'flex', gap: 10, alignItems: 'center' }}>
      {onBack && <BackBtn/>}
      <PrimaryBtn onClick={onPrimary}>{primary}</PrimaryBtn>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Screen 1 — Candle in glow with crossfading caption
// ─────────────────────────────────────────────────────────────────────

function ScreenCandleGlow({ variant }) {
  const isDark = variant === 'candlelight';
  const bg = isDark ? COLORS.night : COLORS.bgCream;
  const ink = isDark ? COLORS.cream : COLORS.ink;
  const mid = isDark ? COLORS.creamMid : COLORS.inkMid;

  return (
    <div style={{
      position: 'relative',
      flex: 1,
      background: bg,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center',
      paddingTop: 104,
      paddingInline: 24,
      overflow: 'hidden',
    }}>
      <div style={{
        flex: 1,
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
      }}>
        <Candle size={525} lit glow sway/>
      </div>

      {/* Combined caption — two lines, no cycling */}
      <div style={{
        width: '100%',
        textAlign: 'center',
        marginBottom: 32,
        padding: '0 12px',
      }}>
        <div style={{
          fontFamily: FONTS.serif,
          fontSize: 26,
          lineHeight: 1.25,
          letterSpacing: -0.3,
          color: ink,
        }}>
          Every minute is already burning.
        </div>
        <div style={{
          marginTop: 6,
          fontFamily: FONTS.serif,
          fontSize: 26,
          lineHeight: 1.25,
          letterSpacing: -0.3,
          color: mid,
          fontStyle: 'italic',
        }}>
          The question is what you're burning it for.
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Screen 2 — "Nothing is given. Everything is earned."
// ─────────────────────────────────────────────────────────────────────

function ScreenManifesto({ variant }) {
  const isDark = variant === 'candlelight';
  const bg = isDark ? COLORS.night : COLORS.bgCream;
  const ink = isDark ? COLORS.cream : COLORS.ink;
  const mid = isDark ? COLORS.creamMid : COLORS.inkMid;
  return (
    <div style={{
      flex: 1, background: bg,
      padding: '104px 28px 24px',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{
          fontFamily: FONTS.serif, fontSize: 50, lineHeight: 1.0, letterSpacing: -1,
          color: ink, fontWeight: 500,
        }}>
          Nothing is given.
        </div>
        <div style={{
          fontFamily: FONTS.serif, fontSize: 50, lineHeight: 1.0, letterSpacing: -1,
          color: mid, fontStyle: 'italic', marginTop: 6, fontWeight: 400,
        }}>
          Everything is earned.
        </div>
        <div style={{
          marginTop: 22,
          fontFamily: FONTS.sans, fontSize: 14, lineHeight: 1.55, color: mid,
          maxWidth: 300,
        }}>
          A balance for your attention. Spend a minute reading. Earn a
          minute scrolling. Time is the only currency that matters.
        </div>

        <EarnSpendAnimation variant={variant} style={{ marginTop: 28 }}/>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// EarnSpendAnimation — phone screen fills with green "water" representing
// earned time. Loops on a 6s cycle: empty → full → brief hold → reset.
// The water has an animated wavy surface and rising bubbles for life.
// ─────────────────────────────────────────────────────────────────────
function EarnSpendAnimation({ variant, style = {} }) {
  const isDark = variant === 'candlelight';
  const ink   = isDark ? COLORS.cream    : COLORS.ink;
  const mid   = isDark ? COLORS.creamMid : COLORS.inkMid;
  const water     = isDark ? '#4DA060'   : COLORS.accentGreen;
  const waterDeep = isDark ? '#2F6F45'   : '#2D5C3A';
  const phoneInner  = isDark ? '#0F0B07' : '#F4F1E8';
  const screenBg    = isDark ? 'rgba(242,235,217,0.05)' : 'rgba(28,28,26,0.04)';
  const stroke      = isDark ? 'rgba(242,235,217,0.85)' : COLORS.ink;

  const id = React.useId().replace(/[:]/g, '');
  const K = (n) => `${n}-${id}`;

  // Phone geometry
  const PW = 148;
  const PH = 296;
  const PR = 26;
  const bezelTop = 22;
  const bezelBot = 22;
  const bezelSide = 9;
  const screenX = bezelSide;
  const screenY = bezelTop;
  const screenW = PW - 2 * bezelSide;
  const screenH = PH - bezelTop - bezelBot;
  const waveAmp = 3.5;
  const waveLen = screenW * 0.55;

  // Wavy water surface: 10 half-wavelengths, spanning -W to 4W so the
  // horizontal scroll always covers the visible window seamlessly.
  const wavePath = (() => {
    const W = waveLen;
    const a = waveAmp;
    let d = `M ${-W} 0 `;
    for (let i = 0; i < 10; i++) {
      const cx = -W + (i + 0.5) * (W / 2);
      const cy = i % 2 === 0 ? -a : a;
      const ex = -W + (i + 1) * (W / 2);
      d += `Q ${cx} ${cy} ${ex} 0 `;
    }
    d += `V ${screenH + 40} L ${-W} ${screenH + 40} Z`;
    return d;
  })();

  // Counter overlay — ticks +1 every cycle-fraction. Runs once, then stops.
  const [counter, setCounter] = React.useState(0);
  React.useEffect(() => {
    let raf;
    const start = performance.now();
    const TICK = (now) => {
      const elapsed = (now - start) / 6000; // 6s fill, matches CSS
      if (elapsed >= 1) {
        setCounter(27);
        return;
      }
      const eased = elapsed < 0.78 ? Math.min(1, elapsed / 0.78) : 1;
      setCounter(Math.round(eased * 27));
      raf = requestAnimationFrame(TICK);
    };
    raf = requestAnimationFrame(TICK);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div style={{
      position: 'relative',
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
      ...style,
    }}>
      <style>{`
        @keyframes ${K('rise')} {
          0%, 4%    { transform: translateY(${screenH}px); }
          78%, 100% { transform: translateY(0px); }
        }
        @keyframes ${K('wave')} {
          0%   { transform: translateX(0); }
          100% { transform: translateX(${-waveLen}px); }
        }
        @keyframes ${K('glow')} {
          0%, 78%  { opacity: 0; }
          88%, 100% { opacity: 0.65; }
        }
      `}</style>

      <svg
        width={PW} height={PH}
        viewBox={`0 0 ${PW} ${PH}`}
        style={{ display: 'block', overflow: 'visible' }}
      >
        <defs>
          <clipPath id={K('phone-screen')}>
            <rect x={screenX} y={screenY} width={screenW} height={screenH} rx={14} ry={14}/>
          </clipPath>
          <linearGradient id={K('water-grad')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"  stopColor={water}     stopOpacity="1"/>
            <stop offset="100%" stopColor={waterDeep} stopOpacity="1"/>
          </linearGradient>
          <radialGradient id={K('glow-grad')} cx="0.5" cy="0.5" r="0.55">
            <stop offset="0%"   stopColor={water} stopOpacity="0.55"/>
            <stop offset="100%" stopColor={water} stopOpacity="0"/>
          </radialGradient>
        </defs>

        {/* Soft glow halo behind phone when full */}
        <circle
          cx={PW/2} cy={PH/2} r={PH * 0.6}
          fill={`url(#${K('glow-grad')})`}
          style={{ animation: `${K('glow')} 6s ease-in-out forwards` }}
        />

        {/* Phone body */}
        <rect
          x={1} y={1}
          width={PW-2} height={PH-2}
          rx={PR} ry={PR}
          fill={phoneInner}
          stroke={stroke}
          strokeWidth={2}
        />

        {/* Screen background */}
        <rect
          x={screenX} y={screenY}
          width={screenW} height={screenH}
          rx={14} ry={14}
          fill={screenBg}
        />

        {/* Water — clipped to screen */}
        <g clipPath={`url(#${K('phone-screen')})`}>
          <g
            transform={`translate(${screenX}, ${screenY})`}
            style={{
              animation: `${K('rise')} 6s cubic-bezier(0.4, 0, 0.2, 1) forwards`,
              willChange: 'transform',
            }}
          >
            <g style={{
              animation: `${K('wave')} 2.8s linear infinite`,
              willChange: 'transform',
            }}>
              <path d={wavePath} fill={`url(#${K('water-grad')})`}/>
              {/* subtle highlight band riding on the wave crest */}
              <path
                d={wavePath}
                fill="none"
                stroke="rgba(255,255,255,0.35)"
                strokeWidth="1"
              />
            </g>
          </g>
        </g>

        {/* Counter text — sits dead-center on the screen, over the water */}
        <text
          x={PW/2} y={PH/2 + 4}
          textAnchor="middle"
          fontFamily={FONTS.serif}
          fontSize={36}
          fontWeight={500}
          letterSpacing="-1"
          fill={isDark ? COLORS.cream : '#FFFFFF'}
          style={{
            mixBlendMode: 'normal',
            fontFeatureSettings: '"tnum"',
          }}
        >
          +{counter}
        </text>
        <text
          x={PW/2} y={PH/2 + 22}
          textAnchor="middle"
          fontFamily={FONTS.mono}
          fontSize={8}
          letterSpacing="1.4"
          fill={isDark ? COLORS.cream : '#FFFFFF'}
          opacity={0.78}
        >
          MIN EARNED
        </text>
      </svg>

      <div style={{
        fontFamily: FONTS.mono, fontSize: 10, letterSpacing: 1.6,
        textTransform: 'uppercase', color: mid, textAlign: 'center',
      }}>
        Every minute of focus &nbsp;<span style={{ color: ink, fontWeight: 600 }}>fills your candle</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Screen 3+4 — Vice / Earner picker
// ─────────────────────────────────────────────────────────────────────

const VICES = [
  { id: 'instagram', name: 'Instagram', cat: 'Social', glyph: 'IG', color: '#E1306C' },
  { id: 'tiktok',    name: 'TikTok',    cat: 'Short video', glyph: 'TT', color: '#000000' },
  { id: 'youtube',   name: 'YouTube',   cat: 'Video', glyph: 'YT', color: '#FF0000' },
  { id: 'reddit',    name: 'Reddit',    cat: 'Forums', glyph: 'R',  color: '#FF4500' },
  { id: 'x',         name: 'X',         cat: 'Social', glyph: 'X',  color: '#000000' },
  { id: 'other',     name: 'Other',     cat: 'Add your own', glyph: '+', color: '#9B9890' },
];

const EARNERS = [
  { id: 'kindle',    name: 'Kindle',    cat: 'Reading',   glyph: 'K' },
  { id: 'anki',      name: 'Anki',      cat: 'Study',     glyph: 'A' },
  { id: 'duolingo',  name: 'Duolingo',  cat: 'Languages', glyph: 'D' },
  { id: 'notion',    name: 'Notion',    cat: 'Notes',     glyph: 'N' },
  { id: 'obsidian',  name: 'Obsidian',  cat: 'Notes',     glyph: 'O' },
  { id: 'other',     name: 'Other',     cat: 'Add your own', glyph: '+' },
];

function ScreenPicker({
  variant, mode = 'vice', layout = 'list',
  picked, onToggle,
  title, subtitle,
}) {
  const isDark = variant === 'candlelight';
  const bg = isDark ? COLORS.night : COLORS.bgCream;
  const ink = isDark ? COLORS.cream : COLORS.ink;
  const mid = isDark ? COLORS.creamMid : COLORS.inkMid;
  const line = isDark ? 'rgba(242,235,217,0.12)' : COLORS.lineDim;
  const card = isDark ? 'rgba(242,235,217,0.04)' : COLORS.bgCard;

  const apps = mode === 'vice' ? VICES : EARNERS;
  const sectionMeta = mode === 'vice' ? '03 · WHERE IT GOES' : '04 · WHERE IT COMES FROM';

  return (
    <div style={{
      flex: 1, background: bg,
      padding: '100px 24px 16px',
      display: 'flex', flexDirection: 'column',
      overflow: 'hidden',
    }}>
      <MetaLabel color={mid}>{sectionMeta}</MetaLabel>
      <div style={{
        marginTop: 18,
        fontFamily: FONTS.serif, fontSize: 38, lineHeight: 1.0,
        letterSpacing: -0.6, color: ink, fontWeight: 500,
      }}>
        {title}
      </div>
      <div style={{
        marginTop: 10,
        fontFamily: FONTS.sans, fontSize: 14, lineHeight: 1.5, color: mid,
        maxWidth: 320,
      }}>
        {subtitle}
      </div>

      <div style={{ flex: 1, marginTop: 22, overflow: 'auto', marginInline: -2 }}>
        {layout === 'list' && (
          <PickerList apps={apps} picked={picked} onToggle={onToggle} variant={variant}/>
        )}
        {layout === 'grid' && (
          <PickerGrid apps={apps} picked={picked} onToggle={onToggle} variant={variant} mode={mode}/>
        )}
        {layout === 'cards' && (
          <PickerCards apps={apps} picked={picked} onToggle={onToggle} variant={variant} mode={mode}/>
        )}
      </div>

      <div style={{
        marginTop: 12,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        fontFamily: FONTS.mono, fontSize: 11, letterSpacing: 1.4, color: mid,
        textTransform: 'uppercase',
      }}>
        <span>{Object.values(picked).filter(Boolean).length} selected</span>
        <span>tap to {mode === 'vice' ? 'mark as cost' : 'mark as earner'}</span>
      </div>
    </div>
  );
}

function PickerList({ apps, picked, onToggle, variant }) {
  const isDark = variant === 'candlelight';
  const ink = isDark ? COLORS.cream : COLORS.ink;
  const mid = isDark ? COLORS.creamMid : COLORS.inkMid;
  const line = isDark ? 'rgba(242,235,217,0.1)' : COLORS.lineSoft;

  return (
    <div style={{ borderTop: `1px solid ${line}` }}>
      {apps.map((a) => {
        const sel = !!picked[a.id];
        return (
          <button
            key={a.id}
            onClick={() => onToggle(a.id)}
            style={{
              appearance: 'none', border: 'none', background: 'transparent',
              width: '100%',
              padding: '14px 4px',
              borderBottom: `1px solid ${line}`,
              display: 'flex', alignItems: 'center', gap: 14,
              cursor: 'pointer', textAlign: 'left',
            }}
          >
            <AppGlyph app={a} variant={variant} size={32}/>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: FONTS.sans, fontSize: 15, fontWeight: 500, color: ink }}>{a.name}</div>
              <div style={{
                fontFamily: FONTS.mono, fontSize: 10, color: mid,
                letterSpacing: 1.2, textTransform: 'uppercase', marginTop: 2,
              }}>{a.cat}</div>
            </div>
            <Tick selected={sel} variant={variant}/>
          </button>
        );
      })}
    </div>
  );
}

function PickerGrid({ apps, picked, onToggle, variant }) {
  const isDark = variant === 'candlelight';
  const ink = isDark ? COLORS.cream : COLORS.ink;
  const mid = isDark ? COLORS.creamMid : COLORS.inkMid;
  const line = isDark ? 'rgba(242,235,217,0.18)' : COLORS.lineDim;
  const inkBg = isDark ? COLORS.cream : COLORS.ink;
  const inkText = isDark ? COLORS.night : COLORS.bgCream;
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10,
    }}>
      {apps.map((a) => {
        const sel = !!picked[a.id];
        return (
          <button
            key={a.id}
            onClick={() => onToggle(a.id)}
            style={{
              appearance: 'none',
              border: `1px solid ${sel ? inkBg : line}`,
              background: sel ? inkBg : 'transparent',
              color: sel ? inkText : ink,
              padding: '16px 10px 12px',
              borderRadius: 14,
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            <AppGlyph app={a} variant={variant} size={40} inverted={sel}/>
            <div style={{ fontFamily: FONTS.sans, fontSize: 12, fontWeight: 500 }}>{a.name}</div>
            <div style={{
              fontFamily: FONTS.mono, fontSize: 9, opacity: 0.65,
              letterSpacing: 1, textTransform: 'uppercase',
            }}>{a.cat}</div>
          </button>
        );
      })}
    </div>
  );
}

function PickerCards({ apps, picked, onToggle, variant }) {
  const isDark = variant === 'candlelight';
  const ink = isDark ? COLORS.cream : COLORS.ink;
  const mid = isDark ? COLORS.creamMid : COLORS.inkMid;
  const line = isDark ? 'rgba(242,235,217,0.12)' : COLORS.lineDim;
  const card = isDark ? 'rgba(242,235,217,0.04)' : COLORS.bgCard;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {apps.map((a) => {
        const sel = !!picked[a.id];
        return (
          <button
            key={a.id}
            onClick={() => onToggle(a.id)}
            style={{
              appearance: 'none', textAlign: 'left',
              border: `1px solid ${sel ? ink : line}`,
              background: card,
              padding: '14px 14px',
              borderRadius: 14,
              display: 'flex', alignItems: 'center', gap: 14,
              cursor: 'pointer',
              boxShadow: sel
                ? (isDark ? '0 0 0 2px rgba(243,156,28,0.25)' : '0 0 0 2px rgba(28,28,26,0.06)')
                : 'none',
              transition: 'all 0.15s',
            }}
          >
            <AppGlyph app={a} variant={variant} size={42}/>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: FONTS.sans, fontSize: 15, fontWeight: 500, color: ink }}>{a.name}</div>
              <div style={{
                fontFamily: FONTS.sans, fontSize: 12, color: mid, marginTop: 2,
              }}>{a.cat}</div>
            </div>
            <Tick selected={sel} variant={variant}/>
          </button>
        );
      })}
    </div>
  );
}

function AppGlyph({ app, variant, size = 32, inverted = false }) {
  const isDark = variant === 'candlelight';
  const bg = inverted
    ? (isDark ? COLORS.night : COLORS.bgCream)
    : (isDark ? 'rgba(242,235,217,0.08)' : COLORS.lineSoft);
  const fg = inverted
    ? (isDark ? COLORS.cream : COLORS.ink)
    : (isDark ? COLORS.cream : COLORS.ink);
  return (
    <div style={{
      width: size, height: size, borderRadius: 999,
      background: bg, color: fg,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: FONTS.sans, fontSize: size * 0.4, fontWeight: 600,
      flexShrink: 0,
      border: isDark ? '1px solid rgba(242,235,217,0.1)' : 'none',
    }}>
      {app.glyph}
    </div>
  );
}

function Tick({ selected, variant }) {
  const isDark = variant === 'candlelight';
  const ink = isDark ? COLORS.cream : COLORS.ink;
  const cream = isDark ? COLORS.night : COLORS.bgCream;
  return (
    <div style={{
      width: 22, height: 22, borderRadius: 999,
      border: `1.5px solid ${selected ? ink : (isDark ? 'rgba(242,235,217,0.3)' : COLORS.lineDim)}`,
      background: selected ? ink : 'transparent',
      color: cream,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 11, fontFamily: FONTS.sans, fontWeight: 700,
      flexShrink: 0,
      transition: 'all 0.15s',
    }}>
      {selected ? '✓' : ''}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Screen 5 — Ratio slider (Hard 2:1 ↔ 1:1 ↔ 1:2 Soft)
// ─────────────────────────────────────────────────────────────────────

const RATIO_STOPS = [
  { id: '2:1', label: '2:1', sub: 'Hard',   focus: 2, earn: 1 },
  { id: '1:1', label: '1:1', sub: 'Even',   focus: 1, earn: 1 },
  { id: '1:2', label: '1:2', sub: 'Soft',   focus: 1, earn: 2 },
];

function ScreenRatio({ variant, focus, earn, setFocus, setEarn }) {
  const isDark = variant === 'candlelight';
  const bg = isDark ? COLORS.night : COLORS.bgCream;
  const ink = isDark ? COLORS.cream : COLORS.ink;
  const mid = isDark ? COLORS.creamMid : COLORS.inkMid;
  const line = isDark ? 'rgba(242,235,217,0.18)' : COLORS.lineDim;
  const card = isDark ? 'rgba(242,235,217,0.04)' : COLORS.bgCard;

  const [editing, setEditing] = React.useState(false);
  const focusRef = React.useRef(null);
  const wrapperRef = React.useRef(null);

  // Auto-focus the first input when entering edit mode and select its content
  React.useEffect(() => {
    if (editing && focusRef.current) {
      focusRef.current.focus();
      focusRef.current.select();
    }
  }, [editing]);

  // Click outside / Escape exits edit mode
  React.useEffect(() => {
    if (!editing) return;
    const onMouseDown = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setEditing(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter') setEditing(false);
    };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [editing]);

  // explanation example — derived from current focus/earn
  const exampleFocus = 30;
  const exampleEarn = Math.round(exampleFocus * (earn / focus));

  // big-number input style — matches the giant serif feel
  const numInputStyle = {
    appearance: 'textfield',
    MozAppearance: 'textfield',
    background: 'transparent',
    border: 'none',
    outline: 'none',
    fontFamily: FONTS.serif,
    fontSize: 92,
    lineHeight: 1,
    letterSpacing: -2,
    fontWeight: 500,
    color: ink,
    width: '1.2em',
    textAlign: 'center',
    padding: 0,
    caretColor: ink,
  };

  const clamp = (n) => Math.max(1, Math.min(99, isFinite(n) ? n : 1));

  return (
    <div style={{
      flex: 1, background: bg,
      padding: '100px 28px 16px',
      display: 'flex', flexDirection: 'column',
    }}>
      <style>{`
        .ratio-num::-webkit-inner-spin-button,
        .ratio-num::-webkit-outer-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
      `}</style>
      <div style={{
        fontFamily: FONTS.serif, fontSize: 38, lineHeight: 1.0,
        letterSpacing: -0.6, color: ink, fontWeight: 500,
      }}>
        How steep
      </div>
      <div style={{
        fontFamily: FONTS.serif, fontSize: 38, lineHeight: 1.0,
        letterSpacing: -0.6, color: mid, fontWeight: 400, fontStyle: 'italic',
      }}>
        is the climb?
      </div>

      {/* big ratio number — click to edit */}
      <div
        ref={wrapperRef}
        onClick={() => { if (!editing) setEditing(true); }}
        style={{
          marginTop: 28,
          border: `1px solid ${editing ? ink : line}`,
          background: card,
          borderRadius: 18,
          padding: '24px 20px',
          textAlign: 'center',
          cursor: editing ? 'default' : 'pointer',
          transition: 'border-color 0.15s',
        }}
      >
        <MetaLabel color={mid}>{editing ? 'TAP OUTSIDE OR PRESS ENTER' : 'RATIO · TAP TO EDIT'}</MetaLabel>
        <div style={{
          marginTop: 6,
          display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 4,
        }}>
          {editing ? (
            <>
              <input
                ref={focusRef}
                className="ratio-num"
                type="number"
                inputMode="numeric"
                min={1}
                max={99}
                value={focus}
                onChange={(e) => setFocus(clamp(parseInt(e.target.value, 10)))}
                style={numInputStyle}
              />
              <span style={{
                fontFamily: FONTS.serif, fontSize: 92, lineHeight: 1,
                color: ink, letterSpacing: -2, fontWeight: 500,
              }}>:</span>
              <input
                className="ratio-num"
                type="number"
                inputMode="numeric"
                min={1}
                max={99}
                value={earn}
                onChange={(e) => setEarn(clamp(parseInt(e.target.value, 10)))}
                style={numInputStyle}
              />
            </>
          ) : (
            <span style={{
              fontFamily: FONTS.serif, fontSize: 92, lineHeight: 1,
              color: ink, letterSpacing: -2, fontWeight: 500,
            }}>
              {focus}:{earn}
            </span>
          )}
        </div>
        <div style={{
          marginTop: 6, fontFamily: FONTS.sans, fontSize: 13, color: mid,
        }}>
          {exampleFocus} min focus &nbsp;·&nbsp; <span style={{ color: ink, fontWeight: 500 }}>{exampleEarn} min scroll</span>
        </div>
      </div>

      {/* slider — preset shortcuts, snap to a stop on tap */}
      <div style={{ marginTop: 28, padding: '0 4px' }}>
        <div style={{
          position: 'relative',
          height: 36,
          display: 'flex', alignItems: 'center',
        }}>
          {/* track */}
          <div style={{
            position: 'absolute', left: 0, right: 0, top: '50%',
            height: 1, background: line, transform: 'translateY(-50%)',
          }}/>
          {/* tick stops */}
          {RATIO_STOPS.map((stop, i) => {
            const x = `${(i / (RATIO_STOPS.length - 1)) * 100}%`;
            const active = stop.focus === focus && stop.earn === earn;
            return (
              <button
                key={stop.id}
                onClick={() => { setFocus(stop.focus); setEarn(stop.earn); }}
                style={{
                  appearance: 'none', border: 'none',
                  position: 'absolute', left: x, top: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: active ? 28 : 12, height: active ? 28 : 12,
                  borderRadius: 999,
                  background: active ? ink : (isDark ? COLORS.creamMid : COLORS.inkSoft),
                  cursor: 'pointer',
                  border: active ? `4px solid ${bg}` : 'none',
                  boxShadow: active
                    ? (isDark ? '0 0 0 1px rgba(242,235,217,0.4)' : '0 2px 8px rgba(28,28,26,0.16)')
                    : 'none',
                  transition: 'all 0.2s',
                }}
                aria-label={stop.label}
              />
            );
          })}
        </div>
        <div style={{
          marginTop: 10, display: 'flex', justifyContent: 'space-between',
          fontFamily: FONTS.mono, fontSize: 10, color: mid,
          letterSpacing: 1.4, textTransform: 'uppercase',
        }}>
          {RATIO_STOPS.map((s) => {
            const active = s.focus === focus && s.earn === earn;
            return (
              <span key={s.id} style={{
                color: active ? ink : mid,
                fontWeight: active ? 600 : 400,
                transition: 'color 0.2s',
              }}>{s.sub}</span>
            );
          })}
        </div>
      </div>

      <div style={{ flex: 1 }}/>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Screen 6 — "This is your Candle"
// ─────────────────────────────────────────────────────────────────────

function ScreenCandleReveal({ variant, lit, setLit }) {
  const isDark = variant === 'candlelight';
  const bg = isDark ? COLORS.night : COLORS.bgCream;
  const ink = isDark ? COLORS.cream : COLORS.ink;
  const mid = isDark ? COLORS.creamMid : COLORS.inkMid;
  const accent = isDark ? '#F8A93B' : '#E07F08';

  const [progress, setProgress] = React.useState(lit ? 1 : 0);
  const holding = React.useRef(false);
  const raf = React.useRef(null);
  const lastT = React.useRef(0);

  // sync external lit -> local progress
  React.useEffect(() => { if (lit) setProgress(1); }, [lit]);

  const tick = React.useCallback((t) => {
    if (!holding.current) return;
    const dt = lastT.current ? (t - lastT.current) / 1000 : 0;
    lastT.current = t;
    setProgress((p) => {
      // takes ~1.6s of holding to fully light
      const next = Math.min(1, p + dt / 1.6);
      if (next >= 1 && setLit) setLit(true);
      return next;
    });
    raf.current = requestAnimationFrame(tick);
  }, [setLit]);

  const startHold = (e) => {
    e.preventDefault();
    if (progress >= 1) return;
    holding.current = true;
    lastT.current = 0;
    raf.current = requestAnimationFrame(tick);
  };
  const stopHold = () => {
    holding.current = false;
    if (raf.current) cancelAnimationFrame(raf.current);
    // decay back if not fully lit
    if (progress < 1) {
      const decayInterval = setInterval(() => {
        setProgress((p) => {
          if (p <= 0 || holding.current) { clearInterval(decayInterval); return Math.max(0, p); }
          const next = Math.max(0, p - 0.04);
          if (next === 0) clearInterval(decayInterval);
          return next;
        });
      }, 30);
    }
  };

  React.useEffect(() => () => { if (raf.current) cancelAnimationFrame(raf.current); }, []);

  const isLit = progress >= 1;
  const showHint = !isLit && progress < 0.05;

  return (
    <div style={{
      flex: 1, background: bg,
      padding: '100px 24px 24px',
      display: 'flex', flexDirection: 'column',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <MetaLabel color={mid}>06 · YOUR CANDLE</MetaLabel>
      <div style={{
        marginTop: 18,
        fontFamily: FONTS.serif, fontSize: 38, lineHeight: 1.0,
        letterSpacing: -0.6, color: ink, fontWeight: 500,
      }}>
        {isLit ? 'It is lit.' : 'Light it.'}
      </div>
      <div style={{
        marginTop: 10,
        fontFamily: FONTS.sans, fontSize: 13, lineHeight: 1.55, color: mid,
        maxWidth: 300,
        opacity: showHint ? 1 : 0.5,
        transition: 'opacity 0.3s',
      }}>
        {isLit
          ? 'Read, study, write — the wick stays tall. Scroll, and it shortens.'
          : 'Press and hold the wick.'}
      </div>

      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative',
        marginTop: 8,
      }}>
        {/* press target — invisible larger hit area over the wick */}
        <div
          onMouseDown={startHold}
          onMouseUp={stopHold}
          onMouseLeave={stopHold}
          onTouchStart={startHold}
          onTouchEnd={stopHold}
          onTouchCancel={stopHold}
          style={{
            position: 'absolute',
            inset: 0,
            cursor: isLit ? 'default' : 'pointer',
            userSelect: 'none',
            touchAction: 'none',
            zIndex: 2,
          }}
        />
        <div style={{
          position: 'relative',
          pointerEvents: 'none',
        }}>
          <Candle
            size={240}
            lit={progress > 0.02}
            flameProgress={progress}
            wax
            glow={progress > 0.5}
            sway={isLit}
          />
          {/* progress ring under candle while holding */}
          {!isLit && progress > 0 && (
            <svg
              width={240} height={240}
              viewBox="0 0 100 100"
              style={{
                position: 'absolute',
                left: '50%', bottom: -8,
                transform: 'translateX(-50%)',
                pointerEvents: 'none',
                opacity: 0.85,
              }}
            >
              <circle
                cx="50" cy="50" r="22"
                fill="none"
                stroke={isDark ? 'rgba(242,235,217,0.12)' : 'rgba(20,18,14,0.08)'}
                strokeWidth="1.4"
              />
              <circle
                cx="50" cy="50" r="22"
                fill="none"
                stroke={accent}
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeDasharray={`${progress * 138.2} 138.2`}
                transform="rotate(-90 50 50)"
                style={{ transition: 'stroke-dasharray 0.05s linear' }}
              />
            </svg>
          )}
        </div>

        {/* ground line */}
        <div style={{
          position: 'absolute',
          bottom: 14,
          left: '15%', right: '15%',
          height: 1,
          background: isDark ? 'rgba(242,235,217,0.18)' : COLORS.lineDim,
        }}/>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Screen 7 — Light it / permissions
// ─────────────────────────────────────────────────────────────────────

function ScreenLightIt({ variant, perms, togglePerm }) {
  const isDark = variant === 'candlelight';
  const bg = isDark ? COLORS.night : COLORS.bgCream;
  const ink = isDark ? COLORS.cream : COLORS.ink;
  const mid = isDark ? COLORS.creamMid : COLORS.inkMid;
  const line = isDark ? 'rgba(242,235,217,0.14)' : COLORS.lineDim;
  const card = isDark ? 'rgba(242,235,217,0.04)' : COLORS.bgCard;

  const items = [
    { id: 'usage', name: 'Usage Access',
      desc: 'So Ratio can see when you use a productive app — passively. No logging, no check-offs.' },
    { id: 'a11y', name: 'Accessibility Service',
      desc: 'So Ratio can show the block screen when your balance is empty.' },
  ];

  return (
    <div style={{
      flex: 1, background: bg,
      padding: '100px 24px 16px',
      display: 'flex', flexDirection: 'column',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* faint candle in the background */}
      <div style={{
        position: 'absolute',
        top: 80, right: -60,
        opacity: 0.18,
        pointerEvents: 'none',
      }}>
        <Candle size={300} lit glow={false} wax sway={false}/>
      </div>

      <div style={{
        fontFamily: FONTS.serif, fontSize: 38, lineHeight: 1.0,
        letterSpacing: -0.6, color: ink, fontWeight: 500, position: 'relative',
      }}>
        Two flicks
      </div>
      <div style={{
        fontFamily: FONTS.serif, fontSize: 38, lineHeight: 1.0,
        letterSpacing: -0.6, color: mid, fontWeight: 400, fontStyle: 'italic',
      }}>
        and you're lit.
      </div>

      <div style={{
        marginTop: 22, display: 'flex', flexDirection: 'column', gap: 10,
        position: 'relative',
      }}>
        {items.map((it, i) => {
          const on = !!perms[it.id];
          return (
            <div key={it.id} style={{
              border: `1px solid ${on ? ink : line}`,
              background: card,
              borderRadius: 16,
              padding: '14px 14px',
              display: 'flex', alignItems: 'flex-start', gap: 14,
            }}>
              <div style={{
                width: 28, height: 28, borderRadius: 999,
                background: on ? ink : (isDark ? 'rgba(242,235,217,0.08)' : COLORS.lineSoft),
                color: on ? (isDark ? COLORS.night : COLORS.bgCream) : ink,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: FONTS.mono, fontSize: 11, fontWeight: 700,
                flexShrink: 0, marginTop: 2,
              }}>
                {String(i + 1).padStart(2, '0')}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{
                  fontFamily: FONTS.sans, fontSize: 15, fontWeight: 500, color: ink,
                  display: 'flex', alignItems: 'center', gap: 8,
                }}>
                  {it.name}
                  {on && (
                    <span style={{
                      fontFamily: FONTS.mono, fontSize: 9, letterSpacing: 1.4,
                      textTransform: 'uppercase', color: mid,
                    }}>· granted</span>
                  )}
                </div>
                <div style={{
                  marginTop: 4,
                  fontFamily: FONTS.sans, fontSize: 13, lineHeight: 1.5, color: mid,
                  maxWidth: 270,
                }}>
                  {it.desc}
                </div>
                {!on && (
                  <button
                    onClick={() => togglePerm(it.id)}
                    style={{
                      marginTop: 10,
                      appearance: 'none', border: `1px solid ${line}`,
                      background: 'transparent', color: ink,
                      padding: '6px 14px', borderRadius: 999,
                      fontFamily: FONTS.sans, fontSize: 12, fontWeight: 500,
                      cursor: 'pointer',
                    }}
                  >
                    Grant in Settings
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ flex: 1 }}/>
      <div style={{
        fontFamily: FONTS.sans, fontSize: 12, lineHeight: 1.5, color: mid,
        textAlign: 'center', marginBottom: 4,
      }}>
        Both can be revoked any time from your phone's settings.
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Time-choice screens — single-select, 4 options each
// (current scrolling time / desired productive time)
// ─────────────────────────────────────────────────────────────────────

function ScreenTimeChoice({
  variant,
  title1, title2,
  options,
  selected, setSelected,
}) {
  const isDark = variant === 'candlelight';
  const bg = isDark ? COLORS.night : COLORS.bgCream;
  const ink = isDark ? COLORS.cream : COLORS.ink;
  const mid = isDark ? COLORS.creamMid : COLORS.inkMid;
  const line = isDark ? 'rgba(242,235,217,0.18)' : COLORS.lineDim;
  const card = isDark ? 'rgba(242,235,217,0.04)' : COLORS.bgCard;

  return (
    <div style={{
      flex: 1, background: bg,
      padding: '100px 28px 16px',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{
        fontFamily: FONTS.serif, fontSize: 38, lineHeight: 1.0,
        letterSpacing: -0.6, color: ink, fontWeight: 500,
      }}>
        {title1}
      </div>
      <div style={{
        fontFamily: FONTS.serif, fontSize: 38, lineHeight: 1.0,
        letterSpacing: -0.6, color: mid, fontWeight: 400, fontStyle: 'italic',
      }}>
        {title2}
      </div>

      <div style={{
        marginTop: 28, display: 'flex', flexDirection: 'column', gap: 10,
      }}>
        {options.map((o) => {
          const sel = selected === o.id;
          return (
            <button
              key={o.id}
              onClick={() => setSelected(o.id)}
              style={{
                appearance: 'none', textAlign: 'left',
                border: `1px solid ${sel ? ink : line}`,
                background: card,
                padding: '16px 18px',
                borderRadius: 16,
                display: 'flex', alignItems: 'center', gap: 14,
                cursor: 'pointer',
                boxShadow: sel
                  ? (isDark ? '0 0 0 2px rgba(243,156,28,0.25)' : '0 0 0 2px rgba(28,28,26,0.06)')
                  : 'none',
                transition: 'all 0.15s',
              }}
            >
              <div style={{
                fontFamily: FONTS.serif, fontSize: 30, lineHeight: 1.0,
                color: ink, fontWeight: 500, letterSpacing: -0.6,
                minWidth: 96,
              }}>
                {o.time}
              </div>
              <div style={{
                flex: 1,
                fontFamily: FONTS.sans, fontSize: 13, color: mid, lineHeight: 1.4,
              }}>
                {o.desc}
              </div>
              <Tick selected={sel} variant={variant}/>
            </button>
          );
        })}
      </div>

      <div style={{ flex: 1 }}/>
    </div>
  );
}

const SCROLL_OPTIONS = [
  { id: 'lt1', time: '< 1 hr',   desc: 'A light dusting.' },
  { id: '1to2', time: '1–2 hrs', desc: 'Average for most days.' },
  { id: '2to4', time: '2–4 hrs', desc: 'A real chunk of the day.' },
  { id: 'gt4', time: '4+ hrs',   desc: 'It\'s eating the day.' },
];

const PRODUCTIVE_OPTIONS = [
  { id: '15m', time: '15 min', desc: 'Just enough to start the wick.' },
  { id: '30m', time: '30 min', desc: 'A short, steady burn.' },
  { id: '1h',  time: '1 hr',   desc: 'A real session — book or notes.' },
  { id: '2h',  time: '2+ hrs', desc: 'Going long.' },
];

// ─────────────────────────────────────────────────────────────────────
// Top bar — Skip + progress + back affordance
// ─────────────────────────────────────────────────────────────────────

function TopBar({ step, total, dark, onSkip }) {
  const isDark = dark;
  const ink = isDark ? COLORS.cream : COLORS.ink;
  const mid = isDark ? COLORS.creamMid : COLORS.inkMid;
  return (
    <div style={{
      position: 'absolute', top: 64, left: 24, right: 24,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      zIndex: 5,
    }}>
      <ProgressDots step={step} total={total} dark={isDark}/>
      {onSkip && step < total - 1 && (
        <button
          onClick={onSkip}
          style={{
            appearance: 'none', border: 'none', background: 'transparent',
            fontFamily: FONTS.mono, fontSize: 10, letterSpacing: 1.6,
            textTransform: 'uppercase',
            color: mid, cursor: 'pointer', padding: 4,
          }}
        >Skip</button>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Top-level flow component
// ─────────────────────────────────────────────────────────────────────

function OnboardingFlow({
  variant = 'editorial',
  pickerLayout = 'list',
  buttonStyle = 'pill',
  initialStep = 0,
}) {
  const TOTAL = 5;
  const [step, setStep] = React.useState(() => Math.min(Math.max(0, initialStep), TOTAL - 1));
  const [scrollTime, setScrollTime] = React.useState(null);
  const [productiveTime, setProductiveTime] = React.useState(null);
  const [focus, setFocus] = React.useState(1);
  const [earn, setEarn] = React.useState(1);
  const [perms, setPerms] = React.useState({ usage: false, a11y: false });

  const isDark = variant === 'candlelight';
  const bg = isDark ? COLORS.night : COLORS.bgCream;

  const next = () => setStep((s) => Math.min(TOTAL - 1, s + 1));
  const back = () => setStep((s) => Math.max(0, s - 1));
  const skip = () => setStep(TOTAL - 1);

  // Each step's primary button label and gating
  const stepConfig = [
    { primary: 'Begin' },
    { primary: 'Show me how' },
    { primary: 'Continue', disabled: scrollTime === null },
    { primary: 'Continue', disabled: productiveTime === null },
    { primary: 'Light my candle' },
  ];

  const cur = stepConfig[step];

  return (
    <div style={{
      width: '100%', height: '100%',
      display: 'flex', flexDirection: 'column',
      background: bg,
      position: 'relative',
      fontFeatureSettings: '"ss01"',
    }}>
      <TopBar step={step} total={TOTAL} dark={isDark} onSkip={step < TOTAL - 1 ? skip : null}/>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        {step === 0 && <ScreenCandleGlow variant={variant}/>}
        {step === 1 && <ScreenManifesto variant={variant}/>}
        {step === 2 && (
          <ScreenTimeChoice
            variant={variant}
            title1="How much time"
            title2="do you scroll?"
            options={SCROLL_OPTIONS}
            selected={scrollTime}
            setSelected={setScrollTime}
          />
        )}
        {step === 3 && (
          <ScreenTimeChoice
            variant={variant}
            title1="How much time"
            title2="do you want back?"
            options={PRODUCTIVE_OPTIONS}
            selected={productiveTime}
            setSelected={setProductiveTime}
          />
        )}
        {step === 4 && (
          <ScreenRatio variant={variant}
            focus={focus} earn={earn}
            setFocus={setFocus} setEarn={setEarn}/>
        )}
      </div>

      <BottomBar
        step={step} total={TOTAL}
        primary={cur.primary}
        disabled={cur.disabled}
        onPrimary={next}
        onBack={step > 0 ? back : null}
        variant={variant}
        style={buttonStyle}
        hideProgress
      />
    </div>
  );
}

Object.assign(window, {
  OnboardingFlow,
  // shared primitives reused by paywall-flow.jsx
  MetaLabel, BottomBar, Tick,
  COLORS, FONTS,
});
