import React, { useMemo, useRef, forwardRef, useImperativeHandle } from 'react'
import { Panel } from './Panel'
import type { PanelProps } from './Panel'
import Separator from './Separator'
import type { SeparatorProps } from './Separator'
import { useLayoutState } from './hooks/useLayoutState'
import { useResizeHandler } from './hooks/useResizeHandler'
import { useProximity } from './hooks/useProximity'

type Direction = 'horizontal' | 'vertical'

export interface GroupHandle {
  collapse: (index: number) => void
  expand: (index: number) => void
  setSizes: (sizes: number[]) => void
  getSizes: () => number[]
  getCollapsedStates: () => boolean[]
  getDirection: () => Direction
  getSeparatorPositions: () => number[]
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
  className?: string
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
      className,
      style,
      proximityThreshold = 10
    },
    ref
  ) => {
    const containerRef = useRef<HTMLDivElement>(null)

    // Extract Panel Props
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

    // Hook: Layout State
    const {
      sizes,
      setSizes,
      collapsedStates,
      setCollapsedStates,
      preCollapseSizesRef,
      collapsePanel,
      expandPanel,
      lastSizesRef
    } = useLayoutState({
      sizes: controlledSizes,
      onSizesChange,
      panelPropsList,
      storageId,
      storage,
      numPanels
    })

    // Hook: Resize Logic
    const { draggingSeparatorIndex, collapseDirection, onPointerDown } = useResizeHandler({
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
      storageFn: storage
    })

    // Hook: Proximity
    const { activeSeparatorIndex, onContainerPointerMove, onContainerPointerLeave } = useProximity({
      sizes,
      containerRef,
      direction,
      proximityThreshold,
      draggingSeparatorIndex,
      collapseDirection,
      collapsedStates
    })

    useImperativeHandle(ref, () => ({
      collapse: collapsePanel,
      expand: expandPanel,
      setSizes,
      getSizes: () => lastSizesRef.current,
      getCollapsedStates: () => collapsedStates,
      getDirection: () => direction,
      getSeparatorPositions: () => {
        if (!containerRef.current) return []
        const rect = containerRef.current.getBoundingClientRect()
        const positions: number[] = []
        let currentPct = 0
        const sizesSnapshot = lastSizesRef.current
        for (let i = 0; i < sizesSnapshot.length - 1; i++) {
          currentPct += sizesSnapshot[i]
          if (direction === 'horizontal') {
            positions.push(rect.left + (currentPct / 100) * rect.width)
          } else {
            positions.push(rect.top + (currentPct / 100) * rect.height)
          }
        }
        return positions
      }
    }))

    function onContainerPointerDown(e: React.PointerEvent<HTMLDivElement>) {
      if (activeSeparatorIndex !== null) {
        onPointerDown(e, activeSeparatorIndex)
      }
    }

    let panelCounter = 0
    let separatorCounter = 0

    return (
      <div
        ref={containerRef}
        className={`simple-panels__group ${className}`}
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
        onPointerLeave={onContainerPointerLeave}
      >
        {childrenArray.map((child, index) => {
          if (React.isValidElement(child)) {
            if (child.type === Panel) {
              const size = sizes[panelCounter] ?? 100 / numPanels
              const currentIndex = panelCounter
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
