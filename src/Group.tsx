import React, { useMemo, useRef, useState, useEffect, forwardRef, useImperativeHandle } from 'react'
import { Panel } from './Panel'
import type { PanelProps } from './Panel'
import Separator from './Separator'
import type { SeparatorProps } from './Separator'

type Direction = 'horizontal' | 'vertical'

export interface GroupHandle {
  collapse: (index: number) => void
  expand: (index: number) => void
  setSizes: (sizes: number[]) => void
  getSizes: () => number[]
  getCollapsedStates: () => boolean[]
  getDirection: () => Direction
  getSeparatorPositions: () => number[] // Pixel positions relative to viewport
}

export interface StorageAdapter {
  getItem: (name: string) => string | null
  setItem: (name: string, value: string) => void
}

const defaultStorage: StorageAdapter = {
  getItem: (name: string) => localStorage.getItem(name),
  setItem: (name: string, value: string) => localStorage.setItem(name, value)
}

export interface GroupProps {
  children: React.ReactNode
  direction?: Direction
  sizes?: number[]
  onSizesChange?: (sizes: number[]) => void
  onResizeStart?: () => void
  onResizeEnd?: (sizes: number[]) => void
  storageId?: string
  storage?: StorageAdapter
  style?: React.CSSProperties
  proximityThreshold?: number
}

