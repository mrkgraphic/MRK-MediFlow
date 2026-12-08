// Faithful, non-distorted rendering of the supplied MediFlow_Logo.svg identity.
export function LogoMark({ size = 38 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.9} viewBox="420 150 700 400" fill="none" aria-hidden>
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#063d2c" />
          <stop offset="0.48" stopColor="#087c49" />
          <stop offset="1" stopColor="#38bd32" />
        </linearGradient>
      </defs>
      <path
        d="M525 545 L525 206 Q525 174 558 174 L585 174 Q613 174 634 198 L800 392 L965 198 Q986 174 1015 174 L1044 174 Q1077 174 1077 207 L1077 545 L969 545 L969 343 L833 506 Q817 525 800 525 Q782 525 766 506 L632 343 L632 545 Z"
        fill="url(#lg)"
      />
      <rect x="577" y="230" width="42" height="124" rx="7" fill="#fff" />
      <rect x="536" y="271" width="124" height="42" rx="7" fill="#fff" />
    </svg>
  )
}

export function Wordmark({ size = 22 }: { size?: number }) {
  return (
    <span className="flex items-baseline font-extrabold leading-none tracking-tight">
      <span style={{ fontSize: size }} className="text-brand-800">
        Medi
      </span>
      <span style={{ fontSize: size }} className="text-brand-300">
        Flow
      </span>
    </span>
  )
}

export function BrandLockup({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark size={compact ? 32 : 38} />
      <div className="flex flex-col">
        <Wordmark size={compact ? 19 : 22} />
        {!compact && (
          <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-ink-300">
            Smart Pharmacy Management
          </span>
        )}
      </div>
    </div>
  )
}
