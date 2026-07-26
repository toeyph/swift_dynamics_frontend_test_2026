import { describe, expect, it } from 'vitest'
import { FormApi } from '@tanstack/react-form'
import {
  createCondition,
  createDefaultFeatureFlag,
  createGroup,
  createTargetingRule,
} from './default-values'
import { collectGroupIds, pruneGroupRefs } from './group-options'
import { countFlagErrors, featureFlagSchema } from './schema'
import { buildFeatureFlagOutput } from './transform'
import type {
  ConditionNode,
  FeatureFlag,
  FormInstance,
  TargetGroup,
} from './types'

function deleteAllGroups(form: FormInstance) {
  const nextGroups: TargetGroup[] = []
  form.setFieldValue('groups', nextGroups as any)

  const validIds = collectGroupIds(nextGroups)
  const rules = form.getFieldValue('targetingRules') as Array<any>
  const nextRules = rules.map((rule) => {
    const rootNode = pruneGroupRefs(rule.rootNode as ConditionNode, validIds)
    return rootNode === rule.rootNode ? rule : { ...rule, rootNode }
  })
  const pruned = nextRules.some((rule, index) => rule !== rules[index])
  if (pruned) form.setFieldValue('targetingRules', nextRules as any)

  return { pruned, values: form.state.values as unknown as FeatureFlag }
}

function formFor(flag: FeatureFlag) {
  const form = new FormApi({
    defaultValues: flag as any,
    validators: { onChange: featureFlagSchema as any },
  })
  form.mount()
  return form
}

describe('deleting a group cascades through the real form store', () => {
  it('strips the reference but keeps a rule that still has other terms valid', () => {
    const flag = createDefaultFeatureFlag()
    flag.key = 'my-flag'

    const group = createGroup('beta-users')
    flag.groups = [group]

    const rule = createTargetingRule()
    rule.name = 'beta-rollout'
    rule.variationKey = 'on'
    rule.rootNode.conditions = [
      { ...createCondition(), attribute: 'country', value: 'TH' },
    ]
    rule.rootNode.groupIds = [group.id]
    flag.targetingRules = [rule]

    const form = formFor(flag)
    expect(countFlagErrors(form.state.values)).toBe(0)

    const { pruned, values } = deleteAllGroups(form)

    expect(pruned).toBe(true)
    expect(values.targetingRules[0].rootNode.groupIds).toEqual([])
    expect(countFlagErrors(values)).toBe(0)

    const json = JSON.stringify(buildFeatureFlagOutput(values))
    expect(json).not.toContain(group.id)
    expect(json).not.toContain('group_')
  })

  it('turns a rule whose only term was the deleted group into a visible empty-group error', () => {
    const flag = createDefaultFeatureFlag()
    flag.key = 'my-flag'

    const group = createGroup('beta-users')
    flag.groups = [group]

    const rule = createTargetingRule()
    rule.name = 'beta-rollout'
    rule.variationKey = 'on'
    rule.rootNode.conditions = []
    rule.rootNode.groupIds = [group.id]
    flag.targetingRules = [rule]

    const form = formFor(flag)
    const { values } = deleteAllGroups(form)

    expect(values.targetingRules[0].rootNode.groupIds).toEqual([])
    expect(countFlagErrors(values)).toBe(1)

    const json = JSON.stringify(buildFeatureFlagOutput(values))
    expect(json).not.toContain(group.id)
  })

  it('without the prune, the same deletion leaves a dangling reference behind', () => {
    const flag = createDefaultFeatureFlag()
    flag.key = 'my-flag'
    const group = createGroup('beta-users')
    const rule = createTargetingRule()
    rule.name = 'beta-rollout'
    rule.variationKey = 'on'
    rule.rootNode.conditions = [
      { ...createCondition(), attribute: 'country', value: 'TH' },
    ]
    rule.rootNode.groupIds = [group.id]
    flag.groups = []
    flag.targetingRules = [rule]

    expect(countFlagErrors(flag)).toBeGreaterThan(0)
  })
})
