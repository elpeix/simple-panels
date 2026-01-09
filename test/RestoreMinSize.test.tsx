/**
 * @vitest-environment jsdom
 */
import { describe, it, expect } from 'vitest'
import React from 'react'
import { render, act } from '@testing-library/react'
import { Group } from '../lib/components/Group'
import { Panel } from '../lib/components/Panel'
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

describe('Restore MinSize Violation', () => {
  it('should respect minSize when expanding without history', () => {
    const ref = React.createRef<GroupHandle>()

    // 1. Initial Render: P1 collapsed by default. P2 takes all space.
    const { container } = render(
      <Group ref={ref} style={{ width: 1000, height: 100 }}>
        <Panel defaultCollapsed minSize={20} collapsible>
          <div>P1</div>
        </Panel>
        <Panel>
          <div>P2</div>
        </Panel>
      </Group>
    )

    // Verify P1 is collapsed (size 0)
    let panels = container.querySelectorAll('.sp_panel')
    expect(panels[0].getAttribute('style')).toContain('flex: 0 0')

    // 2. Expand P1
    act(() => {
      ref.current?.expand(0)
    })

    panels = container.querySelectorAll('.sp_panel')
    const p1Style = panels[0].getAttribute('style')
    const p1Flex = Number(p1Style?.match(/flex: ([\d.]+) /)?.[1])

    expect(p1Flex).toBeGreaterThanOrEqual(20)
  })
})
