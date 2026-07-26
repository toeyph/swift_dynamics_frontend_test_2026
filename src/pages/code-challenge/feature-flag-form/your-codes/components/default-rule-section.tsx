import { CircleDotIcon } from 'lucide-react'
import { Label } from '#/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { cn } from '#/lib/utils'
import { firstFieldError, shouldShowFieldError } from '../form-errors'
import { variationDotColor } from '../palette'
import { fieldStyle, insetSurface } from '../style-tokens'
import type { FormInstance, Variation } from '../types'

interface DefaultRuleSectionProps {
  form: FormInstance
}

export function DefaultRuleSection({ form }: DefaultRuleSectionProps) {
  return (
    <form.Subscribe
      selector={(state: any) => state.values.variations as Variation[]}
    >
      {(variations: Variation[]) => (
        <form.Field name="defaultVariationKey">
          {(field: any) => {
            const showError = shouldShowFieldError(field.state.meta)
            return (
              <div className={cn('p-4', insetSurface)}>
                <Label className="mb-2 flex items-center gap-1.5">
                  <CircleDotIcon className="size-3.5 text-violet-600 dark:text-violet-400" />
                  Default Rule — variation returned when no rule matches
                </Label>
                <Select
                  value={field.state.value || undefined}
                  onValueChange={(value: string) => field.handleChange(value)}
                >
                  <SelectTrigger className={cn('w-full sm:w-64', fieldStyle)}>
                    <SelectValue placeholder="Select default variation">
                      {field.state.value && (
                        <span className="flex items-center gap-1.5">
                          <span
                            className={cn(
                              'size-2 rounded-full',
                              variationDotColor(
                                variations.findIndex(
                                  (v) => v.key === field.state.value,
                                ),
                              ),
                            )}
                          />
                          {field.state.value}
                        </span>
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {variations.map((variation, variationIndex) =>
                      variation.key.trim() ? (
                        <SelectItem key={variation.id} value={variation.key}>
                          <span className="flex items-center gap-1.5">
                            <span
                              className={cn(
                                'size-2 rounded-full',
                                variationDotColor(variationIndex),
                              )}
                            />
                            {variation.key}
                          </span>
                        </SelectItem>
                      ) : null,
                    )}
                  </SelectContent>
                </Select>
                {showError && (
                  <p className="mt-1 text-xs text-destructive">
                    {firstFieldError(field.state.meta.errors)}
                  </p>
                )}
              </div>
            )
          }}
        </form.Field>
      )}
    </form.Subscribe>
  )
}
