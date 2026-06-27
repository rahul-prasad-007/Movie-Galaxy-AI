import { useMemo } from 'react'
import cometSky from '../../assets/cometSky.png'

/** Seeded sprinkle — purely drawn stars (no plate photo pixels). */

function starLayout(i) {
  const u = ((i * 7919 + 997) % 10000) / 10000
  const v = ((i * 4177 + 503) % 10000) / 10000
  const s = 2.5 + (i % 6) * 0.9 + (u > 0.86 ? 1.8 : 0)
  const cool = i % 4 === 0
  return {
    left: `${u * 100}%`,
    top: `${(v * 98) % 100}%`,
    size: `${s}px`,
    color:
      cool ?
        'rgba(200,225,255,0.95)'
      : i % 7 === 0 ?
        'rgba(255,240,215,0.96)'
      : 'rgba(255,255,255,0.98)',
    duration: `${0.42 + (i % 9) * 0.065}s`,
    delay: `${(i % 14) * 0.038}s`,
  }
}

const COMETS = [
  {
    id: 'main',
    top: '-3%',
    sizeClass:
      'w-[min(72vw,700px)] min-w-[260px] max-w-none opacity-[0.88]',
    animationDelay: '0s',
  },
  {
    id: 'hi',
    top: '7%',
    sizeClass:
      'w-[min(36vw,350px)] min-w-[142px] max-w-none opacity-[0.58]',
    animationDelay: '-3.95s',
  },
  {
    id: 'lo',
    top: '30%',
    sizeClass:
      'w-[min(36vw,350px)] min-w-[142px] max-w-none opacity-[0.52]',
    animationDelay: '-8.05s',
  },
]

/** Deep space behind Features → footer: dense stars + one large + two smaller comets (same 11s sweep). */

export default function InteractiveAstroBackdrop({ children }) {
  const stars = useMemo(() => Array.from({ length: 305 }, (_, i) => starLayout(i)), [])

  return (
    <div className="relative isolate min-h-[1px] w-full overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 -z-[1] min-h-full bg-[#030308]"
        aria-hidden
      >
        {stars.map((s, i) => (
          <span
            key={i}
            className="landing-astro-star absolute rounded-full"
            style={{
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              backgroundColor: s.color,
              animationDuration: s.duration,
              animationDelay: s.delay,
            }}
          />
        ))}

        {COMETS.map((c) => (
          <div
            key={c.id}
            className="pointer-events-none absolute right-0 overflow-visible"
            style={{ top: c.top }}
          >
            <img
              src={cometSky}
              alt=""
              draggable={false}
              style={{ animationDelay: c.animationDelay }}
              className={`landing-comet-fly pointer-events-none saturate-[0.9] brightness-[0.92] contrast-[1.06] ${c.sizeClass}`}
            />
          </div>
        ))}
      </div>

      <div className="relative z-10">{children}</div>
    </div>
  )
}
