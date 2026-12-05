/**
 * Remembers which parts of the wiki sidebar tree are open, per browser and
 * per organisation, so a page reload shows the same tree as before.
 *
 * Everything here is defensive: the stored value may be missing, corrupt,
 * from an older format or refer to pages that were since deleted or moved.
 * In every such case we fall back to an empty state or silently drop the
 * stale ids — the sidebar then simply shows fewer open nodes.
 */
import type { WikiTree, WikiTreeNode } from '@/types/wiki'

export interface WikiTreeUiState {
  /** ids of pages whose children are shown */
  expanded: string[]
  /** keys of collapsed sidebar sections ('personal', 'organisation', 'team:<id>') */
  collapsedSections: string[]
}

const KEY_PREFIX = 'wiki:tree-state:'
/** hard cap so a long-lived browser never grows the entry without bound */
export const MAX_STORED_IDS = 1000

export const treeStateKey = (tenantId: string) => `${KEY_PREFIX}${tenantId}`

const emptyState = (): WikiTreeUiState => ({
  expanded: [],
  collapsedSections: [],
})

const stringList = (value: unknown): string[] =>
  Array.isArray(value)
    ? [
        ...new Set(
          value.filter(
            (v): v is string => typeof v === 'string' && v.length > 0,
          ),
        ),
      ].slice(0, MAX_STORED_IDS)
    : []

/** Read the stored state for a tenant; never throws. */
export const loadTreeState = (tenantId: string): WikiTreeUiState => {
  if (!tenantId || typeof localStorage === 'undefined') return emptyState()
  try {
    const raw = localStorage.getItem(treeStateKey(tenantId))
    if (!raw) return emptyState()
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return emptyState()
    const obj = parsed as Record<string, unknown>
    return {
      expanded: stringList(obj.expanded),
      collapsedSections: stringList(obj.collapsedSections),
    }
  } catch {
    return emptyState()
  }
}

/** Persist the state for a tenant; never throws (quota, private mode, …). */
export const saveTreeState = (tenantId: string, state: WikiTreeUiState) => {
  if (!tenantId || typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(
      treeStateKey(tenantId),
      JSON.stringify({
        expanded: stringList(state.expanded),
        collapsedSections: stringList(state.collapsedSections),
      }),
    )
  } catch {
    // storage full or unavailable — remembering the tree is best effort
  }
}

const collectIds = (nodes: WikiTreeNode[], into: Set<string>) => {
  for (const node of nodes) {
    into.add(node.id)
    if (node.children?.length) collectIds(node.children, into)
  }
}

/**
 * Drop everything that no longer exists in the freshly loaded tree: deleted
 * pages and sections of teams the user is no longer a member of. Moved pages
 * keep their id and therefore stay open in their new place.
 */
export const pruneTreeState = (
  state: WikiTreeUiState,
  tree: WikiTree,
): WikiTreeUiState => {
  const ids = new Set<string>()
  collectIds(tree.personal, ids)
  collectIds(tree.organisation, ids)
  for (const team of tree.teams) collectIds(team.pages, ids)

  const sections = new Set(['personal', 'organisation'])
  for (const team of tree.teams) sections.add(`team:${team.teamId}`)

  return {
    expanded: state.expanded.filter((id) => ids.has(id)),
    collapsedSections: state.collapsedSections.filter((key) =>
      sections.has(key),
    ),
  }
}
