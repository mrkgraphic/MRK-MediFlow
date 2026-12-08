import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Loader2 } from 'lucide-react'

type Variant = 'primary' | 'accent' | 'gold' | 'outline' | 'ghost' | 'danger' | 'soft'
type Size = 'sm' | 'md' | 'lg'

const variants: Record<Variant, string> = {
  primary:
    'bg-brand-800 text-white hover:bg-brand-900 shadow-brand focus-visible:ring-brand-500',
  accent:
    'bg-brand-300 text-brand-950 hover:bg-brand-400 focus-visible:ring-brand-300',
  gold:
    'bg-gold-600 text-white hover:bg-gold-700 shadow-gold focus-visible:ring-gold-400',
  outline:
    'border border-surface-border bg-white text-ink-700 hover:border-brand-500 hover:text-brand-800 hover:bg-brand-50 focus-visible:ring-brand-300',
  ghost:
    'bg-transparent text-ink-500 hover:bg-surface-soft hover:text-brand-800 focus-visible:ring-brand-300',
  danger:
    'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-400',
  soft:
    'bg-brand-50 text-brand-800 hover:bg-brand-100 focus-visible:ring-brand-300',
}

const sizes: Record<Size, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-lg',
  lg: 'h-12 px-6 text-base gap-2 rounded-xl',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
  icon?: ReactNode
  iconRight?: ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  iconRight,
  className = '',
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-55 ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 size={16} className="animate-spin" /> : icon}
      {children}
      {iconRight}
    </button>
  )
}
