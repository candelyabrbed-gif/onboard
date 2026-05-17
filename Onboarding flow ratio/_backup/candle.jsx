// Candle.jsx — the Ratio mascot. Faithful trace of the reference logo.
// Brand colors from logo: body #F4D08C (warm cream), flame #F39C1C (amber), wick #1A1A18.
//
// Two added details (per user direction): a small wax drip on the side, and a
// blackened wick base / charred nub. Kept subtle.
//
// Props:
//   size           — overall height in px (1080 viewBox)
//   lit            — show + animate the flame
//   flameProgress  — 0..1, used by the press-and-hold step to grow the flame in
//   wax            — show the drip detail (default true)
//   glow           — show a soft warm halo behind the flame (default false)
//   sway           — flame sway / flicker animation (default true when lit)

function Candle({
  size = 200,
  lit = true,
  flameProgress = 1,
  wax = true,
  glow = false,
  sway = true,
  style = {},
}) {
  const id = React.useId().replace(/[:]/g, '');
  const flameId = `flame-grad-${id}`;
  const bodyId  = `body-grad-${id}`;
  const dripId  = `drip-grad-${id}`;
  const glowId  = `glow-${id}`;
  const swayClass = sway && lit ? `candle-sway-${id}` : '';

  // flame progress drives both opacity and scale (grow upward from wick base)
  const fp = Math.max(0, Math.min(1, flameProgress));
  const flameOpacity = fp;
  const flameScale = 0.05 + 0.95 * fp;

  return (
    <div style={{ width: size, height: size, position: 'relative', ...style }}>
      <style>{`
        @keyframes ${swayClass || 'noop-' + id} {
          0%, 100% { transform: rotate(-1.4deg) scaleY(1); }
          25%      { transform: rotate(1.6deg)  scaleY(1.02); }
          50%      { transform: rotate(-0.6deg) scaleY(0.99); }
          75%      { transform: rotate(1.2deg)  scaleY(1.01); }
        }
        .${swayClass} {
          transform-origin: 470px 440px;
          animation: ${swayClass} 2.6s ease-in-out infinite;
        }
        @keyframes glow-pulse-${id} {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50%      { opacity: 0.9; transform: scale(1.06); }
        }
      `}</style>
      <svg
        viewBox="0 0 1080 1080"
        width={size}
        height={size}
        style={{ display: 'block', overflow: 'visible' }}
      >
        <defs>
          {/* Flame — warm amber, no harsh stops, like reference */}
          <linearGradient id={flameId} x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%"   stopColor="#FBB840" />
            <stop offset="60%"  stopColor="#F39C1C" />
            <stop offset="100%" stopColor="#E07F08" />
          </linearGradient>
          {/* Body — flat cream like reference, very subtle gradient */}
          <linearGradient id={bodyId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%"   stopColor="#F8DCA4" />
            <stop offset="50%"  stopColor="#F4D08C" />
            <stop offset="100%" stopColor="#EAC079" />
          </linearGradient>
          <linearGradient id={dripId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%"   stopColor="#F4D08C" />
            <stop offset="100%" stopColor="#DDB263" />
          </linearGradient>
          {glow && (
            <radialGradient id={glowId} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%"   stopColor="#FFD37A" stopOpacity="0.6" />
              <stop offset="55%"  stopColor="#F8A93B" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#F8A93B" stopOpacity="0" />
            </radialGradient>
          )}
        </defs>

        {/* Soft glow halo around flame */}
        {glow && lit && fp > 0.1 && (
          <circle
            cx="470" cy="290" r="380"
            fill={`url(#${glowId})`}
            opacity={fp}
            style={{
              transformOrigin: '470px 290px',
              animation: `glow-pulse-${id} 3.5s ease-in-out infinite`,
            }}
          />
        )}

        {/* CANDLE BODY — traced from reference.
            Top edge wavy/melted (peak around x=420 at y=438, dips to y=480 around x=545).
            Sides nearly vertical, slight outward bulge near bottom-left.
            Bottom rounded but mostly flat. */}
        <path
          d="M 415 440
             C 412 442 410 446 412 452
             C 414 470 414 478 408 488
             C 401 498 393 510 391 530
             C 388 580 384 660 378 740
             C 374 800 370 860 376 895
             C 384 908 410 912 445 911
             C 480 911 510 911 540 906
             C 553 875 552 820 548 760
             C 542 670 542 580 545 490
             C 546 476 540 470 532 478
             C 522 488 510 484 500 472
             C 492 462 478 458 466 470
             C 454 480 442 472 432 460
             C 425 450 420 444 415 440 Z"
          fill={`url(#${bodyId})`}
        />

        {/* WAX DRIP — subtle, runs INSIDE the body silhouette, just slightly darker shading */}
        {wax && (
          <path
            d="M 532 478
               C 535 540 540 620 538 700
               C 537 740 545 750 547 720
               C 550 640 547 555 542 482
               C 540 474 533 472 532 478 Z"
            fill={`url(#${dripId})`}
            opacity="0.55"
          />
        )}

        {/* WICK + charred base — wick is always visible, slight diagonal like reference */}
        <g>
          {/* small dark "well" where wick meets wax */}
          <ellipse cx="468" cy="461" rx="18" ry="4" fill="#3A2A14" opacity="0.45" />
          {/* wick stem — slight diagonal lean (reference goes from ~470/461 up to ~459/391) */}
          <path
            d="M 470 461 C 466 440 462 415 459 391"
            stroke="#1A1A18"
            strokeWidth="11"
            strokeLinecap="round"
            fill="none"
          />
          {/* charred / blackened base nub — added detail */}
          <ellipse cx="470" cy="458" rx="8" ry="5" fill="#0E0E0C" />
        </g>

        {/* FLAME — teardrop, traced from reference (peak ~470,154; widest ~118 at y=334; meets wick ~y=434).
            Scales + fades by flameProgress for the press-and-hold lighting. */}
        {lit && fp > 0 && (
          <g
            style={{
              opacity: flameOpacity,
              transform: `scale(${flameScale})`,
              transformOrigin: '470px 432px',
              transition: 'transform 0.18s ease-out, opacity 0.18s ease-out',
            }}
          >
            <g className={swayClass}>
              {/* outer flame */}
              <path
                d="M 470 154
                   C 442 220 414 280 410 330
                   C 408 380 432 420 470 432
                   C 508 420 530 380 528 330
                   C 524 280 498 220 470 154 Z"
                fill={`url(#${flameId})`}
              />
              {/* inner brighter core */}
              <path
                d="M 470 220
                   C 454 270 442 305 444 340
                   C 446 375 458 395 470 398
                   C 482 395 494 375 496 340
                   C 498 305 486 270 470 220 Z"
                fill="#FFE4A0"
                opacity="0.7"
              />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}

// Tiny inline version (mascot in corners, watermarks, list items)
function CandleMark({ size = 28, lit = true }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block' }}>
      {lit && (
        <path
          d="M12 2c-1.6 3.2 -3 5.4 -3 7.6 C9 11.8 10.4 13 12 13 s3-1.2 3-3.4 C15 7.4 13.6 5.2 12 2z"
          fill="#F39C1C"
        />
      )}
      <path d="M12 13.2 L12 9.6" stroke="#1A1A18" strokeWidth="1" strokeLinecap="round"/>
      <path
        d="M9.4 13.6 C9.2 16 9 19 9.4 21 C10 22 14 22 14.6 21 C15 19 14.8 16 14.6 13.6 C14.4 13 13 13 12 13.2 C11 13 9.6 13 9.4 13.6 Z"
        fill="#F4D08C"
      />
      <ellipse cx="12" cy="13.4" rx="1.6" ry="0.4" fill="#0E0E0C"/>
    </svg>
  );
}

Object.assign(window, { Candle, CandleMark });
