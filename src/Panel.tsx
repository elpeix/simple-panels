import React from 'react'
import type { PanelHandle, PanelProps } from './type'

export type { PanelHandle, PanelProps } from './type'

export const Panel = React.memo(
  React.forwardRef<PanelHandle, PanelProps>(
    (
      {
        children,
        size,
        className,
        style,
        _onCollapse,
        _onExpand,
        _collapsed,
        _index,
        _collapseProxy,
        _expandProxy,
        defaultCollapsed
      },
      ref
    ) => {
      React.useImperativeHandle(
        ref,
        () => ({
          collapse: () => {
            if (_collapseProxy && _index !== undefined) {
              _collapseProxy(_index)
            } else {
              _onCollapse?.()
            }
          },
          expand: () => {
            if (_expandProxy && _index !== undefined) {
              _expandProxy(_index)
            } else {
              _onExpand?.()
            }
          },
          getSize: () => size ?? 0,
          isCollapsed: () => _collapsed ?? defaultCollapsed ?? false
        }),
        [
          size,
          _collapsed,
          _onCollapse,
          _onExpand,
          _index,
          _collapseProxy,
          _expandProxy,
          defaultCollapsed
        ]
      )

      const isPanelCollapsed = _collapsed ?? defaultCollapsed ?? false
      const sizeHacked = size !== undefined && isPanelCollapsed && size > 0 && size <= 0.1

      let flexBasis = size !== undefined ? `${size} ${size} 0%` : '1 1 0%'

      // Collapsed hack
      if (sizeHacked) {
        flexBasis = '0 0 1px'
      }

      const panelStyle: React.CSSProperties = {
        flex: flexBasis,
        overflow: 'auto',
        minWidth: 0,
        minHeight: 0,
        ...style
      }

      return (
        <div
          className={`simple-panels__panel ${isPanelCollapsed ? 'simple-panels__panel-collapsed' : ''} ${sizeHacked ? 'simple-panels__panel-hacked' : ''} ${className}`}
          style={panelStyle}
        >
          {sizeHacked ? null : children}
        </div>
      )
    }
  )
)
