import { useState, useRef, useCallback } from 'react'
import type { PanelProps } from '../Panel'

interface UseResizeHandlerProps {
  sizes: number[]
  setSizes: (sizes: number[]) => void
  panelPropsList: PanelProps[]
  direction: 'horizontal' | 'vertical'
  containerRef: React.RefObject<HTMLDivElement | null>
  collapsedStates: boolean[]
  setCollapsedStates: (states: boolean[]) => void
  preCollapseSizesRef: React.MutableRefObject<number[]>
  onResizeStart?: () => void
  onResizeEnd?: (sizes: number[]) => void
  lastSizesRef: React.MutableRefObject<number[]>
  storageId?: string
  storageFn?: { setItem: (k: string, v: string) => void }
}

export function useResizeHandler({
  sizes,
  setSizes,
  panelPropsList,
  direction,
  containerRef,
  collapsedStates,
  setCollapsedStates,
  preCollapseSizesRef,
  onResizeStart,
  onResizeEnd,
  lastSizesRef,
  storageId,
  storageFn
}: UseResizeHandlerProps) {
  const [draggingSeparatorIndex, setDraggingSeparatorIndex] = useState<number | null>(null)
  const [collapseDirection, setCollapseDirection] = useState<string | null>(null)
  const isHorizontal = direction === 'horizontal'

  const dragRef = useRef<{
    index: number
    startPos: number
    startSizes: number[]
    containerSizePx: number
    pointerId: number
  } | null>(null)

  const sessionCollapsedStatesRef = useRef<boolean[]>([])

  const onPointerMove = useCallback(
    (e: PointerEvent) => {
      const drag = dragRef.current
      if (!drag) return

      const currentPos = isHorizontal ? e.clientX : e.clientY
      const deltaPx = currentPos - drag.startPos
      const virtualDeltaPct = (deltaPx / drag.containerSizePx) * 100

      const newSizes = [...drag.startSizes]
      const i = drag.index

      const p1 = panelPropsList[i]
      const p2 = panelPropsList[i + 1]

      const minPct1 = p1.minSize ?? 5
      const minPct2 = p2.minSize ?? 5
      const maxPct1 = p1.maxSize ?? 100
      const maxPct2 = p2.maxSize ?? 100

      const threshold1 = p1.collapseThreshold ?? 5
      const threshold2 = p2.collapseThreshold ?? 5

      let actualDelta = virtualDeltaPct
      let pendingDirection: string | null = null

      const deadZone = 10

      // Calculate hard limits
      let limitMin1 = minPct1 - drag.startSizes[i]
      const limitMax1 = maxPct1 - drag.startSizes[i]

      const limitMin2 = drag.startSizes[i + 1] - maxPct2
      let limitMax2 = drag.startSizes[i + 1] - minPct2

      if (p1.collapsible) {
        const collapseDelta = (p1.collapsedSize ?? 0) - drag.startSizes[i]
        limitMin1 = Math.min(limitMin1, collapseDelta)
      }
      if (p2.collapsible) {
        const collapseDelta = drag.startSizes[i + 1] - (p2.collapsedSize ?? 0)
        limitMax2 = Math.max(limitMax2, collapseDelta)
      }

      const globalMin = Math.max(limitMin1, limitMin2)
      const globalMax = Math.min(limitMax1, limitMax2)

      // Sticky Collapsing/Expansion for Panel 1
      if (p1.collapsible) {
        const virtualSize1 = drag.startSizes[i] + virtualDeltaPct
        const isCurrentlyCollapsed = sessionCollapsedStatesRef.current[i]

        if (isCurrentlyCollapsed) {
          if (virtualSize1 < threshold1) {
            actualDelta = (p1.collapsedSize ?? 0) - drag.startSizes[i]
          } else {
            actualDelta = virtualDeltaPct
            sessionCollapsedStatesRef.current[i] = false
          }
        } else {
          if (virtualSize1 < threshold1) {
            const extraDrag = threshold1 - virtualSize1
            if (extraDrag < deadZone) {
              actualDelta = threshold1 - drag.startSizes[i]
              pendingDirection = isHorizontal ? 'east' : 'south'
            } else {
              actualDelta = (p1.collapsedSize ?? 0) - drag.startSizes[i]
              sessionCollapsedStatesRef.current[i] = true
              pendingDirection = isHorizontal ? 'east' : 'south'
            }
          }
        }
      } else if (drag.startSizes[i] + actualDelta < minPct1) {
        actualDelta = minPct1 - drag.startSizes[i]
      } else if (drag.startSizes[i] + actualDelta > maxPct1) {
        actualDelta = maxPct1 - drag.startSizes[i]
      }

      // Sticky Collapsing/Expansion for Panel 2
      if (p2.collapsible) {
        const virtualSize2 = drag.startSizes[i + 1] - actualDelta
        const isCurrentlyCollapsed = sessionCollapsedStatesRef.current[i + 1]

        if (isCurrentlyCollapsed) {
          if (virtualSize2 < threshold2) {
            actualDelta = drag.startSizes[i + 1] - (p2.collapsedSize ?? 0)
          } else {
            actualDelta = virtualDeltaPct
            sessionCollapsedStatesRef.current[i + 1] = false
          }
        } else {
          if (virtualSize2 < threshold2) {
            const extraDrag = threshold2 - virtualSize2
            if (extraDrag < deadZone) {
              actualDelta = drag.startSizes[i + 1] - threshold2
              pendingDirection = isHorizontal ? 'west' : 'north'
            } else {
              actualDelta = drag.startSizes[i + 1] - (p2.collapsedSize ?? 0)
              sessionCollapsedStatesRef.current[i + 1] = true
              pendingDirection = isHorizontal ? 'west' : 'north'
            }
          }
        }
      } else if (drag.startSizes[i + 1] - actualDelta < minPct2) {
        actualDelta = drag.startSizes[i + 1] - minPct2
      } else if (drag.startSizes[i + 1] - actualDelta > maxPct2) {
        actualDelta = drag.startSizes[i + 1] - maxPct2
      }

      // Final Clamp
      if (actualDelta < globalMin) {
        actualDelta = globalMin
        pendingDirection = null
      } else if (actualDelta > globalMax) {
        actualDelta = globalMax
        pendingDirection = null
      }

      newSizes[i] = drag.startSizes[i] + actualDelta
      newSizes[i + 1] = drag.startSizes[i + 1] - actualDelta

      // Update collapsed states
      const nextCollapsedStates = [...sessionCollapsedStatesRef.current]
      ;[i, i + 1].forEach((idx) => {
        const collapsedSize = panelPropsList[idx].collapsedSize ?? 0
        const isCollapsed = newSizes[idx] <= collapsedSize
        if (isCollapsed && !collapsedStates[idx]) {
          preCollapseSizesRef.current[idx] = panelPropsList[idx].collapseThreshold ?? 15
          panelPropsList[idx].onCollapse?.()
        } else if (!isCollapsed && collapsedStates[idx]) {
          panelPropsList[idx].onExpand?.()
        }
        nextCollapsedStates[idx] = isCollapsed
      })

      setCollapsedStates(nextCollapsedStates)

      let dir: string | null = pendingDirection
      if (!dir) {
        if (nextCollapsedStates[i]) {
          dir = isHorizontal ? 'east' : 'south'
        } else if (nextCollapsedStates[i + 1]) {
          dir = isHorizontal ? 'west' : 'north'
        }
      }
      setCollapseDirection(dir)
      setSizes(newSizes)
    },
    [
      isHorizontal,
      panelPropsList,
      collapsedStates,
      setCollapsedStates,
      setSizes,
      preCollapseSizesRef
    ]
  )

  const onPointerUp = useCallback(
    function handlePointerUp() {
      const drag = dragRef.current
      if (!drag) return

      dragRef.current = null
      setDraggingSeparatorIndex(null)
      setCollapseDirection(null)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', handlePointerUp)

      const finalSizes = lastSizesRef.current
      if (storageId && storageFn) {
        storageFn.setItem(`simple-panels:${storageId}`, JSON.stringify(finalSizes))
      }
      onResizeEnd?.(finalSizes)
    },
    [onPointerMove, lastSizesRef, onResizeEnd, storageId, storageFn]
  )

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>, separatorIndex: number) => {
      if (!containerRef.current) return

      const rect = containerRef.current.getBoundingClientRect()
      const containerSizePx = isHorizontal ? rect.width : rect.height
      const startPos = isHorizontal ? e.clientX : e.clientY

      setDraggingSeparatorIndex(separatorIndex)

      dragRef.current = {
        index: separatorIndex,
        startPos,
        startSizes: [...sizes],
        containerSizePx,
        pointerId: e.pointerId
      }

      sessionCollapsedStatesRef.current = [...collapsedStates]
      onResizeStart?.()

      window.addEventListener('pointermove', onPointerMove)
      window.addEventListener('pointerup', onPointerUp)
    },
    [containerRef, isHorizontal, sizes, collapsedStates, onResizeStart, onPointerMove, onPointerUp]
  )

  return {
    draggingSeparatorIndex,
    collapseDirection,
    onPointerDown,
    setDraggingSeparatorIndex // exposed mostly for cleanup if needed
  }
}
