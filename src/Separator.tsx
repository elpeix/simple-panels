import React from 'react'

export interface SeparatorProps {
  index?: number
  onPointerDown?: (e: React.PointerEvent<HTMLDivElement>, index: number) => void
  style?: React.CSSProperties
  className?: string
  isDragging?: boolean
  isActive?: boolean
}

export default function Separator({
  index,
  onPointerDown,
  style,
  className,
  isDragging,
  isActive
}: SeparatorProps) {
  const handleStyle: React.CSSProperties = {
    flex: '0 0 1px',
    touchAction: 'none',
    userSelect: 'none',
    ...style
  }

  let state = 'inactive'
  if (isDragging) {
    state = 'drag'
  } else if (isActive) {
    state = 'active'
  }

  return (
    <div
      className={`simple-panels__separator ${className}`}
      style={handleStyle}
      onPointerDown={(e) => onPointerDown?.(e, index ?? 0)}
      data-separator-state={state}
    />
  )
}
