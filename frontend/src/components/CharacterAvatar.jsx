/**
 * Genre-specific animated SVG avatars.
 * Each genre has a unique character design, color palette, and animation style.
 */

// ── Genre configs ─────────────────────────────────────────────────────────────
const GENRE_AVATARS = {
  "anime/fantasy": {
    label: "Anime Warrior",
    bg1: "#1a0533", bg2: "#6d28d9",
    skinTone: "#fde8d8",
    hairColor: "#7c3aed",
    eyeColor: "#a78bfa",
    accentColor: "#f472b6",
    glowColor: "#a78bfa",
    particles: ["✨", "💫", "⭐"],
    accessory: "katana",   // drawn in SVG
    auraShape: "star",
  },
  "sci-fi": {
    label: "Cyber Operative",
    bg1: "#001a2e", bg2: "#0ea5e9",
    skinTone: "#e0f2fe",
    hairColor: "#0ea5e9",
    eyeColor: "#38bdf8",
    accentColor: "#06b6d4",
    glowColor: "#0ea5e9",
    particles: ["⚡", "🔷", "💠"],
    accessory: "visor",
    auraShape: "hex",
  },
  "mythology": {
    label: "Divine Oracle",
    bg1: "#1c0a00", bg2: "#d97706",
    skinTone: "#fef3c7",
    hairColor: "#d97706",
    eyeColor: "#fbbf24",
    accentColor: "#f59e0b",
    glowColor: "#f59e0b",
    particles: ["🌟", "☀️", "🔱"],
    accessory: "laurel",
    auraShape: "sun",
  },
  "dark fantasy": {
    label: "Shadow Witch",
    bg1: "#0a0a0a", bg2: "#374151",
    skinTone: "#d1d5db",
    hairColor: "#111827",
    eyeColor: "#9ca3af",
    accentColor: "#6b7280",
    glowColor: "#6b7280",
    particles: ["🌑", "🕸️", "💀"],
    accessory: "horns",
    auraShape: "void",
  },
  "magical girl": {
    label: "Star Guardian",
    bg1: "#1a0020", bg2: "#ec4899",
    skinTone: "#fce7f3",
    hairColor: "#f472b6",
    eyeColor: "#fb7185",
    accentColor: "#f9a8d4",
    glowColor: "#f472b6",
    particles: ["🌸", "💖", "🌈"],
    accessory: "wand",
    auraShape: "heart",
  },
}

const DEFAULT_GENRE = "anime/fantasy"

// ── Accessory renderers ───────────────────────────────────────────────────────
function Katana({ color }) {
  return (
    <g transform="translate(130, 95) rotate(-35)">
      <rect x="0" y="0" width="3" height="55" rx="1" fill={color} opacity="0.9" />
      <rect x="-4" y="50" width="11" height="4" rx="1" fill={color} opacity="0.7" />
      <rect x="-1" y="54" width="5" height="10" rx="2" fill={color} opacity="0.6" />
      <rect x="0" y="0" width="3" height="30" rx="1" fill="white" opacity="0.3" />
    </g>
  )
}

function Visor({ color }) {
  return (
    <g>
      <rect x="72" y="93" width="56" height="12" rx="6" fill={color} opacity="0.85" />
      <rect x="74" y="95" width="52" height="8" rx="4" fill="white" opacity="0.15" />
      {[80, 92, 104, 116].map((x, i) => (
        <rect key={i} x={x} y="96" width="6" height="6" rx="1" fill={color} opacity="0.6">
          <animate attributeName="opacity" values="0.6;1;0.6" dur={`${0.8 + i * 0.2}s`} repeatCount="indefinite" />
        </rect>
      ))}
    </g>
  )
}

