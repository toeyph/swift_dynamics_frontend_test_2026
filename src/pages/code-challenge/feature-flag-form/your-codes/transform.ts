import type {
  Condition,
  ConditionNode,
  ConditionOperator,
  FeatureFlag,
  TargetGroup,
} from './types'

const NUMERIC_LITERAL = /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/

function parseLiteral(raw: string): unknown {
  const trimmed = raw.trim()
  if (trimmed === 'true') return true
  if (trimmed === 'false') return false

  if (NUMERIC_LITERAL.test(trimmed)) {
    const parsed = Number(trimmed)
    if (Number.isInteger(parsed) && !Number.isSafeInteger(parsed))
      return trimmed
    return parsed
  }

  return trimmed
}

function flattenGroupNames(
  groups: TargetGroup[],
  acc: Record<string, string> = {},
) {
  for (const group of groups) {
    acc[group.id] = group.name.trim()
    flattenGroupNames(group.groups, acc)
  }
  return acc
}

function serializeGroup(group: TargetGroup): Record<string, unknown> {
  return {
    name: group.name.trim(),
    roles: group.roles.map((role) => role.name.trim()),
    groups: group.groups.map(serializeGroup),
  }
}

const QUERY_OPERATORS: Record<ConditionOperator, string> = {
  equals: '==',
  notEquals: '!=',
  greaterThan: '>',
  lessThan: '<',
  contains: 'co',
  in: 'in',
}

function quoteQueryString(value: string) {
  return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
}

function formatQueryValue(raw: string): string {
  const literal = parseLiteral(raw)
  if (typeof literal === 'number' || typeof literal === 'boolean') {
    return String(literal)
  }
  return quoteQueryString(String(literal))
}

function formatCondition(condition: Condition): string {
  const attribute = condition.attribute.trim()
  const operator = QUERY_OPERATORS[condition.operator]

  if (condition.operator === 'in') {
    const items = condition.value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .map(formatQueryValue)
    return `${attribute} ${operator} (${items.join(', ')})`
  }

  return `${attribute} ${operator} ${formatQueryValue(condition.value)}`
}

function serializeConditionNode(
  node: ConditionNode,
  groupNameById: Record<string, string>,
): { text: string; termCount: number } {
  const terms: string[] = [
    ...node.conditions.map(formatCondition),
    ...node.groupIds.flatMap((groupId) => {
      const name = groupNameById[groupId]
      return name ? [`group == ${quoteQueryString(name)}`] : []
    }),
    ...node.children.flatMap((child) => {
      const nested = serializeConditionNode(child, groupNameById)
      if (nested.termCount === 0) return []
      return [nested.termCount > 1 ? `(${nested.text})` : nested.text]
    }),
  ]

  return {
    text: terms.join(` ${node.logic.toLowerCase()} `),
    termCount: terms.length,
  }
}

export function buildFeatureFlagOutput(flag: FeatureFlag) {
  const groupNameById = flattenGroupNames(flag.groups)

  const variations = Object.fromEntries(
    flag.variations.map((variation) => [
      variation.key.trim(),
      parseLiteral(variation.value),
    ]),
  )

  const targeting = flag.targetingRules.map((rule) => ({
    name: rule.name.trim(),
    query: serializeConditionNode(rule.rootNode, groupNameById).text,
    percentage: rule.percentage,
    variation: rule.variationKey.trim(),
  }))

  return {
    flags: {
      [flag.key.trim() || 'untitled-flag']: {
        description: flag.description,
        enabled: flag.enabled,
        variations,
        groups: flag.groups.map(serializeGroup),
        targeting,
        defaultRule: { variation: flag.defaultVariationKey.trim() },
      },
    },
  }
}
