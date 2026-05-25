// Candle.jsx — Ratio mascot.
// Uses the real `candle-noflame.png` artwork as the body+wick base, then overlays
// an SVG flame + soft glow + a few rising ember sparks. Everything actually animates.
//
// Layout: the wrapper IS the candle (no surrounding empty box). `size` is the
// candle's HEIGHT in CSS px; width is derived from the artwork's natural aspect.
// The PNG and SVG share a tight 287×843 viewBox cropped around the candle so
// the candle fills the frame and centers cleanly in any parent.
//
// Internal coords:
//   PNG candle bbox    x[363..550] y[390..910]   wick tip ≈ (458, 390)
//   Flame is drawn in original (469-centric) coords then translated by
//   (-11, -47) so its base lands exactly on the wick tip.
//
// Props:
//   size           — height in px (candle width = size * 287/843)
//   lit            — show + animate the flame and sparks
//   flameProgress  — 0..1, used by the press-and-hold step to grow the flame in
//   glow           — stronger warm halo behind the flame
//   sway           — flame sway / flicker (default true)

const CANDLE_ASPECT = 287 / 843; // viewBox aspect
const CANDLE_VB     = "313 87 287 843";

function Candle({
  size = 200,
  lit = true,
  flameProgress = 1,
  wax = true, // kept for API compatibility
  glow = false,
  sway = true,
  style = {},
}) {
  const id = React.useId().replace(/[:]/g, '');
  const fp = Math.max(0, Math.min(1, flameProgress));
  // shapeT — drives the flame GEOMETRY (not scale). At low fp the flame is
  // a short round bulb sitting on the wick (reads as a real small flame).
  // At high fp it's the full elongated teardrop. We interpolate the path
  // control points instead of scaling, so a "catching" flame doesn't look
  // like a frozen tiny version of the "roaring" one.
  const shapeT = fp;
  // Only the entrance lighting moment uses scale (fp 0 → ~0.05). After
  // that the path itself sets the size.
  const flameScale = fp < 0.05 ? fp / 0.05 : 1;

  // Path control points — interpolated from "round bulb" (shapeT=0)
  // to "tall teardrop" (shapeT=1).
  const L = (a, b) => a + (b - a) * shapeT;
  // Outer flame
  const oTipY     = L(330, 154);  // top of flame
  const oWaistY   = L(370, 305);  // bulge waist
  const oNearTipY = L(348, 230);  // control point near tip
  const oSideLX   = L(438, 400);  // left widest x
  const oSideRX   = L(500, 538);  // right widest x
  const oSideMidY = L(395, 370);  // y at widest
  const oBaseTuck = L(425, 415);  // tuck-in toward base
  const oPath = `
    M 469 ${oTipY}
    C ${L(444,430)} ${oNearTipY}, ${oSideLX} ${oWaistY}, ${oSideLX} ${oSideMidY}
    C ${oSideLX} ${oBaseTuck}, ${L(444,432)} 437, 469 437
    C ${L(494,506)} 437, ${oSideRX} ${oBaseTuck}, ${oSideRX} ${oSideMidY}
    C ${oSideRX} ${oWaistY}, ${L(494,508)} ${oNearTipY}, 469 ${oTipY} Z
  `;
  // Inner flame (brighter core) — same shape, tighter & a bit lower
  const iTipY    = L(370, 250);
  const iWaistY  = L(388, 340);
  const iSideLX  = L(450, 430);
  const iSideRX  = L(488, 508);
  const iMidY    = L(400, 380);
  const iBaseY   = L(420, 415);
  const iPath = `
    M 469 ${iTipY}
    C ${L(456,446)} ${L(380,295)}, ${iSideLX} ${iWaistY}, ${iSideLX} ${iMidY}
    C ${iSideLX} ${iBaseY}, ${L(456,448)} 432, 469 432
    C ${L(482,490)} 432, ${iSideRX} ${iBaseY}, ${iSideRX} ${iMidY}
    C ${iSideRX} ${iWaistY}, ${L(482,492)} ${L(380,295)}, 469 ${iTipY} Z
  `;
  // Hot white center
  const cCY = L(412, 395);
  const cRX = L(8, 14);
  const cRY = L(10, 22);
  // Sway/flicker amplitude scales with size — small flames barely move
  const swayMul  = 0.35 + 0.65 * shapeT;
  const flickAmp = (1 + 2 * shapeT).toFixed(2); // px of vertical jiggle

  const swayKey  = `sway-${id}`;
  const flickKey = `flick-${id}`;
  const glowKey  = `glow-${id}`;

  // Ember sparks — coords are in PRE-shift PNG space; the wrapping <g> shifts them.
  const sparks = [
    { cx: 469, cy: 210, rx: 2.6, ry: 6.0, dx:  4, dy: 130, dur: 2.4, delay: 0.0 },
    { cx: 432, cy: 250, rx: 2.0, ry: 4.0, dx: -8, dy: 150, dur: 2.9, delay: 0.6 },
    { cx: 508, cy: 240, rx: 2.0, ry: 4.0, dx:  9, dy: 140, dur: 2.7, delay: 1.1 },
    { cx: 412, cy: 320, rx: 2.8, ry: 5.0, dx:-12, dy: 170, dur: 3.1, delay: 1.6 },
    { cx: 528, cy: 310, rx: 2.4, ry: 4.6, dx: 13, dy: 165, dur: 3.0, delay: 2.0 },
  ];

  const sparkAnims = sparks.map((s, i) => `
    @keyframes spark-${id}-${i} {
      0%   { transform: translate(0, 0)              scale(1);    opacity: 0; }
      10%  { transform: translate(${s.dx*0.15}px, -${s.dy*0.1}px)  scale(1);    opacity: 0.9; }
      55%  { transform: translate(${s.dx*0.6}px,  -${s.dy*0.6}px)  scale(0.9);  opacity: 0.85; }
      100% { transform: translate(${s.dx}px,      -${s.dy}px)      scale(0.4);  opacity: 0; }
    }
  `).join('\n');

  const width = Math.round(size * CANDLE_ASPECT);

  return (
    <div style={{
      width: width,
      height: size,
      position: 'relative',
      overflow: 'visible',
      ...style,
    }}>
      <style>{`
        @keyframes ${swayKey} {
          0%, 100% { transform: rotate(${(-2 * swayMul).toFixed(2)}deg)   scaleY(${(1 - 0.015 * swayMul).toFixed(3)}); }
          25%      { transform: rotate(${(2.4 * swayMul).toFixed(2)}deg)  scaleY(${(1 + 0.035 * swayMul).toFixed(3)}); }
          50%      { transform: rotate(${(-0.8 * swayMul).toFixed(2)}deg) scaleY(${(1 - 0.015 * swayMul).toFixed(3)}); }
          75%      { transform: rotate(${(1.6 * swayMul).toFixed(2)}deg)  scaleY(${(1 + 0.020 * swayMul).toFixed(3)}); }
        }
        @keyframes ${flickKey} {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-${flickAmp}px); }
        }
        @keyframes ${glowKey} {
          0%, 100% { opacity: 0.55; transform: scale(1);    }
          50%      { opacity: 0.95; transform: scale(1.08); }
        }
        ${sparkAnims}
      `}</style>

      <svg
        viewBox={CANDLE_VB}
        width={width}
        height={size}
        preserveAspectRatio="xMidYMid meet"
        overflow="visible"
        style={{
          position: 'absolute',
          inset: 0,
          display: 'block',
          overflow: 'visible',
          pointerEvents: 'none',
        }}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`halo-${id}`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%"   stopColor="#FFD37A" stopOpacity="0.75" />
            <stop offset="55%"  stopColor="#F8A93B" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#F8A93B" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`flame-outer-${id}`} x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%"   stopColor="#FBB840" />
            <stop offset="55%"  stopColor="#F39C1C" />
            <stop offset="100%" stopColor="#E07F08" />
          </linearGradient>
          <radialGradient id={`flame-inner-${id}`} cx="0.5" cy="0.62" r="0.5">
            <stop offset="0%"   stopColor="#FFF1B8" stopOpacity="1" />
            <stop offset="60%"  stopColor="#FFD400" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#FFD400" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Candle body + wick — inline vector from vectorsss.svg.
            Source SVG is on a 4000×4000 canvas; we transform so the wick tip
            (source 1940,1435) lands at viewBox (458,390) — the same spot the
            old PNG wick tip occupied — so the flame layout above is unchanged.
            Wick is drawn first; body is drawn over it so only the protruding
            wick is visible. */}
        <g transform="translate(4.04 54.21) scale(0.234)">
          <path fill="#222222" d="m1895 1675c0 0-12.31-176.35-17-195-4.69-18.65 7.68-72 62-45 0 0 80.72 109.23 77 289-3.72 179.77-61 44-61 44z"/>
          <path fill="#ffd68b" d="m1550 1838c0 0-39.94-360.33 311-188 98.35 52.18 91.84 51.78 178 69 0 0 81.88-0.15 132-3 50.12-2.85 89.89 29.06 123 109 0 0 19.02 162.27-4.1 234.46-20.69 64.6-23.04 248.6-24.9 356.54-4.35 252.05-18.37 985.23 6 1124 24.43 139.11-91.66 163.99-208.94 175.72-260.16 26.04-683.34-72.12-551.23-52.93 0 0-61.47-51.59-52.69-129.52 5.59-49.58 91.86-1695.27 91.86-1695.27z"/>
        </g>

        {/* Flame + glow + sparks — translate puts the flame base ~40% down into the wick */}
        <g transform="translate(-8 -14)">
          {/* Soft warm halo behind flame */}
          {lit && fp > 0.05 && (
            <circle
              cx="469" cy="290" r="220"
              fill={`url(#halo-${id})`}
              opacity={fp * (glow ? 1 : 0.5)}
              style={{
                transformOrigin: '469px 290px',
                animation: `${glowKey} 3.6s ease-in-out infinite`,
              }}
            />
          )}

          {/* Flame group: scales-in with flameProgress, sways, flickers */}
          {lit && fp > 0 && (
            <g
              style={{
                opacity: 1,
                transform: `scale(${flameScale})`,
                transformOrigin: '469px 437px',
                transition: 'transform 0.22s ease-out, opacity 0.22s ease-out',
              }}
            >
              <g
                style={{
                  transformOrigin: '469px 437px',
                  animation: sway ? `${swayKey} 2.4s ease-in-out infinite` : 'none',
                }}
              >
                <g
                  style={{
                    transformOrigin: '469px 437px',
                    animation: `${flickKey} 0.5s ease-in-out infinite`,
                  }}
                >
                  {/* outer flame — interpolated shape */}
                  <path
                    d={oPath}
                    fill={`url(#flame-outer-${id})`}
                    style={{ transition: 'd 0.18s ease-out' }}
                  />
                  {/* inner brighter core — interpolated shape */}
                  <path
                    d={iPath}
                    fill={`url(#flame-inner-${id})`}
                    style={{ transition: 'd 0.18s ease-out' }}
                  />
                  {/* hot center — scales with shape */}
                  <ellipse cx="469" cy={cCY} rx={cRX} ry={cRY} fill="#FFFFFF" opacity="0.55" />
                </g>
              </g>
            </g>
          )}

          {/* Floating ember sparks */}
          {lit && fp > 0.4 && sparks.map((s, i) => (
            <ellipse
              key={i}
              cx={s.cx}
              cy={s.cy}
              rx={s.rx}
              ry={s.ry}
              fill="#E8740C"
              style={{
                transformBox: 'fill-box',
                transformOrigin: 'center',
                animation: `spark-${id}-${i} ${s.dur}s ease-out ${s.delay}s infinite`,
                willChange: 'transform, opacity',
              }}
            />
          ))}
        </g>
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
