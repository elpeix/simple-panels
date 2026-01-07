import { useState, useRef, useEffect, useCallback } from 'react'
import type { PanelProps } from '../Panel'
import type { StorageAdapter } from '../Group'

interface UseLayoutStateProps {
  sizes?: number[]
  onSizesChange?: (sizes: number[]) => void
  panelPropsList: PanelProps[]
  storageId?: string
  storage: StorageAdapter
  numPanels: number
}

export function useLayoutState({
  sizes: controlledSizes,
  onSizesChange,
  panelPropsList,
  storageId,
  storage,
  numPanels
}: UseLayoutStateProps) {
  const [internalSizes, setInternalSizes] = useState<number[]>([])
  const [collapsedStates, setCollapsedStates] = useState<boolean[]>([])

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

  const sizes = controlledSizes ?? internalSizes
  const lastSizesRef = useRef<number[]>(sizes)
  const preCollapseSizesRef = useRef<number[]>([])

  useEffect(() => {
    lastSizesRef.current = sizes
  }, [sizes])

  const setSizes = useCallback(
    (newSizes: number[]) => {
      if (stateRef.current.onSizesChange) stateRef.current.onSizesChange(newSizes)
      if (!stateRef.current.controlledSizes) stateRef.current.setInternalSizes(newSizes)

      if (storageId) {
        storage.setItem(`simple-panels:${storageId}`, JSON.stringify(newSizes))
      }

      // Derived state: update collapsed states
      const nextCollapsedStates = newSizes.map(
        (s, idx) => s <= (stateRef.current.panelPropsList[idx].collapsedSize ?? 0)
      )
      setCollapsedStates(nextCollapsedStates)
    },
    [storage, storageId]
  )

  // Initialize from storage or default
  useEffect(() => {
    const initializeSizes = () => {
      const { onSizesChange, controlledSizes, setInternalSizes } = stateRef.current
      const initialSizes = new Array(numPanels).fill(100 / numPanels)

      if (onSizesChange) onSizesChange(initialSizes)
      if (!controlledSizes) setInternalSizes(initialSizes)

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

            if (onSizesChange) onSizesChange(parsed)
            if (!controlledSizes) setInternalSizes(parsed)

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

    if (sizes.length !== numPanels) {
      initializeSizes()
    }
  }, [numPanels, storageId, storage, sizes.length])

  const collapsePanel = useCallback(
    (index: number) => {
      const currentSizes = [...lastSizesRef.current]
      const panel = panelPropsList[index]
      const collapsedSize = panel.collapsedSize ?? 0

      if (currentSizes[index] > collapsedSize) {
        preCollapseSizesRef.current[index] = currentSizes[index]
        const diff = currentSizes[index] - collapsedSize
        currentSizes[index] = collapsedSize

        const targetIndex = index === numPanels - 1 ? index - 1 : index + 1
        currentSizes[targetIndex] += diff

        setSizes(currentSizes)
        panel.onCollapse?.()
      }
    },
    [numPanels, panelPropsList, setSizes]
  )

  const expandPanel = useCallback(
    (index: number) => {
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

        setSizes(currentSizes)
        panel.onExpand?.()
      }
    },
    [numPanels, panelPropsList, setSizes]
  )

  return {
    sizes,
    setSizes,
    collapsedStates,
    setCollapsedStates,
    preCollapseSizesRef,
    collapsePanel,
    expandPanel,
    lastSizesRef
  }
}
