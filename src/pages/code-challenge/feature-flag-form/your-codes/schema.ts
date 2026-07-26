import { z } from 'zod'
import {
  collectGroupIds,
  collectReferencedGroupIds,
  flattenGroupsWithPath,
} from './group-options'
import { CONDITION_OPERATORS, LOGIC_OPERATORS } from './types'
import type { Condition, ConditionNode, TargetGroup } from './types'

export const roleSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(1, 'Role name is required'),
})

export const conditionSchema = z.object({
  id: z.string(),
  attribute: z.string().trim().min(1, 'Attribute is required'),
  operator: z.enum(CONDITION_OPERATORS),
  value: z.string().trim().min(1, 'A comparison value is required'),
}) satisfies z.ZodType<Condition>

export const groupSelfSchema = z.object({
  name: z.string().trim().min(1, 'Group name is required'),
})

export const targetGroupSchema: z.ZodType<TargetGroup> = z.lazy(() =>
  z.object({
    id: z.string(),
    name: groupSelfSchema.shape.name,
    roles: z.array(roleSchema),
    groups: z.array(targetGroupSchema),
  }),
)

export function conditionNodeHasTerms(
  node: Pick<ConditionNode, 'conditions' | 'groupIds' | 'children'>,
) {
  return (
    node.conditions.length + node.groupIds.length + node.children.length > 0
  )
}

export const conditionNodeSchema: z.ZodType<ConditionNode> = z.lazy(() =>
  z
    .object({
      id: z.string(),
      logic: z.enum(LOGIC_OPERATORS),
      conditions: z.array(conditionSchema),
      groupIds: z.array(z.string()),
      children: z.array(conditionNodeSchema),
    })
    .refine(conditionNodeHasTerms, {
      message:
        'A condition group needs at least one item (condition, group, or nested group)',
    }),
)

export const variationSchema = z.object({
  id: z.string(),
  key: z
    .string()
    .trim()
    .min(1, 'Variation key is required')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Only a-z, A-Z, 0-9, - and _ are allowed'),
  value: z.string().trim().min(1, 'Value is required'),
})

export const targetingRuleSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(1, 'Rule name is required'),
  rootNode: conditionNodeSchema,
  percentage: z
    .number()
    .min(0, 'Must be between 0 and 100')
    .max(100, 'Must be between 0 and 100'),
  variationKey: z.string().trim().min(1, 'Select a variation'),
})

export const featureFlagSchema = z
  .object({
    key: z
      .string()
      .trim()
      .min(1, 'Flag key is required')
      .regex(/^[a-z0-9-]+$/, 'Only lowercase a-z, 0-9 and - are allowed'),
    description: z
      .string()
      .max(280, 'Description must be 280 characters or fewer'),
    enabled: z.boolean(),
    variations: z
      .array(variationSchema)
      .min(2, 'At least 2 variations are required'),
    groups: z.array(targetGroupSchema),
    targetingRules: z.array(targetingRuleSchema),
    defaultVariationKey: z.string().trim().min(1, 'Select a default variation'),
  })
  .superRefine((values, ctx) => {
    const keys = values.variations.map((v) => v.key)

    keys.forEach((key, index) => {
      if (keys.indexOf(key) !== index) {
        ctx.addIssue({
          code: 'custom',
          path: ['variations', index, 'key'],
          message: `Duplicate variation key "${key}"`,
        })
      }
    })

    if (
      values.defaultVariationKey &&
      !keys.includes(values.defaultVariationKey)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['defaultVariationKey'],
        message: 'The default variation must reference an existing variation',
      })
    }

    values.targetingRules.forEach((rule, index) => {
      if (rule.variationKey && !keys.includes(rule.variationKey)) {
        ctx.addIssue({
          code: 'custom',
          path: ['targetingRules', index, 'variationKey'],
          message: 'The selected variation does not exist',
        })
      }
    })

    const seenGroupNames = new Set<string>()
    flattenGroupsWithPath(values.groups).forEach(({ group, path }) => {
      const name = group.name.trim()
      if (!name) return
      if (seenGroupNames.has(name)) {
        ctx.addIssue({
          code: 'custom',
          path: [...path, 'name'],
          message: `Duplicate group name "${name}" — group names must be unique`,
        })
        return
      }
      seenGroupNames.add(name)
    })

    const validGroupIds = collectGroupIds(values.groups)
    values.targetingRules.forEach((rule, index) => {
      const missingCount = [...collectReferencedGroupIds(rule.rootNode)].filter(
        (id) => !validGroupIds.has(id),
      ).length

      if (missingCount > 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['targetingRules', index, 'rootNode'],
          message:
            missingCount === 1
              ? 'This rule references a group that no longer exists'
              : `This rule references ${missingCount} groups that no longer exist`,
        })
      }
    })
  })

export type FeatureFlagValues = z.infer<typeof featureFlagSchema>

export function countFlagErrors(values: unknown): number {
  const result = featureFlagSchema.safeParse(values)
  if (result.success) return 0

  return new Set(result.error.issues.map((issue) => issue.path.join('.'))).size
}
