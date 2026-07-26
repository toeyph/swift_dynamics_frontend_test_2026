import { AnimatePresence, motion } from 'motion/react'
import {
  AlertTriangleIcon,
  CheckIcon,
  CopyIcon,
  FlagIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
} from 'lucide-react'
import { Button } from '#/components/ui/button'
import { Switch } from '#/components/ui/switch'
import { cn } from '#/lib/utils'
import type { CopyState } from '../clipboard'
import { firstFieldError, shouldShowFieldError } from '../form-errors'
import { countFlagErrors } from '../schema'
import { cardSurface, eyebrowLabel, primaryButton } from '../style-tokens'
import { GradientIcon, StatusPill } from './soft-ui'
import type { FormInstance } from '../types'

interface FlagHeroProps {
  form: FormInstance
  copyState: CopyState
}

const COPY_LABEL: Record<CopyState, string> = {
  idle: 'Copy JSON',
  copied: 'Copied!',
  error: 'Copy failed',
}

export function FlagHero({ form, copyState }: FlagHeroProps) {
  return (
    <div className={cn(cardSurface, 'relative overflow-hidden p-5 sm:p-7')}>
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-10 size-72 rounded-full bg-gradient-to-br from-violet-500/15 to-indigo-500/10 blur-2xl"
      />

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        {/* ── ตัวตนของ Flag ── */}
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <GradientIcon
            icon={FlagIcon}
            className="size-12 rounded-[1.1rem]"
            iconClassName="size-6"
          />
          <div className="min-w-0 flex-1">
            <p className={cn(eyebrowLabel, 'mb-1')}>Feature Flag</p>
            <form.Field name="key">
              {(field: any) => {
                const showError = shouldShowFieldError(field.state.meta)
                return (
                  <div>
                    <input
                      aria-label="Flag Key"
                      placeholder="my-new-feature"
                      value={field.state.value}
                      aria-invalid={showError}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      className={cn(
                        'w-full border-b-2 border-transparent bg-transparent pb-1 font-heading text-2xl font-extrabold tracking-tight text-foreground outline-none transition-colors placeholder:text-slate-300 focus:border-violet-400 sm:text-3xl dark:placeholder:text-slate-600',
                        showError && 'border-destructive/60',
                      )}
                    />
                    {showError && (
                      <p className="mt-1 text-xs text-destructive">
                        {firstFieldError(field.state.meta.errors)}
                      </p>
                    )}
                  </div>
                )
              }}
            </form.Field>
            <p className="mt-2 max-w-lg text-sm text-muted-foreground">
              Feature flag editor — manage metadata, variations, recursive
              groups/roles, and targeting rules with real-time JSON output.
            </p>
          </div>
        </div>

        {/* ── สถานะ + การกระทำ ── */}
        <div className="flex flex-col gap-3 lg:items-end">
          <form.Field name="enabled">
            {(field: any) => (
              <label
                htmlFor="flag-enabled"
                className={cn(
                  'flex cursor-pointer items-center justify-between gap-4 rounded-2xl border px-4 py-2.5 transition-colors',
                  field.state.value
                    ? 'border-emerald-200/70 bg-emerald-50 dark:border-emerald-400/25 dark:bg-emerald-500/10'
                    : 'border-slate-200/70 bg-slate-100 dark:border-white/10 dark:bg-white/[0.04]',
                )}
              >
                <span className="flex items-center gap-2">
                  <motion.span
                    animate={{
                      backgroundColor: field.state.value
                        ? 'oklch(0.72 0.19 150)'
                        : 'oklch(0.7 0 0)',
                    }}
                    className="size-2.5 rounded-full"
                  />
                  <span className="text-sm font-semibold text-foreground">
                    {field.state.value ? 'Enabled' : 'Disabled'}
                  </span>
                </span>
                <Switch
                  id="flag-enabled"
                  checked={field.state.value}
                  onCheckedChange={(checked: boolean) =>
                    field.handleChange(checked)
                  }
                />
              </label>
            )}
          </form.Field>

          <form.Subscribe selector={(state: any) => state.values}>
            {(values: unknown) => {
              const errorCount = countFlagErrors(values)

              return (
                <div className="flex flex-wrap items-center gap-3">
                  {errorCount > 0 ? (
                    <StatusPill tone="warn">
                      <ShieldAlertIcon className="size-3.5" />
                      {errorCount} {errorCount > 1 ? 'errors' : 'error'}
                    </StatusPill>
                  ) : (
                    <StatusPill tone="ok">
                      <ShieldCheckIcon className="size-3.5" />
                      Ready
                    </StatusPill>
                  )}

                  <Button
                    type="submit"
                    disabled={errorCount > 0}
                    className={cn('gap-2', primaryButton)}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={copyState}
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.6 }}
                        transition={{ duration: 0.15 }}
                        className="inline-flex"
                      >
                        {copyState === 'copied' && (
                          <CheckIcon className="size-4" />
                        )}
                        {copyState === 'error' && (
                          <AlertTriangleIcon className="size-4" />
                        )}
                        {copyState === 'idle' && (
                          <CopyIcon className="size-4" />
                        )}
                      </motion.span>
                    </AnimatePresence>
                    {COPY_LABEL[copyState]}
                  </Button>
                </div>
              )
            }}
          </form.Subscribe>
        </div>
      </div>
    </div>
  )
}
