import { describe, expect, it } from 'vitest'
import { buildFeatureFlagOutput } from './transform'
import type { FeatureFlag } from './types'

function baseFlag(overrides: Partial<FeatureFlag> = {}): FeatureFlag {
  return {
    key: 'my-new-feature',
    description: 'demo flag',
    enabled: true,
    variations: [
      { id: 'v-on', key: 'on', value: 'true' },
      { id: 'v-off', key: 'off', value: 'false' },
    ],
    groups: [],
    targetingRules: [],
    defaultVariationKey: 'off',
    ...overrides,
  }
}

describe('buildFeatureFlagOutput', () => {
  it('coerces variation values to their literal JSON types', () => {
    const output = buildFeatureFlagOutput(baseFlag())

    expect(output.flags['my-new-feature'].variations).toEqual({
      on: true,
      off: false,
    })
  })

  it('serializes a recursive condition tree with nested AND/OR children', () => {
    const output = buildFeatureFlagOutput(
      baseFlag({
        groups: [{ id: 'g1', name: 'beta-users', roles: [], groups: [] }],
        targetingRules: [
          {
            id: 'rule-1',
            name: 'beta-rollout',
            percentage: 50,
            variationKey: 'on',
            rootNode: {
              id: 'root',
              logic: 'AND',
              conditions: [
                {
                  id: 'c1',
                  attribute: 'country',
                  operator: 'equals',
                  value: 'TH',
                },
              ],
              groupIds: ['g1'],
              children: [
                {
                  id: 'child',
                  logic: 'OR',
                  conditions: [
                    {
                      id: 'c2',
                      attribute: 'plan',
                      operator: 'equals',
                      value: 'pro',
                    },
                  ],
                  groupIds: [],
                  children: [],
                },
              ],
            },
          },
        ],
      }),
    )

    expect(output.flags['my-new-feature'].targeting).toEqual([
      {
        name: 'beta-rollout',
        percentage: 50,
        variation: 'on',
        query: "country == 'TH' and group == 'beta-users' and plan == 'pro'",
      },
    ])
  })

  it('wraps a nested node in parentheses when it holds more than one term', () => {
    const output = buildFeatureFlagOutput(
      baseFlag({
        targetingRules: [
          {
            id: 'rule-1',
            name: 'mixed',
            percentage: 100,
            variationKey: 'on',
            rootNode: {
              id: 'root',
              logic: 'AND',
              conditions: [
                {
                  id: 'c1',
                  attribute: 'country',
                  operator: 'equals',
                  value: 'TH',
                },
              ],
              groupIds: [],
              children: [
                {
                  id: 'child',
                  logic: 'OR',
                  conditions: [
                    {
                      id: 'c2',
                      attribute: 'plan',
                      operator: 'equals',
                      value: 'pro',
                    },
                    {
                      id: 'c3',
                      attribute: 'plan',
                      operator: 'equals',
                      value: 'team',
                    },
                  ],
                  groupIds: [],
                  children: [],
                },
              ],
            },
          },
        ],
      }),
    )

    expect(output.flags['my-new-feature'].targeting[0].query).toBe(
      "country == 'TH' and (plan == 'pro' or plan == 'team')",
    )
  })

  it('maps every operator and keeps non-string values unquoted', () => {
    const queryFor = (
      operator: FeatureFlag['targetingRules'][number]['rootNode']['conditions'][number]['operator'],
      value: string,
    ) => {
      const output = buildFeatureFlagOutput(
        baseFlag({
          targetingRules: [
            {
              id: 'rule-1',
              name: 'r',
              percentage: 100,
              variationKey: 'on',
              rootNode: {
                id: 'root',
                logic: 'AND',
                conditions: [{ id: 'c1', attribute: 'age', operator, value }],
                groupIds: [],
                children: [],
              },
            },
          ],
        }),
      )
      return output.flags['my-new-feature'].targeting[0].query
    }

    expect(queryFor('equals', 'TH')).toBe("age == 'TH'")
    expect(queryFor('notEquals', 'TH')).toBe("age != 'TH'")
    expect(queryFor('greaterThan', '18')).toBe('age > 18')
    expect(queryFor('lessThan', '18')).toBe('age < 18')
    expect(queryFor('contains', 'beta')).toBe("age co 'beta'")
    expect(queryFor('equals', 'true')).toBe('age == true')
    expect(queryFor('in', 'TH, US ,JP')).toBe("age in ('TH', 'US', 'JP')")
  })

  it('escapes quotes inside a value so the query stays parseable', () => {
    const output = buildFeatureFlagOutput(
      baseFlag({
        targetingRules: [
          {
            id: 'rule-1',
            name: 'r',
            percentage: 100,
            variationKey: 'on',
            rootNode: {
              id: 'root',
              logic: 'AND',
              conditions: [
                {
                  id: 'c1',
                  attribute: 'name',
                  operator: 'equals',
                  value: "O'Brien",
                },
              ],
              groupIds: [],
              children: [],
            },
          },
        ],
      }),
    )

    expect(output.flags['my-new-feature'].targeting[0].query).toBe(
      "name == 'O\\'Brien'",
    )
  })

  it('drops references to groups that no longer exist instead of leaking the internal id', () => {
    const output = buildFeatureFlagOutput(
      baseFlag({
        targetingRules: [
          {
            id: 'rule-1',
            name: 'orphan-group-rule',
            percentage: 100,
            variationKey: 'on',
            rootNode: {
              id: 'root',
              logic: 'AND',
              conditions: [],
              groupIds: ['missing-group'],
              children: [],
            },
          },
        ],
      }),
    )

    expect(output.flags['my-new-feature'].targeting[0].query).toBe('')
  })

  it('trims every field the schema validates trimmed', () => {
    const output = buildFeatureFlagOutput(
      baseFlag({
        key: '  my-new-feature  ',
        variations: [
          { id: 'v-on', key: ' on ', value: ' true ' },
          { id: 'v-off', key: 'off', value: 'false' },
        ],
        groups: [
          {
            id: 'g1',
            name: '  beta-users  ',
            roles: [{ id: 'r1', name: '  admin  ' }],
            groups: [],
          },
        ],
        targetingRules: [
          {
            id: 'rule-1',
            name: '  beta-rollout  ',
            percentage: 50,
            variationKey: ' on ',
            rootNode: {
              id: 'root',
              logic: 'AND',
              conditions: [
                {
                  id: 'c1',
                  attribute: '  country  ',
                  operator: 'equals',
                  value: '  TH  ',
                },
              ],
              groupIds: ['g1'],
              children: [],
            },
          },
        ],
        defaultVariationKey: ' off ',
      }),
    )

    const flag = output.flags['my-new-feature']
    expect(flag).toBeDefined()
    expect(Object.keys(flag.variations)).toEqual(['on', 'off'])
    expect(flag.groups).toEqual([
      { name: 'beta-users', roles: ['admin'], groups: [] },
    ])
    expect(flag.defaultRule).toEqual({ variation: 'off' })
    expect(flag.targeting[0]).toMatchObject({
      name: 'beta-rollout',
      variation: 'on',
      query: "country == 'TH' and group == 'beta-users'",
    })
  })

  it('only coerces values that are unambiguously numbers', () => {
    const literalFor = (value: string) => {
      const output = buildFeatureFlagOutput(
        baseFlag({
          variations: [
            { id: 'v-a', key: 'a', value },
            { id: 'v-b', key: 'b', value: 'false' },
          ],
        }),
      )
      return output.flags['my-new-feature'].variations.a
    }

    expect(literalFor('42')).toBe(42)
    expect(literalFor('-3.5')).toBe(-3.5)
    expect(literalFor('true')).toBe(true)

    expect(literalFor('Infinity')).toBe('Infinity')
    expect(literalFor('007')).toBe('007')
    expect(literalFor('0x1f')).toBe('0x1f')
    expect(literalFor('1e5')).toBe('1e5')
    expect(literalFor('9007199254740993')).toBe('9007199254740993')
  })
})
