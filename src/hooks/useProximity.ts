import { useState, useEffect, useCallback } from 'react'

interface UseProximityProps {
  sizes: number[]
  containerRef: React.RefObject<HTMLDivElement | null>
  direction: 'horizontal' | 'vertical'
  proximityThreshold: number
  draggingSeparatorIndex: number | null
  collapseDirection: string | null
  collapsedStates: boolean[]
}

export function useProximity({
  sizes,
  containerRef,
  direction,
  proximityThreshold,
  draggingSeparatorIndex,
  collapseDirection,
  collapsedStates
}: UseProximityProps) {
  const [activeSeparatorIndex, setActiveSeparatorIndex] = useState<number | null>(null)
  const isHorizontal = direction === 'horizontal'

  const onContainerPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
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
    },
    [
      sizes,
      containerRef,
      isHorizontal,
      draggingSeparatorIndex,
      activeSeparatorIndex,
      proximityThreshold
    ]
  )

  const onContainerPointerLeave = useCallback(() => {
    setActiveSeparatorIndex(null)
  }, [])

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

  return {
    activeSeparatorIndex,
    setActiveSeparatorIndex,
    onContainerPointerMove,
    onContainerPointerLeave
  }
}
