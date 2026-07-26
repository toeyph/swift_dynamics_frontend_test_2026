import { describe, expect, it } from 'vitest'
import { createConditionNode, createGroup } from './default-values'
import {
  collectDuplicateGroupNameIds,
  collectGroupIds,
  collectReferencedGroupIds,
  pruneGroupRefs,
} from './group-options'
import { UNKNOWN_VARIATION_DOT_COLOR, variationDotColor } from './palette'
import type { TargetGroup } from './types'

function nestedGroups(): { root: TargetGroup; child: TargetGroup } {
  const child = createGroup('inner')
  const root = createGroup('outer')
  root.groups = [child]
  return { root, child }
}

describe('collectGroupIds', () => {
  it('includes sub-groups at every depth', () => {
    const { root, child } = nestedGroups()
    const grandchild = createGroup('deepest')
    child.groups = [grandchild]

    expect(collectGroupIds([root])).toEqual(
      new Set([root.id, child.id, grandchild.id]),
    )
  })
})

describe('pruneGroupRefs', () => {
  it('removes references to groups that are gone', () => {
    const node = createConditionNode()
    node.groupIds = ['still-here', 'deleted']

    const pruned = pruneGroupRefs(node, new Set(['still-here']))
    expect(pruned.groupIds).toEqual(['still-here'])
  })

  it('prunes nested children too', () => {
    const node = createConditionNode()
    const child = createConditionNode('OR')
    child.groupIds = ['deleted']
    node.children = [child]

    const pruned = pruneGroupRefs(node, new Set(['still-here']))
    expect(pruned.children[0].groupIds).toEqual([])
  })

  it('returns the exact same node when nothing needs pruning', () => {
    const node = createConditionNode()
    const child = createConditionNode('OR')
    child.groupIds = ['still-here']
    node.children = [child]

    expect(pruneGroupRefs(node, new Set(['still-here']))).toBe(node)
  })
})

describe('collectReferencedGroupIds', () => {
  it('walks the whole condition tree', () => {
    const node = createConditionNode()
    node.groupIds = ['a']
    const child = createConditionNode('OR')
    child.groupIds = ['b']
    node.children = [child]

    expect(collectReferencedGroupIds(node)).toEqual(new Set(['a', 'b']))
  })
})

describe('collectDuplicateGroupNameIds', () => {
  it('flags the later duplicate, not the first occurrence', () => {
    const first = createGroup('beta')
    const second = createGroup('beta')

    expect(collectDuplicateGroupNameIds([first, second])).toEqual(
      new Set([second.id]),
    )
  })

  it('ignores blank names, which have their own required error', () => {
    expect(
      collectDuplicateGroupNameIds([createGroup('  '), createGroup('')]),
    ).toEqual(new Set())
  })

  it('compares names across nesting levels', () => {
    const { root, child } = nestedGroups()
    child.name = 'outer'

    expect(collectDuplicateGroupNameIds([root])).toEqual(new Set([child.id]))
  })
})

describe('variationDotColor', () => {
  it('falls back to a neutral colour when the variation is not found', () => {
    expect(variationDotColor(-1)).toBe(UNKNOWN_VARIATION_DOT_COLOR)
  })

  it('still cycles through the palette for real indexes', () => {
    expect(variationDotColor(0)).toBe(variationDotColor(5))
    expect(variationDotColor(1)).not.toBe(variationDotColor(0))
  })
})
