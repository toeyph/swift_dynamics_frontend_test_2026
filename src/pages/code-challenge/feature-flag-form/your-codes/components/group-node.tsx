import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { FolderIcon, PlusIcon, ShieldIcon, XIcon } from 'lucide-react'
import { Input } from '#/components/ui/input'
import { cn } from '#/lib/utils'
import { createGroup, createRole } from '../default-values'
import { groupSelfSchema, roleSchema } from '../schema'
import {
  circleIconButton,
  fieldStyle,
  insetSurface,
  pillButton,
} from '../style-tokens'
import type { TargetGroup } from '../types'

interface GroupNodeProps {
  group: TargetGroup
  duplicateNameIds?: Set<string>
  onChange: (next: TargetGroup) => void
  onRemove?: () => void
  depth?: number
}

export function GroupNode({
  group,
  duplicateNameIds,
  onChange,
  onRemove,
  depth = 0,
}: GroupNodeProps) {
  const [nameTouched, setNameTouched] = useState(false)
  const [touchedRoles, setTouchedRoles] = useState<Set<string>>(new Set())
  const markRoleTouched = (id: string) =>
    setTouchedRoles((prev) => new Set(prev).add(id))

  const nameResult = groupSelfSchema.shape.name.safeParse(group.name)
  const isDuplicateName = duplicateNameIds?.has(group.id) ?? false
  const nameError = !nameResult.success
    ? nameTouched
      ? nameResult.error.issues[0]?.message
      : undefined
    : isDuplicateName
      ? `Duplicate group name "${group.name.trim()}" — group names must be unique`
      : undefined

  const content = (
    <>
      <div className="flex items-start gap-2">
        <div className="mt-1.5 flex size-7 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/15 to-cyan-500/10 text-sky-600 dark:text-sky-400">
          <FolderIcon className="size-4" />
        </div>
        <div className="flex-1">
          <Input
            placeholder="Group name e.g. beta-users"
            aria-invalid={!!nameError}
            value={group.name}
            onBlur={() => setNameTouched(true)}
            onChange={(e) => onChange({ ...group, name: e.target.value })}
            className={fieldStyle}
          />
          {nameError && (
            <p className="mt-0.5 text-xs text-destructive">{nameError}</p>
          )}
        </div>
        {onRemove && (
          <button
            type="button"
            aria-label="Remove this group"
            className={cn(circleIconButton, 'mt-1')}
            onClick={onRemove}
          >
            <XIcon className="size-3.5" />
          </button>
        )}
      </div>

      <div className="space-y-2 pl-1">
        <p className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
          <ShieldIcon className="size-3" />
          Roles
        </p>
        <AnimatePresence initial={false}>
          {group.roles.map((role, index) => {
            const isTouched = touchedRoles.has(role.id)
            const result = roleSchema.shape.name.safeParse(role.name)
            const error =
              isTouched && !result.success
                ? result.error.issues[0]?.message
                : undefined
            return (
              <motion.div
                key={role.id}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.15 }}
                className="flex items-center gap-2"
              >
                <div className="flex-1">
                  <Input
                    placeholder="Role name e.g. admin"
                    aria-invalid={!!error}
                    value={role.name}
                    onBlur={() => markRoleTouched(role.id)}
                    onChange={(e) => {
                      const next = [...group.roles]
                      next[index] = { ...role, name: e.target.value }
                      onChange({ ...group, roles: next })
                    }}
                    className={fieldStyle}
                  />
                  {error && (
                    <p className="mt-0.5 text-xs text-destructive">{error}</p>
                  )}
                </div>
                <button
                  type="button"
                  aria-label="Remove this role"
                  className={circleIconButton}
                  onClick={() =>
                    onChange({
                      ...group,
                      roles: group.roles.filter((r) => r.id !== role.id),
                    })
                  }
                >
                  <XIcon className="size-3.5" />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
        <button
          type="button"
          className={pillButton}
          onClick={() =>
            onChange({ ...group, roles: [...group.roles, createRole()] })
          }
        >
          <PlusIcon className="size-3.5" /> Role
        </button>
      </div>

      {group.groups.length > 0 && (
        <div className="space-y-4 border-l-2 border-sky-200/70 pl-4 dark:border-sky-400/20">
          <AnimatePresence initial={false}>
            {group.groups.map((child, index) => (
              <GroupNode
                key={child.id}
                group={child}
                duplicateNameIds={duplicateNameIds}
                depth={depth + 1}
                onChange={(updatedChild) => {
                  const next = [...group.groups]
                  next[index] = updatedChild
                  onChange({ ...group, groups: next })
                }}
                onRemove={() =>
                  onChange({
                    ...group,
                    groups: group.groups.filter((g) => g.id !== child.id),
                  })
                }
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      <button
        type="button"
        className={pillButton}
        onClick={() =>
          onChange({ ...group, groups: [...group.groups, createGroup()] })
        }
      >
        <PlusIcon className="size-3.5" /> Sub-group
      </button>
    </>
  )

  if (depth === 0) {
    return (
      <motion.div layout className={cn('space-y-4 p-4', insetSurface)}>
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
