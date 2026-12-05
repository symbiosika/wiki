import { beforeEach, describe, expect, it } from 'vitest'
import type { WikiTree, WikiTreeNode } from '@/types/wiki'
import {
  MAX_STORED_IDS,
  loadTreeState,
  pruneTreeState,
  saveTreeState,
  treeStateKey,
} from './wikiTreeState'

const node = (id: string, children: WikiTreeNode[] = []): WikiTreeNode => ({
  id,
  title: id,
  parentId: null,
  position: null,
  contentMode: 'text',
  teamId: null,
  userId: null,
  tenantWide: false,
  updatedAt: '',
  pageType: null,
  publicEffective: false,
  children,
})

const tree: WikiTree = {
  personal: [node('p1', [node('p2', [node('p3')])])],
  organisation: [node('o1')],
  teams: [{ teamId: 't1', name: 'T', role: 'member', pages: [node('tp1')] }],
}

beforeEach(() => localStorage.clear())

describe('loadTreeState / saveTreeState', () => {
  it('round-trips per tenant', () => {
    saveTreeState('a', {
      expanded: ['p1', 'p2'],
      collapsedSections: ['team:t1'],
    })
    expect(loadTreeState('a')).toEqual({
      expanded: ['p1', 'p2'],
      collapsedSections: ['team:t1'],
    })
    expect(loadTreeState('b')).toEqual({ expanded: [], collapsedSections: [] })
  })

  it('falls back to empty state on corrupt or foreign data', () => {
    for (const raw of ['{not json', 'null', '42', '"x"', '[]']) {
      localStorage.setItem(treeStateKey('a'), raw)
      expect(loadTreeState('a')).toEqual({
        expanded: [],
        collapsedSections: [],
      })
    }
    localStorage.setItem(
      treeStateKey('a'),
      JSON.stringify({
        expanded: ['ok', 3, null, '', 'ok'],
        collapsedSections: 'x',
      }),
    )
    expect(loadTreeState('a')).toEqual({
      expanded: ['ok'],
      collapsedSections: [],
    })
  })

  it('ignores a missing tenant id', () => {
    saveTreeState('', { expanded: ['p1'], collapsedSections: [] })
    expect(localStorage.length).toBe(0)
    expect(loadTreeState('')).toEqual({ expanded: [], collapsedSections: [] })
  })

  it('caps the number of stored ids', () => {
    const many = Array.from({ length: MAX_STORED_IDS + 50 }, (_, i) => `id${i}`)
    saveTreeState('a', { expanded: many, collapsedSections: [] })
    expect(loadTreeState('a').expanded).toHaveLength(MAX_STORED_IDS)
  })
})

describe('pruneTreeState', () => {
  it('keeps existing nodes at any depth and drops deleted ones', () => {
    expect(
      pruneTreeState(
        { expanded: ['p1', 'p2', 'gone', 'tp1', 'o1'], collapsedSections: [] },
        tree,
      ).expanded,
    ).toEqual(['p1', 'p2', 'tp1', 'o1'])
  })

  it('drops sections of teams that are no longer in the tree', () => {
    expect(
      pruneTreeState(
        {
          expanded: [],
          collapsedSections: [
            'personal',
            'organisation',
            'team:t1',
            'team:old',
          ],
        },
        tree,
      ).collapsedSections,
    ).toEqual(['personal', 'organisation', 'team:t1'])
  })
})
