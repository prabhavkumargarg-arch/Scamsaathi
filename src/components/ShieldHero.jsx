import { motion } from 'framer-motion'

// Animated shield: concentric radar rings, a sweeping scan beam and drifting "threat" dots.
export default function ShieldHero({ className = '' }) {
  const dots = [
    { x: 34, y: 58, d: 0 }, { x: 168, y: 52, d: 0.8 }, { x: 150, y: 168, d: 1.6 }, { x: 52, y: 150, d: 2.4 },
  ]
  return (
    <div className={`relative aspect-square w-full max-w-[380px] ${className}`} aria-hidden="true">
      <div className="absolute inset-0 rounded-full bg-cy-400/10 blur-3xl" />
      <svg viewBox="0 0 220 220" className="relative h-full w-full">
        <defs>
          <linearGradient id="shieldStroke" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#38d9f5" /><stop offset="1" stopColor="#34e0a1" /></linearGradient>
          <linearGradient id="shieldFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#38d9f5" stopOpacity=".18" /><stop offset="1" stopColor="#34e0a1" stopOpacity=".04" /></linearGradient>
          <clipPath id="shieldClip"><path d="M110 40l48 18v38c0 32-20 56-48 68-28-12-48-36-48-68V58z" /></clipPath>
        </defs>
        {[100, 78, 56].map((r, i) => (
          <circle key={r} cx="110" cy="110" r={r} fill="none" stroke="#38d9f5" strokeOpacity={0.1 + i * 0.04} strokeDasharray={i === 1 ? '2 6' : undefined} />
        ))}
        {/* Plain CSS rotation with a fixed pivot at the ring centre (Framer pivots SVG groups on their own bounding box) */}
        <g className="radar-sweep">
          <path d="M110 110 L110 10 A100 100 0 0 1 180 38 Z" fill="url(#shieldStroke)" opacity="0.12" />
          <line x1="110" y1="110" x2="110" y2="10" stroke="#38d9f5" strokeOpacity=".5" />
        </g>
        {dots.map((d, i) => (
          <g key={i}>
            <motion.circle cx={d.x} cy={d.y} r="3" fill="#ff5c6c" animate={{ opacity: [0, 1, 0], scale: [0.6, 1.2, 0.6] }} transition={{ duration: 3, repeat: Infinity, delay: d.d }} />
            <motion.circle cx={d.x} cy={d.y} r="3" fill="none" stroke="#ff5c6c" animate={{ r: [3, 12], opacity: [0.6, 0] }} transition={{ duration: 3, repeat: Infinity, delay: d.d }} />
          </g>
        ))}
        <motion.path d="M110 40l48 18v38c0 32-20 56-48 68-28-12-48-36-48-68V58z" fill="url(#shieldFill)" stroke="url(#shieldStroke)" strokeWidth="2.5" strokeLinejoin="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, ease: 'easeInOut' }} />
        <g clipPath="url(#shieldClip)">
          <motion.rect x="55" width="110" height="22" fill="#38d9f5" opacity=".18" animate={{ y: [30, 170, 30] }} transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }} />
        </g>
        <motion.path d="M90 108l15 15 28-32" fill="none" stroke="#34e0a1" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 1, duration: 0.7 }} />
      </svg>
    </div>
  )
}
