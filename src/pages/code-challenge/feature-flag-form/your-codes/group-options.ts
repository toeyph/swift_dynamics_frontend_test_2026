import type { ConditionNode, TargetGroup } from './types'

export interface GroupOption {
  id: string
  name: string
  depth: number
}

export function flattenGroupOptions(
  groups: TargetGroup[],
  depth = 0,
): GroupOption[] {
  return groups.flatMap((group) => [
    { id: group.id, name: group.name.trim() || '(unnamed)', depth },
    ...flattenGroupOptions(group.groups, depth + 1),
  ])
}

export function flattenGroupsWithPath(
  groups: TargetGroup[],
  basePath: Array<string | number> = ['groups'],
  acc: Array<{ group: TargetGroup; path: Array<string | number> }> = [],
) {
  groups.forEach((group, index) => {
    const path = [...basePath, index]
    acc.push({ group, path })
    flattenGroupsWithPath(group.groups, [...path, 'groups'], acc)
  })
  return acc
}

export function collectDuplicateGroupNameIds(
  groups: TargetGroup[],
): Set<string> {
  const seenNames = new Set<string>()
  const duplicateIds = new Set<string>()

  for (const { group } of flattenGroupsWithPath(groups)) {
    const name = group.name.trim()
    if (!name) continue
    if (seenNames.has(name)) duplicateIds.add(group.id)
    else seenNames.add(name)
  }

  return duplicateIds
}

export function collectGroupIds(
  groups: TargetGroup[],
  acc: Set<string> = new Set(),
): Set<string> {
  for (const group of groups) {
    acc.add(group.id)
    collectGroupIds(group.groups, acc)
  }
  return acc
}

export function pruneGroupRefs(
  node: ConditionNode,
  validGroupIds: Set<string>,
): ConditionNode {
  const groupIds = node.groupIds.filter((id) => validGroupIds.has(id))
  const children = node.children.map((child) =>
    pruneGroupRefs(child, validGroupIds),
  )

  const unchanged =
    groupIds.length === node.groupIds.length &&
    children.every((child, index) => child === node.children[index])

  return unchanged ? node : { ...node, groupIds, children }
}

export function collectReferencedGroupIds(
  node: ConditionNode,
  acc: Set<string> = new Set(),
): Set<string> {
  for (const id of node.groupIds) acc.add(id)
  for (const child of node.children) collectReferencedGroupIds(child, acc)
  return acc
}
