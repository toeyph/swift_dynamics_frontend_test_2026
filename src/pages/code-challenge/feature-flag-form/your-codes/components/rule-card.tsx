import type { DragControls } from 'motion/react'
import { useState } from 'react'
import { GripVerticalIcon, XIcon } from 'lucide-react'
import { Input } from '#/components/ui/input'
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
import type { GroupOption } from '../group-options'
import { variationDotColor } from '../palette'
import { circleIconButton, fieldStyle, insetSurface } from '../style-tokens'
import type {
  ConditionNode,
  FormInstance,
  TargetingRuleFormShape,
  Variation,
} from '../types'
import { ConditionNodeEditor } from './condition-node-editor'

interface RuleCardProps {
  form: FormInstance
  rule: TargetingRuleFormShape
  ruleIndex: number
  availableGroups: GroupOption[]
  onRemove: () => void
  dragControls?: DragControls
}

function frozenField(value: unknown) {
  return {
    state: { value, meta: { isTouched: false, errors: [] as unknown[] } },
    handleChange: () => {},
    handleBlur: () => {},
  }
}

function resolveField(
  liveField: unknown,
  form: FormInstance,
  ruleIndex: number,
  rule: TargetingRuleFormShape,
  key: 'name' | 'percentage' | 'variationKey' | 'rootNode',
): any {
  const live = form.getFieldValue(`targetingRules[${ruleIndex}]`) as
    | TargetingRuleFormShape
    | undefined

  return !live || live.id !== rule.id ? frozenField(rule[key]) : liveField
}

function PercentageField({ field }: { field: any }) {
  const [draft, setDraft] = useState<string | null>(null)
  const showError = shouldShowFieldError(field.state.meta)

  const displayValue = draft ?? String(field.state.value ?? '')

  const handleTyping = (raw: string) => {
    setDraft(raw)
    if (raw.trim() === '') return
    const parsed = Number(raw)
    if (Number.isFinite(parsed)) field.handleChange(parsed)
  }

  return (
    <div>
      <Label className="mb-1.5">Percentage (%)</Label>
      <div className="flex items-center gap-2">
        <input
          type="range"
          min={0}
          max={100}
          value={field.state.value ?? 0}
          onChange={(e) => {
            setDraft(null)
            field.handleChange(Number(e.target.value))
          }}
          className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-muted accent-violet-600"
        />
        <Input
          type="number"
          min={0}
          max={100}
          value={displayValue}
          aria-invalid={showError}
          onBlur={() => {
            setDraft(null)
            field.handleBlur()
          }}
          onChange={(e) => handleTyping(e.target.value)}
          className={cn('w-16 shrink-0 text-center', fieldStyle)}
        />
      </div>
      {showError && (
        <p className="mt-0.5 text-xs text-destructive">
          {firstFieldError(field.state.meta.errors)}
        </p>
      )}
    </div>
  )
}

export function RuleCard({
  form,
  rule,
  ruleIndex,
  availableGroups,
  onRemove,
  dragControls,
}: RuleCardProps) {
  return (
    <div className={cn('space-y-4 p-4', insetSurface)}>
      <div className="flex items-start gap-2">
        <button
          type="button"
          aria-label="Drag to reorder rule"
          className="mt-2 flex size-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing"
          style={{ touchAction: 'none' }}
          onPointerDown={(e) => dragControls?.start(e)}
        >
          <GripVerticalIcon className="size-4" />
        </button>

        <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-[2fr_1fr_1fr]">
          <form.Field name={`targetingRules[${ruleIndex}].name`}>
            {(liveField: any) => {
              const field = resolveField(
                liveField,
                form,
                ruleIndex,
                rule,
                'name',
              )
              const showError = shouldShowFieldError(field.state.meta)
              return (
                <div>
                  <Label className="mb-1.5">Rule name</Label>
                  <Input
                    placeholder="e.g. beta-rollout"
                    value={field.state.value ?? ''}
                    aria-invalid={showError}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className={fieldStyle}
                  />
                  {showError && (
                    <p className="mt-0.5 text-xs text-destructive">
                      {firstFieldError(field.state.meta.errors)}
                    </p>
                  )}
                </div>
              )
            }}
          </form.Field>

          <form.Field name={`targetingRules[${ruleIndex}].percentage`}>
            {(liveField: any) => (
              <PercentageField
                field={resolveField(
                  liveField,
                  form,
                  ruleIndex,
                  rule,
                  'percentage',
                )}
              />
            )}
          </form.Field>

          <form.Subscribe
            selector={(state: any) => state.values.variations as Variation[]}
          >
            {(variations: Variation[]) => (
              <form.Field name={`targetingRules[${ruleIndex}].variationKey`}>
                {(liveField: any) => {
                  const field = resolveField(
                    liveField,
                    form,
                    ruleIndex,
                    rule,
                    'variationKey',
                  )
                  const showError = shouldShowFieldError(field.state.meta)
                  return (
                    <div>
                      <Label className="mb-1.5">Variation to return</Label>
                      <Select
                        value={field.state.value ?? ''}
                        onValueChange={(value: string) =>
                          field.handleChange(value)
                        }
                      >
                        <SelectTrigger className={cn('w-full', fieldStyle)}>
                          <SelectValue placeholder="Select variation">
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
                              <SelectItem
                                key={variation.id}
                                value={variation.key}
                              >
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
                        <p className="mt-0.5 text-xs text-destructive">
                          {firstFieldError(field.state.meta.errors)}
                        </p>
                      )}
                    </div>
                  )
                }}
              </form.Field>
            )}
          </form.Subscribe>
        </div>

        <button
          type="button"
          aria-label="Remove this rule"
          className={cn(circleIconButton, 'mt-0.5')}
          onClick={onRemove}
        >
          <XIcon className="size-3.5" />
        </button>
      </div>

      <div>
        <Label className="mb-2">Targeting conditions</Label>
        <form.Field name={`targetingRules[${ruleIndex}].rootNode`}>
          {(liveField: unknown) => {
            const field = resolveField(
              liveField,
              form,
              ruleIndex,
              rule,
              'rootNode',
            )

            const node = field.state.value as ConditionNode | undefined
            if (!node) return null

            return (
              <ConditionNodeEditor
                node={node}
                availableGroups={availableGroups}
                onChange={field.handleChange}
              />
            )
          }}
        </form.Field>
      </div>
    </div>
  )
}
