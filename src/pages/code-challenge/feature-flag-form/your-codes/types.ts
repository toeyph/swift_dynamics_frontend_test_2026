export const CONDITION_OPERATORS = [
  'equals',
  'notEquals',
  'contains',
  'in',
  'greaterThan',
  'lessThan',
] as const
export type ConditionOperator = (typeof CONDITION_OPERATORS)[number]

export const LOGIC_OPERATORS = ['AND', 'OR'] as const
export type LogicOperator = (typeof LOGIC_OPERATORS)[number]

export interface Role {
  id: string
  name: string
}

export interface TargetGroup {
  id: string
  name: string
  roles: Role[]
  groups: TargetGroup[]
}

export interface Condition {
  id: string
  attribute: string
  operator: ConditionOperator
  value: string
}

export interface ConditionNode {
  id: string
  logic: LogicOperator
  conditions: Condition[]
  groupIds: string[]
  children: ConditionNode[]
}

export interface Variation {
  id: string
  key: string
  value: string
}

export interface TargetingRule {
  id: string
  name: string
  rootNode: ConditionNode
  percentage: number
  variationKey: string
}

export interface FeatureFlag {
  key: string
  description: string
  enabled: boolean
  variations: Variation[]
  groups: TargetGroup[]
  targetingRules: TargetingRule[]
  defaultVariationKey: string
}

export interface TargetingRuleFormShape extends Omit<
  TargetingRule,
  'rootNode'
> {
  rootNode: unknown
}

export interface FeatureFlagFormShape extends Omit<
  FeatureFlag,
  'groups' | 'targetingRules'
> {
  groups: unknown
  targetingRules: TargetingRuleFormShape[]
}


export type FormInstance = any
