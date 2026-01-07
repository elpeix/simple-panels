import React from 'react'
import type { PanelHandle, PanelProps } from './type'

export type { PanelHandle, PanelProps } from './type'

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
