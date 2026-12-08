import type { ReactNode } from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { Card } from './Card'

interface StatCardProps {
  label: string
  value: ReactNode
  icon: ReactNode
  tone?: 'green' | 'gold' | 'gray' | 'amber' | 'red'
  delta?: number
  deltaLabel?: string
  accent?: boolean
}

const tones = {
  green: 'bg-brand-50 text-brand-700',
  gold: 'bg-gold-100 text-gold-700',
  gray: 'bg-surface-soft text-ink-500',
  amber: 'bg-amber-50 text-amber-600',
  red: 'bg-red-50 text-red-600',
}

export function StatCard({
  label,
  value,
  icon,
  tone = 'green',
  delta,
  deltaLabel,
  accent = false,
}: StatCardProps) {
  return (
    <Card className="relative overflow-hidden" padding="md">
      {accent && (
        <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-brand-300 via-brand-600 to-gold-500" />
      )}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-ink-400">{label}</p>
          <p className="mt-1 text-2xl font-extrabold tabular text-ink-900">{value}</p>
          {delta !== undefined && (
            <div className="mt-1.5 flex items-center gap-1 text-xs">
              <span
                className={`inline-flex items-center gap-0.5 font-semibold ${
                  delta >= 0 ? 'text-brand-300' : 'text-red-600'
                }`}
              >
                {delta >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                {Math.abs(delta)}%
              </span>
              {deltaLabel && <span className="text-ink-300">{deltaLabel}</span>}
            </div>
          )}
        </div>
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${tones[tone]}`}>
          {icon}
        </div>
      </div>
    </Card>
  )
}
