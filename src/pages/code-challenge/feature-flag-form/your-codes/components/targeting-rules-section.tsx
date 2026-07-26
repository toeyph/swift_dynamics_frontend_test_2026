import { AnimatePresence, Reorder, useDragControls } from 'motion/react'
import { PlusIcon, TargetIcon } from 'lucide-react'
import { createTargetingRule } from '../default-values'
import type { GroupOption } from '../group-options'
import { reorderRulesById } from '../reorder-rules'
import { pillButton } from '../style-tokens'
import type { FormInstance, TargetingRuleFormShape } from '../types'
import { RuleCard } from './rule-card'

interface TargetingRulesSectionProps {
  form: FormInstance
  availableGroups: GroupOption[]
}

interface RuleRowProps {
  form: FormInstance
  rule: TargetingRuleFormShape
  ruleIndex: number
  availableGroups: GroupOption[]
  onRemove: () => void
}

function RuleRow({
  form,
  rule,
  ruleIndex,
  availableGroups,
  onRemove,
}: RuleRowProps) {
  const dragControls = useDragControls()

  return (
    <Reorder.Item
      value={rule}
      dragListener={false}
      dragControls={dragControls}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      whileDrag={{ scale: 1.02, boxShadow: '0 12px 32px rgba(0,0,0,0.12)' }}
      transition={{ duration: 0.18 }}
    >
      <RuleCard
        form={form}
        rule={rule}
        ruleIndex={ruleIndex}
        availableGroups={availableGroups}
        onRemove={onRemove}
        dragControls={dragControls}
      />
    </Reorder.Item>
  )
}

export function TargetingRulesSection({
  form,
  availableGroups,
}: TargetingRulesSectionProps) {
  return (
    <form.Field name="targetingRules" mode="array">
      {(field: any) => {
        const rules: TargetingRuleFormShape[] = field.state.value

        return (
          <div className="space-y-4">
            {rules.length === 0 && (
              <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-300/70 bg-slate-50/40 px-4 py-10 text-center dark:border-white/10 dark:bg-white/[0.02]">
                <div className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/15 to-orange-500/10 text-amber-500 dark:text-amber-400">
                  <TargetIcon className="size-5" />
                </div>
                <p className="text-sm text-muted-foreground">
                  No targeting rules yet — the flag will always use the default
                  rule
                </p>
              </div>
            )}

            <Reorder.Group
              axis="y"
              values={rules}
              onReorder={(next: TargetingRuleFormShape[]) =>
                form.setFieldValue(
                  'targetingRules',
                  reorderRulesById(
                    next,
                    form.getFieldValue(
                      'targetingRules',
                    ) as TargetingRuleFormShape[],
                  ),
                )
              }
              className="space-y-4"
            >
              <AnimatePresence initial={false}>
                {rules.map((rule, index) => (
                  <RuleRow
                    key={rule.id}
                    form={form}
                    rule={rule}
                    ruleIndex={index}
                    availableGroups={availableGroups}
                    onRemove={() => {
                      const current = field.state
                        .value as TargetingRuleFormShape[]
                      const target = current.findIndex((r) => r.id === rule.id)
                      if (target !== -1) field.removeValue(target)
                    }}
                  />
                ))}
              </AnimatePresence>
            </Reorder.Group>

            <button
              type="button"
              className={pillButton}
              onClick={() => field.pushValue(createTargetingRule())}
            >
              <PlusIcon className="size-4" /> Add Targeting Rule
            </button>
          </div>
        )
      }}
    </form.Field>
  )
}
