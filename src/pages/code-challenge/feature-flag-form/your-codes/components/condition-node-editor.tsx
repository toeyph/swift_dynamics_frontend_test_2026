import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { LayersIcon, PlusIcon, XIcon } from 'lucide-react'
import { Badge } from '#/components/ui/badge'
import { Input } from '#/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { cn } from '#/lib/utils'
import { createCondition, createConditionNode } from '../default-values'
import type { GroupOption } from '../group-options'
import { conditionNodeHasTerms, conditionSchema } from '../schema'
import { circleIconButton, fieldStyle, pillButton } from '../style-tokens'
import type { ConditionNode, ConditionOperator } from '../types'

const OPERATOR_LABELS: Record<ConditionOperator, string> = {
  equals: 'Equals',
  notEquals: 'Not equals',
  contains: 'Contains',
  in: 'In list',
  greaterThan: 'Greater than',
  lessThan: 'Less than',
}

interface ConditionNodeEditorProps {
  node: ConditionNode
  availableGroups: GroupOption[]
  onChange: (next: ConditionNode) => void
  onRemove?: () => void
  depth?: number
}

export function ConditionNodeEditor({
  node,
  availableGroups,
  onChange,
  onRemove,
  depth = 0,
}: ConditionNodeEditorProps) {
  const [touched, setTouched] = useState<Set<string>>(new Set())
  const markTouched = (id: string) =>
    setTouched((prev) => new Set(prev).add(id))

  const referencedGroupIds = new Set(node.groupIds)
  const pickableGroups = availableGroups.filter(
    (g) => !referencedGroupIds.has(g.id),
  )

  const content = (
    <>
      <div className="flex items-center justify-between gap-2">
        <div className="relative flex items-center gap-0.5 rounded-2xl bg-slate-100 p-1 dark:bg-white/10">
          {(['AND', 'OR'] as const).map((logic) => (
            <button
              key={logic}
              type="button"
              onClick={() => onChange({ ...node, logic })}
              className="relative z-10 rounded-xl px-3 py-1 text-xs font-bold tracking-wide transition-colors"
            >
              {node.logic === logic && (
                <motion.span
                  layoutId={`logic-pill-${node.id}`}
                  className={cn(
                    'absolute inset-0 -z-10 rounded-xl',
                    logic === 'AND' ? 'bg-indigo-600' : 'bg-amber-500',
                  )}
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                />
              )}
              <span
                className={
                  node.logic === logic
                    ? 'text-white'
                    : 'text-muted-foreground hover:text-foreground'
                }
              >
                {logic}
              </span>
            </button>
          ))}
        </div>

        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            aria-label="Remove this condition group"
            className={circleIconButton}
          >
            <XIcon className="size-3.5" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {!conditionNodeHasTerms(node) && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="text-xs text-destructive"
          >
            This condition group is empty — add at least one condition, group
            reference, or nested group
          </motion.p>
        )}
      </AnimatePresence>

      <div className="space-y-3">
        <AnimatePresence initial={false}>
          {node.conditions.map((condition, index) => {
            const isTouched = touched.has(condition.id)
            const result = conditionSchema.safeParse(condition)
            const attributeError =
              isTouched && !result.success
                ? result.error.issues.find((i) => i.path[0] === 'attribute')
                    ?.message
                : undefined
            const valueError =
              isTouched && !result.success
                ? result.error.issues.find((i) => i.path[0] === 'value')
                    ?.message
                : undefined

            return (
              <motion.div
                key={condition.id}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.15 }}
                className="flex flex-wrap items-start gap-2"
              >
                <div className="min-w-32 flex-1">
                  <Input
                    placeholder="attribute e.g. country"
                    aria-invalid={!!attributeError}
                    value={condition.attribute}
                    onBlur={() => markTouched(condition.id)}
                    onChange={(e) => {
                      const next = [...node.conditions]
                      next[index] = {
                        ...condition,
                        attribute: e.target.value,
                      }
                      onChange({ ...node, conditions: next })
                    }}
                    className={fieldStyle}
                  />
                  {attributeError && (
                    <p className="mt-0.5 text-xs text-destructive">
                      {attributeError}
                    </p>
                  )}
                </div>

                <Select
                  value={condition.operator}
                  onValueChange={(value) => {
                    const next = [...node.conditions]
                    next[index] = {
                      ...condition,
                      operator: value as ConditionOperator,
                    }
                    onChange({ ...node, conditions: next })
                  }}
                >
                  <SelectTrigger className={cn('w-fit', fieldStyle)}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(OPERATOR_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="min-w-32 flex-1">
                  <Input
                    placeholder="value e.g. TH"
                    aria-invalid={!!valueError}
                    value={condition.value}
                    onBlur={() => markTouched(condition.id)}
                    onChange={(e) => {
                      const next = [...node.conditions]
                      next[index] = { ...condition, value: e.target.value }
                      onChange({ ...node, conditions: next })
                    }}
                    className={fieldStyle}
                  />
                  {valueError && (
                    <p className="mt-0.5 text-xs text-destructive">
                      {valueError}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  aria-label="Remove this condition"
                  className={cn(circleIconButton, 'mt-0.5')}
                  onClick={() =>
                    onChange({
                      ...node,
                      conditions: node.conditions.filter(
                        (c) => c.id !== condition.id,
                      ),
                    })
                  }
                >
                  <XIcon className="size-3.5" />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {node.groupIds.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          <AnimatePresence initial={false}>
            {node.groupIds.map((groupId) => {
              const group = availableGroups.find((g) => g.id === groupId)
              return (
                <motion.div
                  key={groupId}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                >
                  <Badge
                    variant="secondary"
                    className="gap-1 border border-border"
                  >
                    Group: {group?.name ?? '(deleted)'}
                    <button
                      type="button"
                      aria-label="Remove this group reference"
                      onClick={() =>
                        onChange({
                          ...node,
                          groupIds: node.groupIds.filter(
                            (id) => id !== groupId,
                          ),
                        })
                      }
                    >
                      <XIcon className="size-3" />
                    </button>
                  </Badge>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className={pillButton}
          onClick={() =>
            onChange({
              ...node,
              conditions: [...node.conditions, createCondition()],
            })
          }
        >
          <PlusIcon className="size-3.5" /> Condition
        </button>

        {pickableGroups.length > 0 && (
          <Select
            value=""
            onValueChange={(groupId) =>
              onChange({ ...node, groupIds: [...node.groupIds, groupId] })
            }
          >
            <SelectTrigger size="sm" className={fieldStyle}>
              <SelectValue placeholder="+ Reference group" />
            </SelectTrigger>
            <SelectContent>
              {pickableGroups.map((group) => (
                <SelectItem key={group.id} value={group.id}>
                  {'—'.repeat(group.depth)} {group.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        <button
          type="button"
          className={pillButton}
          onClick={() =>
            onChange({
              ...node,
              children: [...node.children, createConditionNode('AND')],
            })
          }
        >
          <LayersIcon className="size-3.5" /> Nested group
        </button>
      </div>

      {node.children.length > 0 && (
        <div className="space-y-4 border-l-2 border-violet-200/70 pl-4 dark:border-violet-400/20">
          <AnimatePresence initial={false}>
            {node.children.map((child, index) => (
              <ConditionNodeEditor
                key={child.id}
                node={child}
                availableGroups={availableGroups}
                depth={depth + 1}
                onChange={(updatedChild) => {
                  const next = [...node.children]
                  next[index] = updatedChild
                  onChange({ ...node, children: next })
                }}
                onRemove={() =>
                  onChange({
                    ...node,
                    children: node.children.filter((c) => c.id !== child.id),
                  })
                }
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </>
  )

  if (depth === 0) {
    return (
      <motion.div
        layout
        className="space-y-4 rounded-2xl bg-violet-50/40 p-3.5 dark:bg-violet-500/[0.05]"
      >
        {content}
      </motion.div>
    )
  }

  return (
    <motion.div layout className="space-y-4">
      {content}
    </motion.div>
  )
}
