import { useState, useEffect, useCallback, useRef } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import type { UseProximityProps } from '../type'

export function useProximity({
  sizes,
  containerRef,
  orientation,
  proximityThreshold,
  draggingSeparatorIndex,
  collapseDirection,
  collapsedStates,
  containerSize
}: UseProximityProps) {
  const [activeSeparatorIndex, setActiveSeparatorIndex] = useState<number | null>(null)
  const isHorizontal = orientation === 'horizontal'

  // eslint-disable-next-line react-hooks/purity
  const ownerIdRef = useRef(`sep-owner-${Math.random().toString(36).slice(2)}`)

  const axisAttr = isHorizontal ? 'data-active-sep-y' : 'data-active-sep-x'
  const ownerAttr = isHorizontal ? 'data-active-sep-y-owner' : 'data-active-sep-x-owner'

  const onContainerPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      // If we are dragging, we don't need proximity detection
      if (draggingSeparatorIndex !== null || !containerRef.current) {
        if (activeSeparatorIndex !== null) {
          setActiveSeparatorIndex(null)
        }
        return
      }

      const currentOwner = document.body.getAttribute(ownerAttr)
      if (currentOwner && currentOwner !== ownerIdRef.current) {
        if (activeSeparatorIndex !== null) {
          setActiveSeparatorIndex(null)
        }
        return
      }

      const rect = containerRef.current.getBoundingClientRect()
      const pointerPos = isHorizontal ? e.clientY : e.clientX
      const containerPos = isHorizontal ? rect.top : rect.left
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
    },
    [
      sizes,
      containerRef,
      isHorizontal,
      activeSeparatorIndex,
      proximityThreshold,
      ownerAttr,
      containerSize,
      draggingSeparatorIndex
    ]
  )

  const onContainerPointerLeave = useCallback(() => {
    setActiveSeparatorIndex(null)
  }, [])

  // Sync active state with global cursor
  useEffect(() => {
    const currentOwnerId = ownerIdRef.current
    let hoverDirection = collapseDirection
    if (!hoverDirection && activeSeparatorIndex !== null && !draggingSeparatorIndex) {
      // If not dragging, check if we are simply hovering over a collapsed panel separator
      const i = activeSeparatorIndex
      if (collapsedStates[i]) {
        hoverDirection = isHorizontal ? 'south' : 'east'
      } else if (collapsedStates[i + 1]) {
        hoverDirection = isHorizontal ? 'north' : 'west'
      }
    }

    const value = hoverDirection || 'true'
    if (
      (activeSeparatorIndex !== null && !draggingSeparatorIndex) ||
      draggingSeparatorIndex !== null
    ) {
      document.body.setAttribute(axisAttr, value)
      document.body.setAttribute(ownerAttr, currentOwnerId)
    } else {
      if (document.body.getAttribute(ownerAttr) === currentOwnerId) {
        document.body.removeAttribute(axisAttr)
        document.body.removeAttribute(ownerAttr)
      }
    }
    return () => {
      if (document.body.getAttribute(ownerAttr) === currentOwnerId) {
        document.body.removeAttribute(axisAttr)
        document.body.removeAttribute(ownerAttr)
      }
    }
  }, [
    activeSeparatorIndex,
    isHorizontal,
    draggingSeparatorIndex,
    collapseDirection,
    collapsedStates,
    axisAttr,
    ownerAttr
  ])

  return {
    activeSeparatorIndex,
    setActiveSeparatorIndex,
    onContainerPointerMove,
    onContainerPointerLeave
  }
}