function LaurelCrown({ color }) {
  return (
    <g>
      {[-30, -18, -6, 6, 18, 30].map((x, i) => (
        <ellipse key={i} cx={100 + x} cy={72 + Math.abs(x) * 0.3} rx="5" ry="8"
          fill={color} opacity="0.8" transform={`rotate(${x * 2}, ${100 + x}, ${72 + Math.abs(x) * 0.3})`} />
      ))}
      <ellipse cx="100" cy="70" rx="4" ry="6" fill={color} opacity="0.9" />
    </g>
  )
}

function Horns({ color }) {
  return (
    <g>
      <path d="M 78 78 Q 68 55 74 45 Q 80 55 82 72 Z" fill={color} opacity="0.9" />
      <path d="M 122 78 Q 132 55 126 45 Q 120 55 118 72 Z" fill={color} opacity="0.9" />
      <path d="M 78 78 Q 68 55 74 45 Q 80 55 82 72 Z" fill="white" opacity="0.15" />
      <path d="M 122 78 Q 132 55 126 45 Q 120 55 118 72 Z" fill="white" opacity="0.15" />
    </g>
  )
}

function MagicWand({ color }) {
  return (
    <g transform="translate(128, 88) rotate(30)">
      <rect x="0" y="0" width="4" height="50" rx="2" fill={color} opacity="0.9" />
      <polygon points="2,-8 5,0 -1,0" fill={color} opacity="1" />
      <circle cx="2" cy="-8" r="5" fill={color} opacity="0.8">
        <animate attributeName="r" values="5;7;5" dur="1.5s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.8;1;0.8" dur="1.5s" repeatCount="indefinite" />
      </circle>
    </g>
  )
}

// ── Aura shape renderers ──────────────────────────────────────────────────────
function AuraShape({ shape, color }) {
  if (shape === "star") {
    const pts = Array.from({length: 10}, (_, i) => {
      const r = i % 2 === 0 ? 95 : 75
      const a = (i * 36 - 90) * Math.PI / 180
      return `${100 + r * Math.cos(a)},${100 + r * Math.sin(a)}`
    }).join(" ")
    return (
      <polygon points={pts} fill="none" stroke={color} strokeWidth="1" strokeOpacity="0.25">
        <animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="20s" repeatCount="indefinite" />
      </polygon>
    )
  }
  if (shape === "hex") {
    const pts = Array.from({length: 6}, (_, i) => {
      const a = (i * 60 - 30) * Math.PI / 180
      return `${100 + 92 * Math.cos(a)},${100 + 92 * Math.sin(a)}`
    }).join(" ")
    return (
      <polygon points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeOpacity="0.3">
        <animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="12s" repeatCount="indefinite" />
      </polygon>
    )
  }
  if (shape === "sun") {
    return (
      <g>
        {Array.from({length: 12}, (_, i) => {
          const a = (i * 30) * Math.PI / 180
          const x1 = 100 + 80 * Math.cos(a), y1 = 100 + 80 * Math.sin(a)
          const x2 = 100 + 95 * Math.cos(a), y2 = 100 + 95 * Math.sin(a)
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="2" strokeOpacity="0.4">
            <animate attributeName="stroke-opacity" values="0.4;0.8;0.4" dur={`${1 + i * 0.1}s`} repeatCount="indefinite" />
          </line>
        })}
      </g>
    )
  }
  if (shape === "void") {
    return (
      <>
        <circle cx="100" cy="100" r="92" fill="none" stroke={color} strokeWidth="1" strokeOpacity="0.2" strokeDasharray="8 4">
          <animateTransform attributeName="transform" type="rotate" from="0 100 100" to="-360 100 100" dur="15s" repeatCount="indefinite" />
        </circle>
        <circle cx="100" cy="100" r="80" fill="none" stroke={color} strokeWidth="0.5" strokeOpacity="0.15" strokeDasharray="4 8">
          <animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="10s" repeatCount="indefinite" />
        </circle>
      </>
    )
  }
  if (shape === "heart") {
    return (
      <path d="M100,85 C100,85 60,60 60,90 C60,115 100,135 100,135 C100,135 140,115 140,90 C140,60 100,85 100,85 Z"
        fill="none" stroke={color} strokeWidth="1.5" strokeOpacity="0.25" transform="scale(0.95) translate(5,5)">
        <animate attributeName="stroke-opacity" values="0.25;0.5;0.25" dur="2s" repeatCount="indefinite" />
        <animateTransform attributeName="transform" type="scale" values="0.93;0.97;0.93" dur="2s" repeatCount="indefinite" additive="sum" />
      </path>
    )
  }
  return null
}

