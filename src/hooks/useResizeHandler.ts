import React, { useState, useRef, useCallback } from 'react'
import type { PanelProps } from '../Panel'

interface UseResizeHandlerProps {
  sizes: number[]
  setSizes: (sizes: number[]) => void
  panelPropsList: PanelProps[]
  direction: 'horizontal' | 'vertical'
  containerRef: React.RefObject<HTMLDivElement | null>
  collapsedStates: boolean[]
  setCollapsedStates: (states: boolean[]) => void
  preCollapseSizesRef: React.RefObject<number[]>
  onResizeStart?: () => void
  onResizeEnd?: (sizes: number[]) => void
  lastSizesRef: React.RefObject<number[]>
  storageId?: string
  storageFn?: { setItem: (k: string, v: string) => void }
}

interface DragState {
  index: number
  startPos: number
  startSizes: number[]
  containerSizePx: number
  pointerId: number
}

function calculateLimits(p1: PanelProps, p2: PanelProps, startSize1: number, startSize2: number) {
  const minPct1 = p1.minSize ?? 5
  const minPct2 = p2.minSize ?? 5
  const maxPct1 = p1.maxSize ?? 100
  const maxPct2 = p2.maxSize ?? 100

  let limitMin1 = minPct1 - startSize1
  const limitMax1 = maxPct1 - startSize1

  const limitMin2 = startSize2 - maxPct2
  let limitMax2 = startSize2 - minPct2

  if (p1.collapsible) {
    const collapseDelta = (p1.collapsedSize ?? 0) - startSize1
    limitMin1 = Math.min(limitMin1, collapseDelta)
  }
  if (p2.collapsible) {
    const collapseDelta = startSize2 - (p2.collapsedSize ?? 0)
    limitMax2 = Math.max(limitMax2, collapseDelta)
  }

  return {
    globalMin: Math.max(limitMin1, limitMin2),
    globalMax: Math.min(limitMax1, limitMax2)
  }
}

function resolvePanel1Behavior(
  p1: PanelProps,
  startSize1: number,
  currentDelta: number,
  sessionCollapsed1: boolean,
  deadZone: number,
  isHorizontal: boolean
) {
  const minPct1 = p1.minSize ?? 5
  const maxPct1 = p1.maxSize ?? 100
  const threshold1 = p1.collapseThreshold ?? 5

  let resultDelta = currentDelta
  let pendingDir: string | null = null

  if (p1.collapsible) {
    const virtualSize1 = startSize1 + currentDelta

    if (sessionCollapsed1 && virtualSize1 < threshold1) {
      resultDelta = (p1.collapsedSize ?? 0) - startSize1
    } else if (virtualSize1 < threshold1) {
      const extraDrag = threshold1 - virtualSize1
      if (extraDrag < deadZone) {
        resultDelta = threshold1 - startSize1
        pendingDir = isHorizontal ? 'west' : 'north'
      } else {
        resultDelta = (p1.collapsedSize ?? 0) - startSize1
        pendingDir = isHorizontal ? 'west' : 'north'
      }
    }
  } else {
    // Standard min/max
    if (startSize1 + resultDelta < minPct1) {
      resultDelta = minPct1 - startSize1
    } else if (startSize1 + resultDelta > maxPct1) {
      resultDelta = maxPct1 - startSize1
    }
  }

  return { delta: resultDelta, pendingDir }
}

