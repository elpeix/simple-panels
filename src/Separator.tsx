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
    // cursor: isHorizontal ? 'col-resize' : 'row-resize',
    touchAction: 'none',
    userSelect: 'none',
    backgroundColor: isDragging ? 'yellow' : isActive ? 'lightblue' : 'darkgray',
    transition: 'background-color 0.2s',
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
      className={className}
      style={handleStyle}
      onPointerDown={(e) => onPointerDown?.(e, index ?? 0)}
      data-separator-state={state}
    />
  )
}
