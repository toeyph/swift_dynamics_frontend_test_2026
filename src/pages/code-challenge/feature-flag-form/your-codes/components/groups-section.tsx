import { AnimatePresence, motion } from 'motion/react'
import { FolderTreeIcon, PlusIcon } from 'lucide-react'
import { createGroup } from '../default-values'
import {
  collectDuplicateGroupNameIds,
  collectGroupIds,
  pruneGroupRefs,
} from '../group-options'
import { pillButton } from '../style-tokens'
import type {
  ConditionNode,
  FormInstance,
  TargetGroup,
  TargetingRuleFormShape,
} from '../types'
import { GroupNode } from './group-node'

interface GroupsSectionProps {
  form: FormInstance
}

export function GroupsSection({ form }: GroupsSectionProps) {
  return (
    <form.Field name="groups">
      {(field: {
        state: { value: unknown }
        handleChange: (v: TargetGroup[]) => void
      }) => {
        const groups = field.state.value as TargetGroup[]
        const duplicateNameIds = collectDuplicateGroupNameIds(groups)

        const applyGroups = (next: TargetGroup[]) => {
          field.handleChange(next)

          const validIds = collectGroupIds(next)
          const rules = form.getFieldValue(
            'targetingRules',
          ) as TargetingRuleFormShape[]

          const nextRules = rules.map((rule) => {
            const rootNode = pruneGroupRefs(
              rule.rootNode as ConditionNode,
              validIds,
            )
            return rootNode === rule.rootNode ? rule : { ...rule, rootNode }
          })

          const pruned = nextRules.some((rule, index) => rule !== rules[index])
          if (pruned) form.setFieldValue('targetingRules', nextRules)
        }

        return (
          <div className="space-y-4">
            {groups.length === 0 && (
              <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-300/70 bg-slate-50/40 px-4 py-10 text-center dark:border-white/10 dark:bg-white/[0.02]">
                <div className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/15 to-cyan-500/10 text-sky-500 dark:text-sky-400">
                  <FolderTreeIcon className="size-5" />
                </div>
                <p className="text-sm text-muted-foreground">
                  No groups yet — add a group to reference in your targeting
                  rules
                </p>
              </div>
            )}

            <AnimatePresence initial={false}>
              {groups.map((group, index) => (
                <motion.div
                  key={group.id}
                  layout
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.18 }}
                >
                  <GroupNode
                    group={group}
                    duplicateNameIds={duplicateNameIds}
                    onChange={(updated) => {
                      const next = [...groups]
                      next[index] = updated
                      applyGroups(next)
                    }}
                    onRemove={() =>
                      applyGroups(groups.filter((g) => g.id !== group.id))
                    }
                  />
                </motion.div>
              ))}
            </AnimatePresence>

            <button
              type="button"
              className={pillButton}
              onClick={() => applyGroups([...groups, createGroup()])}
            >
              <PlusIcon className="size-4" /> Add Group
            </button>
          </div>
        )
      }}
    </form.Field>
  )
}