function resolvePanel2Behavior(
  p2: PanelProps,
  startSize2: number,
  currentDelta: number,
  sessionCollapsed2: boolean,
  deadZone: number,
  isHorizontal: boolean
) {
  const minPct2 = p2.minSize ?? 5
  const maxPct2 = p2.maxSize ?? 100
  const threshold2 = p2.collapseThreshold ?? 5

  let resultDelta = currentDelta
  let pendingDir: string | null = null

  if (p2.collapsible) {
    const virtualSize2 = startSize2 - currentDelta

    if (sessionCollapsed2 && virtualSize2 < threshold2) {
      resultDelta = startSize2 - (p2.collapsedSize ?? 0)
    } else if (virtualSize2 < threshold2) {
      const extraDrag = threshold2 - virtualSize2
      if (extraDrag < deadZone) {
        resultDelta = startSize2 - threshold2
        pendingDir = isHorizontal ? 'east' : 'south'
      } else {
        resultDelta = startSize2 - (p2.collapsedSize ?? 0)
        pendingDir = isHorizontal ? 'east' : 'south'
      }
    }
  } else {
    if (startSize2 - resultDelta < minPct2) {
      resultDelta = startSize2 - minPct2
    } else if (startSize2 - resultDelta > maxPct2) {
      resultDelta = startSize2 - maxPct2
    }
  }

  return { delta: resultDelta, pendingDir }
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

  const dragRef = useRef<DragState | null>(null)
  const sessionCollapsedStatesRef = useRef<boolean[]>([])

  const onPointerMove = useCallback(
    (e: PointerEvent) => {
      const drag = dragRef.current
      if (!drag) return

      const currentPos = isHorizontal ? e.clientX : e.clientY
      const deltaPx = currentPos - drag.startPos
      const virtualDeltaPct = (deltaPx / drag.containerSizePx) * 100

      const i = drag.index
      const p1 = panelPropsList[i]
      const p2 = panelPropsList[i + 1]
      const startSize1 = drag.startSizes[i]
      const startSize2 = drag.startSizes[i + 1]

      // 1. Calculate hard limits
      const { globalMin, globalMax } = calculateLimits(p1, p2, startSize1, startSize2)

      // 2. Resolve Panel 1 Behavior
      const threshold1 = p1.collapseThreshold ?? 5
      const deadZone = 10

      let actualDelta = virtualDeltaPct
      let pendingDirection: string | null = null

      // -- Logic for P1 --
      const res1 = resolvePanel1Behavior(
        p1,
        startSize1,
        actualDelta,
        sessionCollapsedStatesRef.current[i],
        deadZone,
        isHorizontal
      )
      actualDelta = res1.delta
      if (res1.pendingDir) pendingDirection = res1.pendingDir

      // Update session state for P1 (sticky expansion unlock)
      if (p1.collapsible && sessionCollapsedStatesRef.current[i]) {
        const virtualSize1 = startSize1 + virtualDeltaPct
        if (virtualSize1 >= threshold1) {
          sessionCollapsedStatesRef.current[i] = false
          actualDelta = virtualDeltaPct
        }
      }
      // Update session state for P1 (sticky collapse lock)
      if (p1.collapsible && !sessionCollapsedStatesRef.current[i]) {
        const virtualSize1 = startSize1 + virtualDeltaPct
        if (virtualSize1 < threshold1 && threshold1 - virtualSize1 >= deadZone) {
          sessionCollapsedStatesRef.current[i] = true
        }
      }

      // -- Logic for P2 --
      const res2 = resolvePanel2Behavior(
        p2,
        startSize2,
        actualDelta,
        sessionCollapsedStatesRef.current[i + 1],
        deadZone,
        isHorizontal
      )
      actualDelta = res2.delta
      if (res2.pendingDir) pendingDirection = res2.pendingDir

      // Update session state for P2
      if (p2.collapsible && sessionCollapsedStatesRef.current[i + 1]) {
        const virtualSize2 = startSize2 - actualDelta
        if (virtualSize2 >= (p2.collapseThreshold ?? 5)) {
          sessionCollapsedStatesRef.current[i + 1] = false
          actualDelta = virtualDeltaPct
        }
      }
      if (p2.collapsible && !sessionCollapsedStatesRef.current[i + 1]) {
        const threshold2 = p2.collapseThreshold ?? 5
        const virtualSize2 = startSize2 - actualDelta
        if (virtualSize2 < threshold2 && threshold2 - virtualSize2 >= deadZone) {
          sessionCollapsedStatesRef.current[i + 1] = true
        }
      }

      // 3. Final Clamp
      if (actualDelta < globalMin) {
        actualDelta = globalMin
        pendingDirection = null
      } else if (actualDelta > globalMax) {
        actualDelta = globalMax
        pendingDirection = null
      }

      const newSizes = [...drag.startSizes]
      newSizes[i] = startSize1 + actualDelta
      newSizes[i + 1] = startSize2 - actualDelta

      // 4. Update collapsed states (external)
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

      // 5. Direction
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
    setDraggingSeparatorIndex
  }
}