// ── Main component ────────────────────────────────────────────────────────────
export default function CharacterAvatar({ genre = "anime/fantasy", color, name = "", size = 200 }) {
  const cfg = GENRE_AVATARS[genre] || GENRE_AVATARS[DEFAULT_GENRE]
  const glowColor = color || cfg.glowColor
  const id = `av-${genre.replace(/[^a-z]/g, '')}-${name.replace(/\s/g, '').slice(0, 6)}`

  return (
    <div style={{ position: 'relative', width: size, height: size, margin: '0 auto' }}>
      <svg width={size} height={size} viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id={`${id}-bg`} cx="50%" cy="60%" r="55%">
            <stop offset="0%" stopColor={cfg.bg2} stopOpacity="0.9" />
            <stop offset="100%" stopColor={cfg.bg1} stopOpacity="1" />
          </radialGradient>
          <radialGradient id={`${id}-aura`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={glowColor} stopOpacity="0.35" />
            <stop offset="100%" stopColor={glowColor} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-skin`} cx="40%" cy="35%" r="60%">
            <stop offset="0%" stopColor={cfg.skinTone} />
            <stop offset="100%" stopColor={cfg.skinTone} stopOpacity="0.85" />
          </radialGradient>
          <filter id={`${id}-glow`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <clipPath id={`${id}-clip`}>
            <circle cx="100" cy="100" r="96" />
          </clipPath>
        </defs>

        {/* Outer pulse ring */}
        <circle cx="100" cy="100" r="97" fill="none" stroke={glowColor} strokeWidth="1.5" strokeOpacity="0.4">
          <animate attributeName="stroke-opacity" values="0.4;0.8;0.4" dur="3s" repeatCount="indefinite" />
          <animate attributeName="r" values="97;99;97" dur="3s" repeatCount="indefinite" />
        </circle>

        {/* Aura glow */}
        <circle cx="100" cy="100" r="90" fill={`url(#${id}-aura)`}>
          <animate attributeName="r" values="86;94;86" dur="3s" repeatCount="indefinite" />
        </circle>

        {/* Background */}
        <circle cx="100" cy="100" r="96" fill={`url(#${id}-bg)`} />

        {/* Genre-specific aura shape */}
        <AuraShape shape={cfg.auraShape} color={glowColor} />

        {/* Background stars */}
        {[[25,30],[170,25],[175,160],[20,165],[100,15],[155,90],[40,110]].map(([x,y],i) => (
          <circle key={i} cx={x} cy={y} r="1.2" fill="white" opacity="0.5">
            <animate attributeName="opacity" values="0.5;0;0.5" dur={`${1.2 + i * 0.35}s`} repeatCount="indefinite" />
          </circle>
        ))}

        <g clipPath={`url(#${id}-clip)`}>

          {/* Body / outfit */}
          <ellipse cx="100" cy="162" rx="46" ry="52" fill={cfg.bg1} opacity="0.95" />
          <ellipse cx="100" cy="155" rx="38" ry="46" fill={cfg.hairColor} opacity="0.6" />
          {/* Outfit detail line */}
          <line x1="100" y1="130" x2="100" y2="200" stroke={cfg.accentColor} strokeWidth="1.5" strokeOpacity="0.5" />
          <ellipse cx="100" cy="132" rx="12" ry="4" fill={cfg.accentColor} opacity="0.4" />

          {/* Neck */}
          <rect x="91" y="118" width="18" height="16" rx="7" fill={`url(#${id}-skin)`} />

          {/* Hair back */}
          <ellipse cx="100" cy="84" rx="33" ry="20" fill={cfg.hairColor} />

          {/* Head */}
          <ellipse cx="100" cy="100" rx="30" ry="32" fill={`url(#${id}-skin)`} filter={`url(#${id}-glow)`} />

          {/* Hair front / top */}
          <ellipse cx="100" cy="80" rx="31" ry="16" fill={cfg.hairColor} />
          {/* Hair side pieces */}
          <ellipse cx="71" cy="102" rx="9" ry="22" fill={cfg.hairColor} />
          <ellipse cx="129" cy="102" rx="9" ry="22" fill={cfg.hairColor} />
          {/* Hair highlight */}
          <ellipse cx="90" cy="76" rx="8" ry="5" fill="white" opacity="0.12" transform="rotate(-15,90,76)" />

          {/* Genre-specific accessory */}
          {cfg.accessory === "katana"  && <Katana  color={cfg.accentColor} />}
          {cfg.accessory === "visor"   && <Visor   color={cfg.eyeColor} />}
          {cfg.accessory === "laurel"  && <LaurelCrown color={cfg.accentColor} />}
          {cfg.accessory === "horns"   && <Horns   color={cfg.hairColor} />}
          {cfg.accessory === "wand"    && <MagicWand color={cfg.accentColor} />}

          {/* Eyes */}
          <ellipse cx="87" cy="100" rx="5.5" ry="6.5" fill={cfg.bg1} />
          <ellipse cx="113" cy="100" rx="5.5" ry="6.5" fill={cfg.bg1} />
          {/* Iris */}
          <ellipse cx="87" cy="101" rx="3.5" ry="4" fill={cfg.eyeColor}>
            <animate attributeName="ry" values="4;1;4" dur="4s" repeatCount="indefinite" />
          </ellipse>
          <ellipse cx="113" cy="101" rx="3.5" ry="4" fill={cfg.eyeColor}>
            <animate attributeName="ry" values="4;1;4" dur="4s" repeatCount="indefinite" />
          </ellipse>
          {/* Eye shine */}
          <circle cx="89" cy="99" r="1.5" fill="white" opacity="0.9" />
          <circle cx="115" cy="99" r="1.5" fill="white" opacity="0.9" />

          {/* Blush */}
          <ellipse cx="76" cy="109" rx="7" ry="4" fill={cfg.accentColor} opacity="0.3" />
          <ellipse cx="124" cy="109" rx="7" ry="4" fill={cfg.accentColor} opacity="0.3" />

          {/* Mouth */}
          <path d="M 92 114 Q 100 120 108 114" stroke={cfg.hairColor} strokeWidth="1.8" fill="none" strokeLinecap="round" />

          {/* Floating particles */}
          {cfg.particles.map((p, i) => {
            const x = [50, 145, 100][i]
            const y = [85, 80, 165][i]
            const dur = [3, 2.5, 3.5][i]
            const dy = [-15, -12, -8][i]
            const dx = [-8, 8, 5][i]
            return (
              <text key={i} x={x} y={y} fontSize="11" textAnchor="middle">
                {p}
                <animateTransform attributeName="transform" type="translate"
                  values={`0,0; ${dx},${dy}; 0,0`} dur={`${dur}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.9;0.2;0.9" dur={`${dur}s`} repeatCount="indefinite" />
              </text>
            )
          })}
        </g>

        {/* Final outer glow */}
        <circle cx="100" cy="100" r="96" fill="none" stroke={glowColor} strokeWidth="2.5" strokeOpacity="0.15">
          <animate attributeName="stroke-opacity" values="0.15;0.4;0.15" dur="2.5s" repeatCount="indefinite" />
        </circle>
      </svg>
    </div>
  )
}
