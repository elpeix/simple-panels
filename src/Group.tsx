import React, { useMemo, useRef, forwardRef, useImperativeHandle, useEffect, useState } from 'react'
import { Panel } from './Panel'
import Separator from './Separator'
import { useLayoutState } from './hooks/useLayoutState'
import { useResizeHandler } from './hooks/useResizeHandler'
import { useProximity } from './hooks/useProximity'

import type { GroupHandle, GroupProps, PanelProps, SeparatorProps, StorageAdapter } from './type'

export type { Orientation, GroupHandle, GroupProps, StorageAdapter } from './type'

const defaultStorage: StorageAdapter = {
  getItem: (name: string) => localStorage.getItem(name),
  setItem: (name: string, value: string) => localStorage.setItem(name, value)
}

const Group = forwardRef<GroupHandle, GroupProps>(
  (
    {
      children,
      orientation = 'horizontal',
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

    const separatorPropsList = useMemo(() => {
      const props: SeparatorProps[] = []
      childrenArray.forEach((child) => {
        if (React.isValidElement(child) && child.type === Separator) {
          props.push(child.props as SeparatorProps)
        }
      })
      return props
    }, [childrenArray])

    const numPanels = panelPropsList.length

    // ResizeObserver to track container size
    const [containerSize, setContainerSize] = useState<number>(0)

    useEffect(() => {
      if (!containerRef.current) return

      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect
          setContainerSize(orientation === 'horizontal' ? height : width)
        }
      })

      observer.observe(containerRef.current)
      return () => observer.disconnect()
    }, [orientation])

    useEffect(() => {
      // @ts-expect-error process is not defined in all environments
      if (typeof process !== 'undefined' && process.env.NODE_ENV !== 'production') {
        const kids = React.Children.toArray(children)
        for (let i = 0; i < kids.length - 1; i++) {
          const current = kids[i]
          const next = kids[i + 1]
          if (
            React.isValidElement(current) &&
            current.type === Panel &&
            React.isValidElement(next) &&
            next.type === Panel
          ) {
            console.warn(
              'SimplePanels Warning: Two Panels are adjacent without a Separator. Resizing will not work correctly for these panels.'
            )
          }
        }
      }
    }, [children])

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
      orientation,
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
      orientation,
      proximityThreshold,
      draggingSeparatorIndex,
      collapseDirection,
      collapsedStates,
      containerSize
    })

    useImperativeHandle(ref, () => ({
      collapse: collapsePanel,
      expand: expandPanel,
      setSizes,
      getSizes: () => lastSizesRef.current,
      getCollapsedStates: () => collapsedStates,
      getOrientation: () => orientation,
      getSeparatorPositions: () => {
        if (!containerRef.current) {
          return []
        }
        const rect = containerRef.current.getBoundingClientRect()
        const positions: number[] = []
        let currentPct = 0
        const sizesSnapshot = lastSizesRef.current
        for (let i = 0; i < sizesSnapshot.length - 1; i++) {
          currentPct += sizesSnapshot[i]
          if (orientation === 'vertical') {
            positions.push(rect.left + (currentPct / 100) * rect.width)
          } else {
            positions.push(rect.top + (currentPct / 100) * rect.height)
          }
        }
        return positions
      }
    }))

    const lastClickTimeRef = useRef(0)

    function onContainerPointerDown(e: React.PointerEvent<HTMLDivElement>) {
      if (activeSeparatorIndex !== null) {
        onPointerDown(e, activeSeparatorIndex)

        const now = Date.now()
        if (now - lastClickTimeRef.current < 300) {
          const sepProps = separatorPropsList[activeSeparatorIndex]
          if (sepProps?.onDoubleClick) {
            sepProps.onDoubleClick(
              e as unknown as React.MouseEvent<HTMLDivElement>,
              activeSeparatorIndex
            )
          }
        }
        lastClickTimeRef.current = now
      }
    }

    let panelCounter = 0
    let separatorCounter = 0

    return (
      <div
        ref={containerRef}
        className={`sp_group ${className}`}
        style={{
          display: 'flex',
          flexDirection: orientation === 'horizontal' ? 'column' : 'row',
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
                _index: currentIndex,
                _collapseProxy: collapsePanel,
                _expandProxy: expandPanel,
                _collapsed: collapsedStates[currentIndex]
              })
              panelCounter++
              return React.cloneElement(panel, { key: `panel-${index}` })
            }

            if (child.type === Separator) {
              const sep = React.cloneElement(child as React.ReactElement<SeparatorProps>, {
                index: separatorCounter,
                orientation,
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