const Group = forwardRef<GroupHandle, GroupProps>(
  (
    {
      children,
      direction = 'horizontal',
      sizes: controlledSizes,
      onSizesChange,
      onResizeStart,
      onResizeEnd,
      storageId,
      storage = defaultStorage,
      style,
      proximityThreshold = 10
    },
    ref
  ) => {
    const [internalSizes, setInternalSizes] = useState<number[]>([])
    const [collapsedStates, setCollapsedStates] = useState<boolean[]>([])
    const [draggingSeparatorIndex, setDraggingSeparatorIndex] = useState<number | null>(null)
    const [activeSeparatorIndex, setActiveSeparatorIndex] = useState<number | null>(null)
    const [collapseDirection, setCollapseDirection] = useState<string | null>(null)
    const isHorizontal = direction === 'horizontal'

    const sizes = controlledSizes ?? internalSizes
    const setSizes = (newSizes: number[]) => {
      if (onSizesChange) {
        onSizesChange(newSizes)
      }
      if (!controlledSizes) {
        setInternalSizes(newSizes)
      }
    }

    // Filter and count panels and get their individual props
    const childrenArray = React.Children.toArray(children)
    const panelPropsList = useMemo(() => {
      const props: PanelProps[] = []
      childrenArray.forEach((child) => {
        if (React.isValidElement(child) && child.type === Panel) {
          props.push(child.props as PanelProps)
        }
      })
      return props
    }, [childrenArray])

    const numPanels = panelPropsList.length

    // Use a ref to hold latest props/state to avoid re-running the effect when they change
    const stateRef = useRef({
      onSizesChange,
      controlledSizes,
      setInternalSizes,
      panelPropsList
    })

    useEffect(() => {
      stateRef.current = {
        onSizesChange,
        controlledSizes,
        setInternalSizes,
        panelPropsList
      }
    }, [onSizesChange, controlledSizes, panelPropsList])

    // Initialize or load sizes from storage
    useEffect(() => {
      const initializeSizes = () => {
        const { onSizesChange, controlledSizes, setInternalSizes } = stateRef.current
        const initialSizes = new Array(numPanels).fill(100 / numPanels)
        if (onSizesChange) {
          onSizesChange(initialSizes)
        }
        if (!controlledSizes) {
          setInternalSizes(initialSizes)
        }
        setCollapsedStates(new Array(numPanels).fill(false))
        preCollapseSizesRef.current = [...initialSizes]
      }

      if (storageId) {
        const saved = storage.getItem(`simple-panels:${storageId}`)
        if (saved) {
          try {
            const parsed = JSON.parse(saved)
            if (Array.isArray(parsed) && parsed.length === numPanels) {
              const { onSizesChange, controlledSizes, setInternalSizes, panelPropsList } =
                stateRef.current
              if (onSizesChange) {
                onSizesChange(parsed)
              }
              if (!controlledSizes) {
                setInternalSizes(parsed)
              }

              // Also sync collapsed states from loaded sizes
              const nextCollapsedStates = parsed.map(
                (s, idx) => s <= (panelPropsList[idx].collapsedSize ?? 0)
              )
              setCollapsedStates(nextCollapsedStates)
              return
            }
          } catch (e) {
            console.warn('Failed to parse saved layout sizes', e)
          }
        }
      }

      // Fallback if no storage or if current state is inconsistent with number of panels
      if (sizes.length !== numPanels) {
        initializeSizes()
      }
    }, [numPanels, storageId, storage, sizes.length])

    const preCollapseSizesRef = useRef<number[]>([])
    const lastSizesRef = useRef<number[]>(sizes)
    const containerRef = useRef<HTMLDivElement>(null)

    const collapsePanel = (index: number) => {
      const currentSizes = [...lastSizesRef.current]
      const panel = panelPropsList[index]
      const collapsedSize = panel.collapsedSize ?? 0

      if (currentSizes[index] > collapsedSize) {
        preCollapseSizesRef.current[index] = currentSizes[index]
        const diff = currentSizes[index] - collapsedSize
        currentSizes[index] = collapsedSize

        const targetIndex = index === numPanels - 1 ? index - 1 : index + 1
        currentSizes[targetIndex] += diff

        if (onSizesChange) {
          onSizesChange(currentSizes)
        }
        if (!controlledSizes) {
          setInternalSizes(currentSizes)
        }

        if (storageId) {
          storage.setItem(`simple-panels:${storageId}`, JSON.stringify(currentSizes))
        }

        const nextCollapsedStates = [...collapsedStates]
        nextCollapsedStates[index] = true
        setCollapsedStates(nextCollapsedStates)
        panel.onCollapse?.()
      }
    }

    const expandPanel = (index: number) => {
      const currentSizes = [...lastSizesRef.current]
      const panel = panelPropsList[index]
      const collapsedSize = panel.collapsedSize ?? 0

      if (currentSizes[index] <= collapsedSize) {
        const restoredSize =
          preCollapseSizesRef.current[index] > collapsedSize
            ? preCollapseSizesRef.current[index]
            : (panel.collapseThreshold ?? 20)

        const diff = restoredSize - currentSizes[index]
        currentSizes[index] = restoredSize

        const targetIndex = index === numPanels - 1 ? index - 1 : index + 1
        currentSizes[targetIndex] -= diff

        if (onSizesChange) onSizesChange(currentSizes)
        if (!controlledSizes) setInternalSizes(currentSizes)

        if (storageId) {
          storage.setItem(`simple-panels:${storageId}`, JSON.stringify(currentSizes))
        }

        const nextCollapsedStates = [...collapsedStates]
        nextCollapsedStates[index] = false
        setCollapsedStates(nextCollapsedStates)
        panel.onExpand?.()
      }
    }

    useImperativeHandle(ref, () => ({
      collapse: collapsePanel,
      expand: expandPanel,
      setSizes: (newSizes: number[]) => {
        if (onSizesChange) onSizesChange(newSizes)
        if (!controlledSizes) setInternalSizes(newSizes)

        if (storageId) {
          storage.setItem(`simple-panels:${storageId}`, JSON.stringify(newSizes))
        }

        const nextCollapsedStates = newSizes.map(
          (s, idx) => s <= (panelPropsList[idx].collapsedSize ?? 0)
        )
        setCollapsedStates(nextCollapsedStates)
      },
      getSizes: () => lastSizesRef.current,
      getCollapsedStates: () => collapsedStates,
      getDirection: () => direction,
      getSeparatorPositions: () => {
        if (!containerRef.current) return []
        const rect = containerRef.current.getBoundingClientRect()
        const positions: number[] = []
        let currentPct = 0
        const sizes = lastSizesRef.current
        for (let i = 0; i < sizes.length - 1; i++) {
          currentPct += sizes[i]
          if (direction === 'horizontal') {
            positions.push(rect.left + (currentPct / 100) * rect.width)
          } else {
            positions.push(rect.top + (currentPct / 100) * rect.height)
          }
        }
        return positions
      }
    }))

    const dragRef = useRef<{
      index: number // Index of the separator (corresponds to panel index on the left)
      startPos: number
      startSizes: number[]
      containerSizePx: number
      pointerId: number
    } | null>(null)

    const sessionCollapsedStatesRef = useRef<boolean[]>([])

    function onPointerDown(e: React.PointerEvent<HTMLDivElement>, separatorIndex: number) {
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

      // Initialize session-based collapse states to current state
      sessionCollapsedStatesRef.current = [...collapsedStates]

      // Removing setPointerCapture to allow simultaneous dragging of nested groups
      onResizeStart?.()

      // Add window listeners for move and up to ensure smooth dragging outside the separator
      window.addEventListener('pointermove', onPointerMove)
      window.addEventListener('pointerup', onPointerUp)
    }

    useEffect(() => {
      lastSizesRef.current = sizes
    }, [sizes])

    function onPointerMove(e: PointerEvent) {
      const drag = dragRef.current
      if (!drag) {
        return
      }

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

      const deadZone = 10 // Extra % drag needed to overcome the threshold for collapsing

      // Calculate hard limits for both panels
      let limitMin1 = minPct1 - drag.startSizes[i]
      const limitMax1 = maxPct1 - drag.startSizes[i]

      // Calculate limits imposed by Panel 2
      // For P2: startSize2 - delta must be >= minSize2 and <= maxSize2
      // delta <= startSize2 - minSize2
      // delta >= startSize2 - maxSize2
      const limitMin2 = drag.startSizes[i + 1] - maxPct2
      let limitMax2 = drag.startSizes[i + 1] - minPct2

      // Relax limits for collapsible panels to allow reaching collapsed state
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

      // Asymmetrical Sticky Collapsing/Expansion for Panel 1 (left/top)
      if (p1.collapsible) {
        const virtualSize1 = drag.startSizes[i] + virtualDeltaPct
        const isCurrentlyCollapsed = sessionCollapsedStatesRef.current[i]

        if (isCurrentlyCollapsed) {
          if (virtualSize1 < threshold1) {
            // Stay collapsed until reaching threshold
            actualDelta = (p1.collapsedSize ?? 0) - drag.startSizes[i]
          } else {
            // Snap to threshold and mark as expanded for this session
            actualDelta = virtualDeltaPct
            sessionCollapsedStatesRef.current[i] = false
          }
        } else {
          if (virtualSize1 < threshold1) {
            const extraDrag = threshold1 - virtualSize1
            if (extraDrag < deadZone) {
              // Stick at threshold
              actualDelta = threshold1 - drag.startSizes[i]
              pendingDirection = isHorizontal ? 'west' : 'north'
            } else {
              // Snap to collapsed size and mark as collapsed for this session
              actualDelta = (p1.collapsedSize ?? 0) - drag.startSizes[i]
              sessionCollapsedStatesRef.current[i] = true
              pendingDirection = isHorizontal ? 'west' : 'north'
            }
          }
        }
      } else if (drag.startSizes[i] + actualDelta < minPct1) {
        actualDelta = minPct1 - drag.startSizes[i]
      } else if (drag.startSizes[i] + actualDelta > maxPct1) {
        actualDelta = maxPct1 - drag.startSizes[i]
      }

      // Asymmetrical Sticky Collapsing/Expansion for Panel 2 (right/bottom)
      if (p2.collapsible) {
        // Use actualDelta (which might be modified by P1 sticky logic) to calculate virtual size
        // EXCEPT if we are computing "mouse intent", where we might want virtualDelta.
        // But if P1 is sticking, the separator IS at actualDelta.
        // Let's stick to modifying actualDelta based on P2's needs, but realizing P2's needs might conflict.
        // We will CLAMP at the end.

        const virtualSize2 = drag.startSizes[i + 1] - actualDelta
        const isCurrentlyCollapsed = sessionCollapsedStatesRef.current[i + 1]

        if (isCurrentlyCollapsed) {
          if (virtualSize2 < threshold2) {
            // Stay collapsed until reaching threshold
            actualDelta = drag.startSizes[i + 1] - (p2.collapsedSize ?? 0)
          } else {
            // Snap to threshold and mark as expanded for this session
            actualDelta = virtualDeltaPct
            sessionCollapsedStatesRef.current[i + 1] = false
          }
        } else {
          if (virtualSize2 < threshold2) {
            const extraDrag = threshold2 - virtualSize2
            if (extraDrag < deadZone) {
              // Stick at threshold
              actualDelta = drag.startSizes[i + 1] - threshold2
              pendingDirection = isHorizontal ? 'east' : 'south'
            } else {
              // Snap to collapsed size and mark as collapsed for this session
              actualDelta = drag.startSizes[i + 1] - (p2.collapsedSize ?? 0)
              sessionCollapsedStatesRef.current[i + 1] = true
              pendingDirection = isHorizontal ? 'east' : 'south'
            }
          }
        }
      } else if (drag.startSizes[i + 1] - actualDelta < minPct2) {
        actualDelta = drag.startSizes[i + 1] - minPct2
      } else if (drag.startSizes[i + 1] - actualDelta > maxPct2) {
        actualDelta = drag.startSizes[i + 1] - maxPct2
      }

      // Final Clamp to ensure no hard constraints are violated
      if (actualDelta < globalMin) {
        actualDelta = globalMin
        pendingDirection = null // Reset direction if clamped
      } else if (actualDelta > globalMax) {
        actualDelta = globalMax
        pendingDirection = null // Reset direction if clamped
      }

      newSizes[i] = drag.startSizes[i] + actualDelta
      newSizes[i + 1] = drag.startSizes[i + 1] - actualDelta

      // Update collapsed states and fire events
      const nextCollapsedStates = [...sessionCollapsedStatesRef.current]
      ;[i, i + 1].forEach((idx) => {
        const collapsedSize = panelPropsList[idx].collapsedSize ?? 0
        const isCollapsed = newSizes[idx] <= collapsedSize
        if (isCollapsed && !collapsedStates[idx]) {
          // Just became collapsed: store the last expanded size (from threshold)
          preCollapseSizesRef.current[idx] = panelPropsList[idx].collapseThreshold ?? 15
          panelPropsList[idx].onCollapse?.()
        } else if (!isCollapsed && collapsedStates[idx]) {
          panelPropsList[idx].onExpand?.()
        }
        nextCollapsedStates[idx] = isCollapsed
      })

      setCollapsedStates(nextCollapsedStates)

      // Determine collapse direction
      // Priority: 1. Deadzone snap (pendingDirection), 2. Actual collapsed state
      let dir: string | null = pendingDirection

      if (!dir) {
        if (nextCollapsedStates[i]) {
          // Panel 1 collapsed (West/North) -> Show Inverted (East/South)
          dir = isHorizontal ? 'east' : 'south'
        } else if (nextCollapsedStates[i + 1]) {
          // Panel 2 collapsed (East/South) -> Show Inverted (West/North)
          dir = isHorizontal ? 'west' : 'north'
        }
      }
      setCollapseDirection(dir)

      setSizes(newSizes)
    }

    function onPointerUp() {
      const drag = dragRef.current
      if (!drag) return

      dragRef.current = null
      setDraggingSeparatorIndex(null)
      setCollapseDirection(null)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)

      const finalSizes = lastSizesRef.current
      if (storageId) {
        storage.setItem(`simple-panels:${storageId}`, JSON.stringify(finalSizes))
      }
      onResizeEnd?.(finalSizes)
    }

    // Sync active state with global cursor
    useEffect(() => {
      const attr = isHorizontal ? 'data-active-sep-x' : 'data-active-sep-y'

      let hoverDirection = collapseDirection
      if (!hoverDirection && activeSeparatorIndex !== null && !draggingSeparatorIndex) {
        // If not dragging, check if we are simply hovering over a collapsed panel separator
        const i = activeSeparatorIndex
        if (collapsedStates[i]) {
          hoverDirection = isHorizontal ? 'east' : 'south'
        } else if (collapsedStates[i + 1]) {
          hoverDirection = isHorizontal ? 'west' : 'north'
        }
      }

      const value = hoverDirection || 'true'

      if (
        (activeSeparatorIndex !== null && !draggingSeparatorIndex) ||
        draggingSeparatorIndex !== null
      ) {
        document.body.setAttribute(attr, value)
      } else {
        document.body.removeAttribute(attr)
      }
      return () => {
        document.body.removeAttribute(attr)
      }
    }, [
      activeSeparatorIndex,
      isHorizontal,
      draggingSeparatorIndex,
      collapseDirection,
      collapsedStates
    ])

    function onContainerPointerDown(e: React.PointerEvent<HTMLDivElement>) {
      // Allow starting drag if we are "active" (close to a separator)
      if (activeSeparatorIndex !== null) {
        onPointerDown(e, activeSeparatorIndex)
        // Do NOT stop propagation to allow nested groups (intersections) to also start dragging
      }
    }

    function onContainerPointerMove(e: React.PointerEvent<HTMLDivElement>) {
      // If we are dragging, we don't need proximity detection
      if (draggingSeparatorIndex !== null || !containerRef.current) {
        if (activeSeparatorIndex !== null) setActiveSeparatorIndex(null)
        return
      }

      const rect = containerRef.current.getBoundingClientRect()
      const pointerPos = isHorizontal ? e.clientX : e.clientY
      const containerPos = isHorizontal ? rect.left : rect.top
      const containerSize = isHorizontal ? rect.width : rect.height
      const relativePos = pointerPos - containerPos

      // Calculate separator positions based on current sizes
      let currentPos = 0

      let foundIndex: number | null = null

      for (let i = 0; i < sizes.length - 1; i++) {
        currentPos += (sizes[i] / 100) * containerSize
        const sepPos = currentPos

        if (Math.abs(relativePos - sepPos) <= proximityThreshold) {
          foundIndex = i
          break
        }
      }

      if (foundIndex !== activeSeparatorIndex) {
        setActiveSeparatorIndex(foundIndex)
      }
    }

    let panelCounter = 0
    let separatorCounter = 0

    return (
      <div
        ref={containerRef}
        style={{
          display: 'flex',
          flexDirection: direction === 'horizontal' ? 'row' : 'column',
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          ...style
        }}
        onPointerMove={onContainerPointerMove}
        onPointerDown={onContainerPointerDown}
        onPointerLeave={() => setActiveSeparatorIndex(null)}
      >
        {childrenArray.map((child, index) => {
          if (React.isValidElement(child)) {
            if (child.type === Panel) {
              const size = sizes[panelCounter] ?? 100 / numPanels
              const currentIndex = panelCounter // Capture index for closure
              const panel = React.cloneElement(child as React.ReactElement<PanelProps>, {
                ...(child.props as PanelProps),
                size,
                _onCollapse: () => collapsePanel(currentIndex),
                _onExpand: () => expandPanel(currentIndex),
                _collapsed: collapsedStates[currentIndex]
              })
              panelCounter++
              return React.cloneElement(panel, { key: `panel-${index}` })
            }

            if (child.type === Separator) {
              const sep = React.cloneElement(child as React.ReactElement<SeparatorProps>, {
                index: separatorCounter,
                onPointerDown,
                isDragging: draggingSeparatorIndex === separatorCounter,
                isActive: activeSeparatorIndex === separatorCounter
              })
              separatorCounter++
              return React.cloneElement(sep, { key: `sep-${index}` })
            }
          }
          return child
        })}
      </div>
    )
  }
)

export default Group
