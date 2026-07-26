import { describe, expect, it } from 'vitest'
import {
  createConditionNode,
  createDefaultFeatureFlag,
  createGroup,
  createTargetingRule,
} from './default-values'
import {
  conditionNodeSchema,
  countFlagErrors,
  featureFlagSchema,
} from './schema'

describe('featureFlagSchema', () => {
  it('accepts a minimal valid flag', () => {
    const flag = createDefaultFeatureFlag()
    flag.key = 'my-flag'

    const result = featureFlagSchema.safeParse(flag)
    expect(result.success).toBe(true)
  })

  it('rejects duplicate variation keys', () => {
    const flag = createDefaultFeatureFlag()
    flag.key = 'my-flag'
    flag.variations[1].key = flag.variations[0].key

    const result = featureFlagSchema.safeParse(flag)
    expect(result.success).toBe(false)
  })

  it('rejects a default variation that does not exist', () => {
    const flag = createDefaultFeatureFlag()
    flag.key = 'my-flag'
    flag.defaultVariationKey = 'does-not-exist'

    const result = featureFlagSchema.safeParse(flag)
    expect(result.success).toBe(false)
  })

  it('rejects a targeting rule pointing at an unknown variation', () => {
    const flag = createDefaultFeatureFlag()
    flag.key = 'my-flag'
    const rule = createTargetingRule()
    rule.variationKey = 'does-not-exist'
    flag.targetingRules = [rule]

    const result = featureFlagSchema.safeParse(flag)
    expect(result.success).toBe(false)
  })

  it('rejects duplicate group names anywhere in the tree', () => {
    const flag = createDefaultFeatureFlag()
    flag.key = 'my-flag'
    const parent = createGroup('beta')
    parent.groups = [createGroup('beta')]
    flag.groups = [parent]

    const result = featureFlagSchema.safeParse(flag)
    expect(result.success).toBe(false)
    expect(
      result.success
        ? []
        : result.error.issues.map((issue) => issue.path.join('.')),
    ).toContain('groups.0.groups.0.name')
  })

  it('accepts distinct group names at different depths', () => {
    const flag = createDefaultFeatureFlag()
    flag.key = 'my-flag'
    const parent = createGroup('beta')
    parent.groups = [createGroup('beta-inner')]
    flag.groups = [parent]

    expect(featureFlagSchema.safeParse(flag).success).toBe(true)
  })

  it('rejects a rule referencing a group that was deleted', () => {
    const flag = createDefaultFeatureFlag()
    flag.key = 'my-flag'
    const rule = createTargetingRule()
    rule.name = 'orphan'
    rule.variationKey = 'on'
    rule.rootNode.conditions = []
    rule.rootNode.groupIds = ['group_that_was_deleted']
    flag.targetingRules = [rule]

    const result = featureFlagSchema.safeParse(flag)
    expect(result.success).toBe(false)
  })

  it('finds the dangling reference even in a nested condition node', () => {
    const flag = createDefaultFeatureFlag()
    flag.key = 'my-flag'
    const rule = createTargetingRule()
    rule.name = 'orphan'
    rule.variationKey = 'on'
    const child = createConditionNode('OR')
    child.conditions = []
    child.groupIds = ['group_that_was_deleted']
    rule.rootNode.children = [child]
    flag.targetingRules = [rule]

    expect(featureFlagSchema.safeParse(flag).success).toBe(false)
  })
})

describe('countFlagErrors', () => {
  it('reports errors for a freshly created flag that was never touched', () => {
    expect(countFlagErrors(createDefaultFeatureFlag())).toBeGreaterThan(0)
  })

  it('returns 0 once the flag is valid', () => {
    const flag = createDefaultFeatureFlag()
    flag.key = 'my-flag'
    expect(countFlagErrors(flag)).toBe(0)
  })

  it('counts each broken field once even when it fails several rules', () => {
    const flag = createDefaultFeatureFlag()
    flag.key = ''
    expect(countFlagErrors(flag)).toBe(1)
  })
})

describe('conditionNodeSchema (recursive)', () => {
  it('rejects an empty node with no conditions, group refs, or children', () => {
    const emptyNode = createConditionNode()
    emptyNode.conditions = []

    const result = conditionNodeSchema.safeParse(emptyNode)
    expect(result.success).toBe(false)
  })

  it('recursively validates nested child nodes', () => {
    const root = createConditionNode()
    root.children = [createConditionNode()]
    root.children[0].conditions = []
    root.children[0].groupIds = []

    const result = conditionNodeSchema.safeParse(root)
    expect(result.success).toBe(false)
  })
})
