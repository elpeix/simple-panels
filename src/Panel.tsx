import React from 'react'

export interface PanelHandle {
  collapse: () => void
  expand: () => void
  getSize: () => number
  isCollapsed: () => boolean
}

export interface PanelProps {
  children: React.ReactNode
  size?: number // Size in percentage
  minSize?: number
  maxSize?: number
  collapsible?: boolean
  collapseThreshold?: number
  onCollapse?: () => void
  onExpand?: () => void
  collapsedSize?: number
  className?: string
  style?: React.CSSProperties
  // Internal props injected by Group
  _onCollapse?: () => void
  _onExpand?: () => void
  _collapsed?: boolean
}

export const Panel = React.forwardRef<PanelHandle, PanelProps>(
  ({ children, size, className, style, _onCollapse, _onExpand, _collapsed }, ref) => {
    React.useImperativeHandle(
      ref,
      () => ({
        collapse: () => {
          _onCollapse?.()
        },
        expand: () => {
          _onExpand?.()
        },
        getSize: () => size ?? 0,
        isCollapsed: () => _collapsed ?? false
      }),
      [size, _collapsed, _onCollapse, _onExpand]
    )

    const panelStyle: React.CSSProperties = {
      flex: size !== undefined ? `${size} ${size} 0%` : '1 1 0%',
      overflow: 'auto',
      minWidth: 0,
      minHeight: 0,
      ...style
    }

    return (
      <div className={`simple-panels__panel ${className}`} style={panelStyle}>
        {children}
      </div>
    )
  }
)
