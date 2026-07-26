import type { LucideIcon } from 'lucide-react'
import { cn } from '#/lib/utils'
import { cardSurface } from '../style-tokens'

export function Backdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute -top-32 -left-40 size-[28rem] rounded-full bg-violet-400/20 blur-3xl dark:bg-violet-600/12" />
      <div className="absolute top-10 -right-32 size-96 rounded-full bg-sky-400/20 blur-3xl dark:bg-sky-600/12" />
      <div className="absolute bottom-0 left-1/3 size-[26rem] rounded-full bg-amber-300/15 blur-3xl dark:bg-amber-500/10" />
    </div>
  )
}

export const gradientPresets = {
  violet:
    'bg-gradient-to-br from-violet-500 to-indigo-600 shadow-indigo-500/30',
  sky: 'bg-gradient-to-br from-sky-500 to-cyan-600 shadow-sky-500/30',
  emerald:
    'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/30',
  amber: 'bg-gradient-to-br from-amber-500 to-orange-600 shadow-orange-500/30',
  rose: 'bg-gradient-to-br from-rose-500 to-pink-600 shadow-rose-500/30',
} as const

export type GradientKey = keyof typeof gradientPresets

interface GradientIconProps {
  icon: LucideIcon
  gradient?: GradientKey
  className?: string
  iconClassName?: string
}

export function GradientIcon({
  icon: Icon,
  gradient = 'violet',
  className,
  iconClassName,
}: GradientIconProps) {
  return (
    <span
      className={cn(
        'flex size-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg',
        gradientPresets[gradient],
        className,
      )}
    >
      <Icon className={cn('size-5', iconClassName)} />
    </span>
  )
}

interface SectionCardProps {
  id?: string
  icon: LucideIcon
  gradient?: GradientKey
  title: string
  description?: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}

export function SectionCard({
  id,
  icon,
  gradient,
  title,
  description,
  action,
  children,
  className,
}: SectionCardProps) {
  return (
    <section
      id={id}
      className={cn(cardSurface, 'scroll-mt-24 p-5 sm:p-6', className)}
    >
      <div className="mb-5 flex items-start gap-3.5">
        <GradientIcon icon={icon} gradient={gradient} />
        <div className="min-w-0 flex-1">
          <h2 className="font-heading text-lg font-bold tracking-tight text-foreground">
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-sm text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {children}
    </section>
  )
}

type StatusTone = 'ok' | 'warn' | 'idle'

const statusToneClass: Record<StatusTone, string> = {
  ok: 'border-emerald-200/70 bg-emerald-50 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-300',
  warn: 'border-rose-200/70 bg-rose-50 text-rose-700 dark:border-rose-400/25 dark:bg-rose-500/10 dark:text-rose-300',
  idle: 'border-slate-200/70 bg-slate-100 text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300',
}

interface StatusPillProps {
  tone: StatusTone
  children: React.ReactNode
  className?: string
}

export function StatusPill({ tone, children, className }: StatusPillProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold',
        statusToneClass[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
