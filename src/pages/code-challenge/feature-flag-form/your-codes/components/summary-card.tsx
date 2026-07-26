import { motion } from 'motion/react'
import {
  CheckCircle2Icon,
  CircleDashedIcon,
  GaugeIcon,
  LayersIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  TargetIcon,
  UsersIcon,
} from 'lucide-react'
import { cn } from '#/lib/utils'
import { flattenGroupOptions } from '../group-options'
import { countFlagErrors } from '../schema'
import { cardSurface } from '../style-tokens'
import type { FeatureFlag, FormInstance, TargetGroup } from '../types'
import { GradientIcon, StatusPill } from './soft-ui'

interface SummaryCardProps {
  form: FormInstance
}

interface StatTileProps {
  icon: typeof LayersIcon
  label: string
  value: number
}

function StatTile({ icon: Icon, label, value }: StatTileProps) {
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white/60 px-3 py-2.5 dark:border-white/10 dark:bg-white/[0.03]">
      <Icon className="size-4 text-indigo-500 dark:text-indigo-400" />
      <p className="mt-1.5 font-heading text-xl font-bold tracking-tight text-foreground">
        {value}
      </p>
      <p className="text-[0.7rem] font-medium text-muted-foreground">{label}</p>
    </div>
  )
}

interface ChecklistRowProps {
  done: boolean
  children: React.ReactNode
}

function ChecklistRow({ done, children }: ChecklistRowProps) {
  return (
    <li className="flex items-center gap-2.5 text-sm">
      {done ? (
        <CheckCircle2Icon className="size-4 shrink-0 text-emerald-500" />
      ) : (
        <CircleDashedIcon className="size-4 shrink-0 text-slate-300 dark:text-slate-600" />
      )}
      <span
        className={cn(
          'transition-colors',
          done
            ? 'text-muted-foreground line-through decoration-emerald-500/40'
            : 'text-foreground',
        )}
      >
        {children}
      </span>
    </li>
  )
}


export function SummaryCard({ form }: SummaryCardProps) {
  return (
    <form.Subscribe selector={(s: any) => s.values as FeatureFlag}>
      {(values: FeatureFlag) => {
        const errorCount = countFlagErrors(values)
        const variations = values.variations
        const groups = values.groups as unknown as TargetGroup[]
        const rules = values.targetingRules
        const allGroups = flattenGroupOptions(groups)

        const keyOk = values.key.trim().length > 0
        const varCountOk = variations.length >= 2
        const keys = variations.map((v) => v.key.trim())
        const varFilledOk =
          variations.length > 0 &&
          variations.every((v) => v.key.trim() && v.value.trim()) &&
          new Set(keys).size === keys.length
        const defaultOk =
          !!values.defaultVariationKey &&
          variations.some((v) => v.key === values.defaultVariationKey)

        const checks = [keyOk, varCountOk, varFilledOk, defaultOk]
        const doneCount = checks.filter(Boolean).length
        const pct = Math.round((doneCount / checks.length) * 100)

        return (
          <div className={cn(cardSurface, 'p-5')}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <GradientIcon icon={GaugeIcon} gradient="emerald" />
                <div>
                  <h2 className="font-heading text-base font-bold tracking-tight text-foreground">
                    Summary
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Real-time progress
                  </p>
                </div>
              </div>
              <span className="font-heading text-2xl font-extrabold tracking-tight text-foreground">
                {pct}
                <span className="text-base text-muted-foreground">%</span>
              </span>
            </div>

            {/* progress bar */}
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.06]">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
                initial={false}
                animate={{ width: `${pct}%` }}
                transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
              />
            </div>

            {/* stat tiles */}
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              <StatTile
                icon={LayersIcon}
                label="Variations"
                value={variations.length}
              />
              <StatTile
                icon={UsersIcon}
                label="Groups"
                value={allGroups.length}
              />
              <StatTile icon={TargetIcon} label="Rules" value={rules.length} />
            </div>

            {/* checklist */}
            <ul className="mt-4 space-y-2">
              <ChecklistRow done={keyOk}>Set the flag key</ChecklistRow>
              <ChecklistRow done={varCountOk}>
                At least 2 variations
              </ChecklistRow>
              <ChecklistRow done={varFilledOk}>
                Variations complete & unique
              </ChecklistRow>
              <ChecklistRow done={defaultOk}>
                Select a default variation
              </ChecklistRow>
            </ul>

            <div className="mt-4 border-t border-slate-200/70 pt-4 dark:border-white/10">
              {errorCount > 0 ? (
                <StatusPill
                  tone="warn"
                  className="w-full justify-center py-1.5"
                >
                  <ShieldAlertIcon className="size-3.5" />
                  {errorCount} {errorCount > 1 ? 'issues' : 'issue'} found — fix
                  before copying
                </StatusPill>
              ) : (
                <StatusPill tone="ok" className="w-full justify-center py-1.5">
                  <ShieldCheckIcon className="size-3.5" />
                  All checks passed — ready to copy JSON
                </StatusPill>
              )}
            </div>
          </div>
        )
      }}
    </form.Subscribe>
  )
}
