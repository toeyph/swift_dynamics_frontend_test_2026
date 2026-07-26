import { AnimatePresence, motion } from 'motion/react'
import { ArrowRightIcon, PlusIcon, XIcon } from 'lucide-react'
import { Input } from '#/components/ui/input'
import { cn } from '#/lib/utils'
import { createVariation } from '../default-values'
import { firstFieldError, shouldShowFieldError } from '../form-errors'
import { variationDotColor } from '../palette'
import {
  circleIconButton,
  fieldStyle,
  insetSurface,
  pillButton,
} from '../style-tokens'
import type { FormInstance } from '../types'

interface VariationsSectionProps {
  form: FormInstance
}

export function VariationsSection({ form }: VariationsSectionProps) {
  return (
    <form.Field name="variations" mode="array">
      {(field: any) => {
        const variations: { id: string; key: string; value: string }[] =
          field.state.value

        return (
          <div className="space-y-3">
            <AnimatePresence initial={false}>
              {variations.map((variation, index) => (
                <motion.div
                  key={variation.id}
                  layout
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.15 }}
                  className={cn(
                    'flex flex-wrap items-start gap-2 p-2.5',
                    insetSurface,
                  )}
                >
                  <span
                    className={cn(
                      'mt-2.5 size-3 shrink-0 rounded-full ring-2 ring-white dark:ring-slate-900',
                      variationDotColor(index),
                    )}
                  />
                  <form.Field name={`variations[${index}].key`}>
                    {(keyField: any) => {
                      const showError = shouldShowFieldError(
                        keyField.state.meta,
                      )
                      return (
                        <div className="min-w-24 flex-1">
                          <Input
                            placeholder="key e.g. on"
                            value={keyField.state.value}
                            aria-invalid={showError}
                            onBlur={keyField.handleBlur}
                            onChange={(e) =>
                              keyField.handleChange(e.target.value)
                            }
                            className={fieldStyle}
                          />
                          {showError && (
                            <p className="mt-0.5 text-xs text-destructive">
                              {firstFieldError(keyField.state.meta.errors)}
                            </p>
                          )}
                        </div>
                      )
                    }}
                  </form.Field>

                  <ArrowRightIcon className="mt-2.5 size-3.5 shrink-0 text-muted-foreground/50" />

                  <form.Field name={`variations[${index}].value`}>
                    {(valueField: any) => {
                      const showError = shouldShowFieldError(
                        valueField.state.meta,
                      )
                      return (
                        <div className="min-w-24 flex-1">
                          <Input
                            placeholder="value e.g. true"
                            value={valueField.state.value}
                            aria-invalid={showError}
                            onBlur={valueField.handleBlur}
                            onChange={(e) =>
                              valueField.handleChange(e.target.value)
                            }
                            className={fieldStyle}
                          />
                          {showError && (
                            <p className="mt-0.5 text-xs text-destructive">
                              {firstFieldError(valueField.state.meta.errors)}
                            </p>
                          )}
                        </div>
                      )
                    }}
                  </form.Field>

                  <button
                    type="button"
                    aria-label="Remove this variation"
                    disabled={variations.length <= 2}
                    className={cn(
                      circleIconButton,
                      'mt-1 disabled:pointer-events-none disabled:opacity-40',
                    )}
                    onClick={() => field.removeValue(index)}
                  >
                    <XIcon className="size-3.5" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>

            {variations.length <= 2 && (
              <p className="text-xs text-muted-foreground">
                At least 2 variations are required
              </p>
            )}

            <button
              type="button"
              className={pillButton}
              onClick={() => field.pushValue(createVariation())}
            >
              <PlusIcon className="size-4" /> Add Variation
            </button>
          </div>
        )
      }}
    </form.Field>
  )
}
