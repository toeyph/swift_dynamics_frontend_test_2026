import type { TargetingRuleFormShape } from './types'

export function reorderRulesById(
  reordered: Array<{ id: string }>,
  current: TargetingRuleFormShape[],
): TargetingRuleFormShape[] {
  const remaining = new Map(current.map((rule) => [rule.id, rule]))

  const result = reordered.flatMap((stale) => {
    const rule = remaining.get(stale.id)
    if (!rule) return []
    remaining.delete(stale.id)
    return [rule]
  })

  return [...result, ...remaining.values()]
}
