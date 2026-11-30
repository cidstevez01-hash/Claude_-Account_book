import { useLayoutEffect, useRef } from 'react'
import { useEntryDetailSelection } from './useEntryDetailSelection'
import { useEntryHighlight } from './useEntryHighlight'
import type { CategoryListPosition } from '../lib/detailSheetReturnMemory'
import type { Entry } from '../types'

interface Options {
  active: boolean
  entries: Entry[]
  allEntries: Entry[]
  initialViewEntryId?: string | null
  initialListPosition?: CategoryListPosition | null
}

/** Both chart drilldowns keep their own scroll container, including across /add. */
export function useCategoryDetailNavigation({ active, entries, allEntries, initialViewEntryId, initialListPosition }: Options) {
  const listRef = useRef<HTMLDivElement>(null)
  const [viewEntry, selectEntry] = useEntryDetailSelection(allEntries)
  const { highlightedId, highlightEntry } = useEntryHighlight('cat-entry', listRef)
  const position = useRef<CategoryListPosition | null>(null)
  const pendingPosition = useRef<CategoryListPosition | null>(null)
  const pendingView = useRef<string | null>(null)
  const previousViewId = useRef<string | null>(null)

  useLayoutEffect(() => {
    pendingView.current = initialViewEntryId ?? null
    position.current = initialListPosition ?? null
    pendingPosition.current = initialListPosition ?? null
  }, [initialViewEntryId, initialListPosition])

  useLayoutEffect(() => {
    if (!active) return
    const id = pendingView.current
    const found = id ? allEntries.find(entry => entry.id === id) : null
    if (found) {
      selectEntry(found)
      pendingView.current = null
    }
  }, [active, initialViewEntryId, allEntries, selectEntry])

  function restore(saved: CategoryListPosition | null) {
    const list = listRef.current
    if (!list || !saved) return
    const cards = Array.from(list.querySelectorAll<HTMLElement>('.entry-card'))
    const target = [saved.entryId, saved.nextId, saved.previousId]
      .map(id => cards.find(card => id && card.id === `cat-entry-${id}`)).find(Boolean)
    list.scrollTop = target
      ? list.scrollTop + target.getBoundingClientRect().top - list.getBoundingClientRect().top - saved.offset
      : saved.scrollTop
  }

  useLayoutEffect(() => {
    if (!active || !listRef.current) return
    // Wait for the records rather than consuming a position against an empty loading list.
    if (pendingPosition.current && (allEntries.length || !pendingView.current)) {
      restore(pendingPosition.current)
      if (!pendingView.current) pendingPosition.current = null
    }
    const previous = previousViewId.current
    if (previous && !viewEntry && !allEntries.some(entry => entry.id === previous)) restore(position.current)
    previousViewId.current = viewEntry?.id ?? null
  }, [active, entries, allEntries, viewEntry, initialListPosition])

  function capturePosition(entryId: string) {
    const list = listRef.current
    if (!list) return position.current ?? undefined
    const cards = Array.from(list.querySelectorAll<HTMLElement>('.entry-card'))
    const index = cards.findIndex(card => card.id === `cat-entry-${entryId}`)
    if (index < 0) return position.current ?? undefined
    const id = (card: HTMLElement | undefined) => card?.id.slice('cat-entry-'.length)
    const saved = {
      scrollTop: list.scrollTop, entryId,
      offset: cards[index].getBoundingClientRect().top - list.getBoundingClientRect().top,
      nextId: id(cards[index + 1]), previousId: id(cards[index - 1]),
    }
    position.current = saved
    return saved
  }

  function openEntry(entry: Entry) {
    capturePosition(entry.id)
    selectEntry(entry)
  }

  function closeEntry() {
    if (viewEntry && entries.some(entry => entry.id === viewEntry.id)) highlightEntry(viewEntry.id)
    else restore(position.current)
    selectEntry(null)
  }

  return { listRef, viewEntry, highlightedId, openEntry, closeEntry, capturePosition }
}
