/**
 * @vitest-environment jsdom
 */
import { describe, it, expect } from 'vitest'
import React from 'react'
import { render, act } from '@testing-library/react'
import { Group } from '../lib/components/Group'
import { Panel } from '../lib/components/Panel'
import { Separator } from '../lib/components/Separator'
import type { GroupHandle } from '../lib/types'

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

const localStorageMock = (function () {
  let store: Record<string, string> = {}
  return {
    getItem: function (key: string) {
      return store[key] || null
    },
    setItem: function (key: string, value: string) {
      store[key] = value.toString()
    },
    clear: function () {
      store = {}
    }
  }
})()

if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'localStorage', { value: localStorageMock })
} else {
  // @ts-expect-error define global for test env
  global.localStorage = localStorageMock
}

describe('Precision Tests', () => {
  it('should round values to avoid floating point errors on collapse/expand', () => {
    // We mock getBoundingClientRect since jsdom doesn't do layout
    const originalGetBoundingClientRect = HTMLElement.prototype.getBoundingClientRect
    HTMLElement.prototype.getBoundingClientRect = function () {
      return {
        width: 1000,
        height: 500,
        top: 0,
        left: 0,
        bottom: 500,
        right: 1000,
        x: 0,
        y: 0,
        toJSON: () => {}
      }
    }

    const ref = React.createRef<GroupHandle>()

    const { container } = render(
      <Group ref={ref} style={{ width: 1000, height: 500 }}>
        <Panel defaultSize={50} minSize={20} collapsible>
          <div data-testid="p1">Panel 1</div>
        </Panel>
        <Separator />
        <Panel defaultSize={50} minSize={20}>
          <div data-testid="p2">Panel 2</div>
        </Panel>
      </Group>
    )

    try {
      // Initial state check
      const panels = container.querySelectorAll('.sp_panel')
      expect(panels[0].getAttribute('style')).toContain('flex: 50 50 0%')
      expect(panels[1].getAttribute('style')).toContain('flex: 50 50 0%')

      // Trigger collapse via ref
      act(() => {
        ref.current?.collapse(0)
      })

      // Check if sizes are clean
      const panelsAfter = container.querySelectorAll('.sp_panel')

      const style1 = panelsAfter[0].getAttribute('style') || ''
      const style2 = panelsAfter[1].getAttribute('style') || ''

      expect(style1).not.toMatch(/\.\d{10,}/) // Not more than 10 decimals
      expect(style2).not.toMatch(/\.\d{10,}/)

      // Verify collapse happened (Panel 1 should be small/hidden)
      // Style when collapsed is usually flex: 0 0 1px (hacked) or similar
      expect(style1).toContain('flex: 0 0')

      // Trigger expand
      act(() => {
        ref.current?.expand(0)
      })

      const style1Restored = panelsAfter[0].getAttribute('style') || ''
      const style2Restored = panelsAfter[1].getAttribute('style') || ''

      expect(style1Restored).not.toMatch(/\.\d{10,}/)
      expect(style2Restored).not.toMatch(/\.\d{10,}/)

      // Additionally check that it restored to 50
      expect(style1Restored).toContain('flex: 50 50 0%')
    } finally {
      HTMLElement.prototype.getBoundingClientRect = originalGetBoundingClientRect
    }
  })
})
