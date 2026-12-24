import type { Parent, Root, RootContent, Text } from 'mdast'

/**
 * Text of a heading whose depth is in `depths` and whose children are plain text; `undefined` for any other node.
 */
export function getHeadingText(node: RootContent, depths: ReadonlySet<number>): string | undefined {
  if (node.type !== 'heading' || !depths.has(node.depth)) {
    return undefined
  }
  if (!node.children.every((child) => child.type === 'text')) {
    return undefined
  }
  return (node.children as Text[])
    .map((child) => child.value)
    .join('')
    .trim()
}

const LEVEL_2_ONLY: ReadonlySet<number> = new Set([2])

/** Text of a level-2 heading whose children are plain text; `undefined` for any other node. */
export function getLevel2HeadingText(node: RootContent): string | undefined {
  return getHeadingText(node, LEVEL_2_ONLY)
}

export function isLevel2Heading(node: RootContent): boolean {
  return node.type === 'heading' && node.depth === 2
}

export interface HeadingGroupSpec<K extends string> {
  /** Starts a group. Returns the group key and the hast properties for its wrapper, or `undefined`. */
  resolveGroup: (node: RootContent) => { key: K; properties: Record<string, string> } | undefined
  /** Ends the open group when a node that does not start a group is reached. */
  endsGroup: (node: RootContent) => boolean
  /** mdast type given to each wrapper node, so each profile's wrappers stay distinguishable. */
  wrapperType: string
}

export interface HeadingGroup<K extends string> {
  key: K
  /** Wrapper node; `data.hProperties` may be extended by the caller before rendering. */
  wrapper: Parent & { data: { hName: string; hProperties: Record<string, string> } }
}

/**
 * Wraps each group (a starting node plus every following node until `endsGroup`) in a
 * `section` element. Wrapping nodes instead of splitting the source keeps one parse, so code
 * fences, tables and local-path links inside a group render exactly as they do outside one.
 * Nodes before the first group, and nodes after a group ends, stay at the root.
 */
export function groupByHeadings<K extends string>(tree: Root, spec: HeadingGroupSpec<K>): HeadingGroup<K>[] {
  const grouped: RootContent[] = []
  const groups: HeadingGroup<K>[] = []
  let openChildren: RootContent[] | null = null

  for (const node of tree.children) {
    const start = spec.resolveGroup(node)
    if (start) {
      const children: RootContent[] = [node]
      const wrapper = {
        type: spec.wrapperType,
        data: {
          hName: 'section',
          hProperties: { ...start.properties },
        },
        children,
      } as unknown as HeadingGroup<K>['wrapper']
      grouped.push(wrapper as unknown as RootContent)
      groups.push({ key: start.key, wrapper })
      openChildren = children
    } else if (openChildren && !spec.endsGroup(node)) {
      openChildren.push(node)
    } else {
      openChildren = null
      grouped.push(node)
    }
  }

  tree.children = grouped
  return groups
}
