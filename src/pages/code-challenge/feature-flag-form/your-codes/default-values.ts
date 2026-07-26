import type {
  Condition,
  ConditionNode,
  FeatureFlag,
  Role,
  TargetGroup,
  TargetingRule,
  Variation,
} from './types'

export function createId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`
}

export function createRole(name = ''): Role {
  return { id: createId('role'), name }
}

export function createGroup(name = ''): TargetGroup {
  return { id: createId('group'), name, roles: [], groups: [] }
}

export function createCondition(): Condition {
  return { id: createId('cond'), attribute: '', operator: 'equals', value: '' }
}

export function createConditionNode(
  logic: ConditionNode['logic'] = 'AND',
): ConditionNode {
  return {
    id: createId('node'),
    logic,
    conditions: [createCondition()],
    groupIds: [],
    children: [],
  }
}

export function createVariation(key = '', value = ''): Variation {
  return { id: createId('variation'), key, value }
}

export function createTargetingRule(): TargetingRule {
  return {
    id: createId('rule'),
    name: '',
    rootNode: createConditionNode(),
    percentage: 100,
    variationKey: '',
  }
}

export function createDefaultFeatureFlag(): FeatureFlag {
  const onVariation = createVariation('on', 'true')
  const offVariation = createVariation('off', 'false')

  return {
    key: '',
    description: '',
    enabled: true,
    variations: [onVariation, offVariation],
    groups: [],
    targetingRules: [],
    defaultVariationKey: offVariation.key,
  }
}
