import type { CSSProperties } from 'react';
import { SceneBackdrop, WallpaperMotif } from '../utils/backgrounds';

interface WallpaperSceneArtProps {
  backdrop: SceneBackdrop;
  className?: string;
  style?: CSSProperties;
}

function MotifIllustration({
  motif,
  accent,
}: {
  motif: WallpaperMotif;
  accent: string;
}) {
  switch (motif) {
    case 'train-window':
      return (
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <defs>
            <linearGradient id="tw-seat" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#14111a" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#07070c" stopOpacity="0.98" />
            </linearGradient>
          </defs>
          {/* Passing distant city glow & poles outside window */}
          <circle cx="520" cy="410" r="34" fill={accent} fillOpacity="0.35" />
          <circle cx="890" cy="390" r="24" fill="#93c5fd" fillOpacity="0.28" />
          <circle cx="1120" cy="430" r="42" fill={accent} fillOpacity="0.24" />
          <rect x="0" y="485" width="1600" height="415" fill="#090b12" fillOpacity="0.55" />
          {/* Train window frame */}
          <path
            d="M0 0 H1600 V900 H0 Z M250 130 Q250 95 285 95 H1315 Q1350 95 1350 130 V595 Q1350 630 1315 630 H285 Q250 630 250 595 Z"
            fill="url(#tw-seat)"
            fillRule="evenodd"
          />
          <rect x="786" y="95" width="28" height="535" fill="#0b0a10" />
          {/* Warm overhead sconce lamp */}
          <ellipse cx="1450" cy="245" rx="68" ry="18" fill={accent} fillOpacity="0.25" />
          <rect x="1425" y="210" width="50" height="24" rx="10" fill={accent} fillOpacity="0.85" />
          {/* Steaming mug on window sill */}
          <rect x="360" y="576" width="64" height="52" rx="8" fill="#e2e8f0" fillOpacity="0.85" />
          <path d="M380 562 Q370 538 386 520 M402 562 Q412 536 396 516" stroke="#fff" strokeWidth="4" strokeOpacity="0.38" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'city-balcony':
      return (
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          {/* City skyline */}
          <path
            d="M0 900 V540 H140 V410 H290 V510 H410 V330 H580 V470 H720 V290 H890 V480 H1040 V370 H1190 V490 H1340 V310 H1490 V450 H1600 V900 Z"
            fill="#070912"
            fillOpacity="0.72"
          />
          {/* Tiny lit building windows */}
          <g fill={accent} fillOpacity="0.52">
            <rect x="445" y="370" width="16" height="22" />
            <rect x="485" y="420" width="16" height="22" />
            <rect x="760" y="340" width="18" height="24" />
            <rect x="815" y="390" width="18" height="24" />
            <rect x="1080" y="420" width="16" height="22" />
            <rect x="1375" y="365" width="18" height="24" />
          </g>
          {/* Fairy lights wire */}
          <path d="M0 120 Q420 265 820 140 T1600 130" stroke="#1e293b" strokeWidth="5" fill="none" />
          {[160, 320, 480, 650, 820, 990, 1160, 1340, 1490].map((cx, i) => (
            <g key={cx}>
              <circle cx={cx} cy={175 + (i % 3) * 24} r="28" fill={accent} fillOpacity="0.22" />
              <circle cx={cx} cy={175 + (i % 3) * 24} r="7" fill={accent} fillOpacity="0.92" />
            </g>
          ))}
          {/* Balcony railing */}
          <rect x="0" y="655" width="1600" height="18" fill="#090b10" />
          <rect x="0" y="673" width="1600" height="227" fill="#06070c" fillOpacity="0.88" />
        </svg>
      );

    case 'greenhouse':
      return (
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          {/* Glasshouse steel ribs */}
          <path d="M800 50 V900 M260 120 L520 900 M1340 120 L1080 900 M0 280 H1600 M0 520 H1600" stroke="#0b1412" strokeWidth="14" strokeOpacity="0.72" />
          <path d="M120 900 V340 Q800 20 1480 340 V900" stroke="#09110f" strokeWidth="22" fill="none" strokeOpacity="0.82" />
          {/* Hanging lamps */}
          {[420, 800, 1180].map((x, idx) => (
            <g key={x}>
              <line x1={x} y1="0" x2={x} y2={240 + idx * 18} stroke="#0a0f0d" strokeWidth="4" />
              <circle cx={x} cy={255 + idx * 18} r="58" fill={accent} fillOpacity="0.24" />
              <circle cx={x} cy={255 + idx * 18} r="13" fill={accent} fillOpacity="0.92" />
            </g>
          ))}
          {/* Lush botanical silhouettes */}
          <path d="M0 900 Q150 640 310 740 Q420 590 560 760 Q680 650 820 900 Z" fill="#06120e" fillOpacity="0.85" />
          <path d="M840 900 Q990 650 1120 750 Q1290 580 1440 730 Q1530 670 1600 790 V900 Z" fill="#06120e" fillOpacity="0.88" />
        </svg>
      );

    case 'bakery-lamp':
    case 'retro-desk':
    case 'crt-desk':
      return (
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          {/* Rainy backdrop window */}
          <rect x="210" y="90" width="660" height="440" rx="14" fill="#080d16" fillOpacity="0.62" stroke="#1f2430" strokeWidth="18" />
          <line x1="540" y1="90" x2="540" y2="530" stroke="#1f2430" strokeWidth="14" />
          {/* Wooden desk */}
          <rect x="0" y="610" width="1600" height="290" fill="#120d0c" fillOpacity="0.9" />
          {/* Desk lamp / CRT glow */}
          <ellipse cx="1150" cy="480" rx="220" ry="150" fill={accent} fillOpacity="0.22" />
          {motif === 'crt-desk' ? (
            <g>
              <rect x="970" y="340" width="320" height="240" rx="20" fill="#1d2228" />
              <rect x="996" y="366" width="246" height="178" rx="14" fill={accent} fillOpacity="0.28" stroke={accent} strokeOpacity="0.65" strokeWidth="3" />
              <line x1="1015" y1="420" x2="1220" y2="420" stroke={accent} strokeOpacity="0.55" strokeWidth="4" />
              <line x1="1015" y1="448" x2="1170" y2="448" stroke={accent} strokeOpacity="0.4" strokeWidth="4" />
            </g>
          ) : (
            <g>
              <path d="M1110 610 L1160 390 L1250 320" stroke="#2c241d" strokeWidth="12" fill="none" strokeLinecap="round" />
              <path d="M1185 325 L1315 325 L1340 380 L1160 380 Z" fill={accent} fillOpacity="0.88" />
            </g>
          )}
          <rect x="690" y="555" width="66" height="55" rx="8" fill="#e2e8f0" fillOpacity="0.72" />
        </svg>
      );

    case 'lake-pier':
    case 'beach-fire':
      return (
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          {/* Moon or sunset reflection */}
          <circle cx="800" cy="310" r="76" fill={accent} fillOpacity="0.34" />
          <circle cx="800" cy="310" r="46" fill={accent} fillOpacity="0.68" />
          {/* Horizon water */}
          <rect x="0" y="505" width="1600" height="395" fill="#070d16" fillOpacity="0.62" />
          <ellipse cx="800" cy="545" rx="220" ry="12" fill={accent} fillOpacity="0.28" />
          <ellipse cx="800" cy="595" rx="140" ry="8" fill={accent} fillOpacity="0.22" />
          {/* Pier deck / shoreline */}
          {motif === 'lake-pier' ? (
            <g>
              <polygon points="590,900 740,545 860,545 1010,900" fill="#100d10" fillOpacity="0.92" />
              <rect x="724" y="455" width="12" height="105" fill="#151215" />
              <circle cx="730" cy="445" r="38" fill={accent} fillOpacity="0.3" />
              <circle cx="730" cy="445" r="8" fill={accent} fillOpacity="0.95" />
            </g>
          ) : (
            <g>
              <path d="M0 730 Q500 660 1600 745 V900 H0 Z" fill="#120c0a" fillOpacity="0.94" />
              <ellipse cx="800" cy="760" rx="170" ry="60" fill={accent} fillOpacity="0.25" />
            </g>
          )}
        </svg>
      );

    case 'laundromat':
      return (
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          {/* Overhead fluorescent tubes */}
          <rect x="280" y="65" width="380" height="14" rx="7" fill={accent} fillOpacity="0.88" />
          <rect x="940" y="65" width="380" height="14" rx="7" fill={accent} fillOpacity="0.88" />
          {/* Row of circular washer doors */}
          {[260, 520, 780, 1040, 1300].map((cx) => (
            <g key={cx}>
              <rect x={cx - 105} y="370" width="210" height="390" rx="12" fill="#0e1621" fillOpacity="0.86" stroke="#1e293b" strokeWidth="6" />
              <circle cx={cx} cy="555" r="68" fill="#080e16" stroke={accent} strokeOpacity="0.45" strokeWidth="8" />
              <circle cx={cx} cy="555" r="46" fill={accent} fillOpacity="0.14" />
            </g>
          ))}
          <rect x="0" y="760" width="1600" height="140" fill="#080c12" fillOpacity="0.92" />
        </svg>
      );

    case 'cinema-hall':
    case 'projector':
    case 'velvet-theater':
      return (
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          {/* Projector light beam */}
          <polygon points="800,120 140,780 1460,780" fill={accent} fillOpacity="0.12" />
          {/* Side velvet curtains */}
          <path d="M0 0 H290 Q240 420 270 900 H0 Z" fill="#18070d" fillOpacity="0.88" />
          <path d="M1600 0 H1310 Q1360 420 1330 900 H1600 Z" fill="#18070d" fillOpacity="0.88" />
          {/* Theater seats silhouette */}
          {[240, 420, 600, 780, 960, 1140, 1320].map((x) => (
            <rect key={x} x={x} y="670" width="110" height="230" rx="22" fill="#0c070b" fillOpacity="0.94" />
          ))}
        </svg>
      );

    case 'attic-vinyl':
    case 'rain-window':
      return (
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          {/* Bookshelves on both sides */}
          <rect x="0" y="0" width="320" height="900" fill="#0d0b10" fillOpacity="0.88" />
          <rect x="1280" y="0" width="320" height="900" fill="#0d0b10" fillOpacity="0.88" />
          {/* Tall center window */}
          <rect x="440" y="90" width="720" height="530" rx="18" fill="#09101d" fillOpacity="0.45" stroke="#14131c" strokeWidth="20" />
          <line x1="800" y1="90" x2="800" y2="620" stroke="#14131c" strokeWidth="14" />
          <line x1="440" y1="350" x2="1160" y2="350" stroke="#14131c" strokeWidth="14" />
          {/* Warm floor lamp */}
          <circle cx="1180" cy="490" r="140" fill={accent} fillOpacity="0.22" />
          <polygon points="1130,520 1230,520 1250,590 1110,590" fill={accent} fillOpacity="0.82" />
          <rect x="1174" y="590" width="12" height="310" fill="#171214" />
        </svg>
      );

    case 'gothic-arch':
    case 'iron-balcony':
    case 'mirror-hall':
      return (
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          {/* Pale full moon */}
          <circle cx="800" cy="270" r="92" fill={accent} fillOpacity="0.18" />
          <circle cx="800" cy="270" r="56" fill={accent} fillOpacity="0.58" />
          {/* Pointed gothic arch silhouette */}
          <path
            d="M0 0 H1600 V900 H0 Z M430 900 V420 Q430 160 800 85 Q1170 160 1170 420 V900 Z"
            fill="#07080e"
            fillOpacity="0.86"
            fillRule="evenodd"
          />
          <path d="M590 900 V440 Q590 250 800 180 Q1010 250 1010 440 V900" stroke="#0d0f1a" strokeWidth="16" fill="none" />
          {motif === 'iron-balcony' && (
            <g stroke="#080a10" strokeWidth="10">
              <line x1="420" y1="680" x2="1180" y2="680" />
              {[490, 580, 670, 760, 850, 940, 1030, 1110].map((x) => (
                <line key={x} x1={x} y1="680" x2={x} y2="900" />
              ))}
            </g>
          )}
        </svg>
      );

    case 'clocktower':
      return (
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          {/* Giant glowing clock face */}
          <circle cx="800" cy="430" r="275" fill={accent} fillOpacity="0.1" stroke={accent} strokeOpacity="0.55" strokeWidth="14" />
          <circle cx="800" cy="430" r="220" fill="none" stroke={accent} strokeOpacity="0.28" strokeWidth="4" strokeDasharray="16 24" />
          {/* Clock hands */}
          <line x1="800" y1="430" x2="800" y2="255" stroke={accent} strokeOpacity="0.8" strokeWidth="10" strokeLinecap="round" />
          <line x1="800" y1="430" x2="940" y2="490" stroke={accent} strokeOpacity="0.8" strokeWidth="8" strokeLinecap="round" />
          <circle cx="800" cy="430" r="16" fill={accent} fillOpacity="0.9" />
          {/* Framing rafters */}
          <path d="M0 900 L350 0 H0 Z M1600 900 L1250 0 H1600 Z" fill="#07080d" fillOpacity="0.86" />
        </svg>
      );

    case 'cypress-mist':
    case 'watchtower':
      return (
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          {/* Pine / Cypress tree silhouettes */}
          <path
            d="M0 900 V620 L80 430 L160 620 L240 390 L330 630 L420 460 L510 660 L600 500 L700 680 L840 520 L980 680 L1100 450 L1210 640 L1320 380 L1430 610 L1520 440 L1600 620 V900 Z"
            fill="#071012"
            fillOpacity="0.88"
          />
          {motif === 'watchtower' && (
            <g>
              <rect x="740" y="230" width="230" height="140" fill="#17120e" stroke="#0c0907" strokeWidth="10" />
              <polygon points="710,235 855,155 1000,235" fill="#120d0a" />
              <rect x="770" y="260" width="170" height="70" fill={accent} fillOpacity="0.72" />
              <line x1="770" y1="370" x2="730" y2="900" stroke="#0d0b09" strokeWidth="14" />
              <line x1="940" y1="370" x2="980" y2="900" stroke="#0d0b09" strokeWidth="14" />
            </g>
          )}
        </svg>
      );

    case 'neon-motel':
    case 'diner-road':
      return (
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          {/* Wet highway asphalt */}
          <rect x="0" y="610" width="1600" height="290" fill="#080b10" fillOpacity="0.88" />
          {/* Motel / Station awning */}
          <rect x="220" y="340" width="1160" height="270" fill="#0f121a" fillOpacity="0.86" />
          <rect x="200" y="315" width="1200" height="36" fill={accent} fillOpacity="0.75" />
          {/* Glowing motel windows */}
          {[330, 620, 910, 1180].map((x) => (
            <rect key={x} x={x} y="410" width="140" height="110" rx="6" fill={accent} fillOpacity="0.34" stroke="#1e293b" strokeWidth="8" />
          ))}
          {/* Neon sign post */}
          <rect x="145" y="135" width="180" height="84" rx="14" fill="#140d18" stroke={accent} strokeWidth="6" />
          <line x1="235" y1="219" x2="235" y2="630" stroke="#090b10" strokeWidth="16" />
        </svg>
      );

    case 'lighthouse':
      return (
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          {/* Sweeping lighthouse beam */}
          <polygon points="480,250 1600,80 1600,450" fill={accent} fillOpacity="0.22" />
          {/* Cliff & lighthouse silhouette */}
          <path d="M0 900 V640 Q280 570 610 660 L760 900 Z" fill="#080e14" fillOpacity="0.92" />
          <polygon points="430,630 455,280 505,280 530,630" fill="#111922" />
          <rect x="446" y="210" width="68" height="70" fill={accent} fillOpacity="0.85" />
          <polygon points="436,210 480,165 524,210" fill="#0c1218" />
          <rect x="0" y="720" width="1600" height="180" fill="#060c14" fillOpacity="0.7" />
        </svg>
      );

    case 'subway':
      return (
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          {/* Platform perspective ceiling beams */}
          <rect x="0" y="0" width="1600" height="140" fill="#0b0f14" fillOpacity="0.88" />
          {[320, 800, 1280].map((x) => (
            <g key={x}>
              <rect x={x - 160} y="155" width="320" height="18" rx="9" fill={accent} fillOpacity="0.84" />
              <rect x={x - 18} y="140" width="36" height="580" fill="#121820" />
            </g>
          ))}
          {/* Platform floor + safety yellow strip */}
          <rect x="0" y="700" width="1600" height="200" fill="#0b0f14" fillOpacity="0.92" />
          <rect x="0" y="715" width="1600" height="16" fill={accent} fillOpacity="0.78" />
        </svg>
      );

    case 'hallway-doors':
      return (
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          {/* Perspective hallway */}
          <polygon points="0,0 590,260 590,640 0,900" fill="#120c0e" fillOpacity="0.8" />
          <polygon points="1600,0 1010,260 1010,640 1600,900" fill="#120c0e" fillOpacity="0.8" />
          {/* End doorway with warm light */}
          <rect x="690" y="300" width="220" height="340" fill="#0a080a" stroke={accent} strokeOpacity="0.35" strokeWidth="6" />
          {/* Wall sconces */}
          <circle cx="380" cy="310" r="95" fill={accent} fillOpacity="0.24" />
          <circle cx="380" cy="310" r="14" fill={accent} fillOpacity="0.92" />
          <circle cx="1220" cy="310" r="95" fill={accent} fillOpacity="0.24" />
          <circle cx="1220" cy="310" r="14" fill={accent} fillOpacity="0.92" />
        </svg>
      );

    case 'blinds-moon':
      return (
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          {/* Moonlit window behind blinds */}
          <rect x="340" y="80" width="920" height="580" fill="#0b121e" fillOpacity="0.6" />
          <circle cx="1020" cy="240" r="72" fill={accent} fillOpacity="0.48" />
          {/* Venetian blinds slats */}
          {Array.from({ length: 14 }, (_, idx) => (
            <rect
              key={idx}
              x="340"
              y={105 + idx * 38}
              width="920"
              height="16"
              fill="#0a0d12"
              fillOpacity="0.82"
            />
          ))}
          <rect x="0" y="660" width="1600" height="240" fill="#090b10" fillOpacity="0.9" />
        </svg>
      );

    default:
      return null;
  }
}

export function WallpaperSceneArt({ backdrop, className = '', style }: WallpaperSceneArtProps) {
  return (
    <div
      className={`relative h-full w-full overflow-hidden ${className}`}
      style={{
        background: backdrop.gradient,
        ...style,
      }}
    >
      {/* Ambient primary & secondary light pools */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 62% 38%, ${backdrop.glowColor} 0%, transparent 56%), radial-gradient(circle at 26% 72%, ${backdrop.secondaryGlow ?? backdrop.glowColor} 0%, transparent 54%)`,
        }}
      />
      <MotifIllustration motif={backdrop.motif} accent={backdrop.accentColor} />
    </div>
  );
}
