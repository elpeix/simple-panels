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

describe('MinSize Constraints', () => {
  it('should respect neighbor minSize when expanding a panel', () => {
    const ref = React.createRef<GroupHandle>()

    const { container } = render(
      <Group ref={ref} style={{ width: 1000, height: 100 }}>
        <Panel defaultSize={50} collapsible>
          <div>P1</div>
        </Panel>
        <Separator />
        <Panel defaultSize={20} minSize={10}>
          <div>P2</div>
        </Panel>
        <Separator />
        <Panel defaultSize={30}>
          <div>P3</div>
        </Panel>
      </Group>
    )

    // Collapse P1
    act(() => {
      ref.current?.collapse(0)
    })

    // Verify P1 collapsed, P2 grew
    let panels = container.querySelectorAll('.sp_panel')
    expect(panels[0].getAttribute('style')).toContain('flex: 0 0')
    expect(panels[1].getAttribute('style')).toContain('flex: 70 70 0%')

    act(() => {
      ref.current?.setSizes([0, 30, 70])
    })

    panels = container.querySelectorAll('.sp_panel')
    expect(panels[1].getAttribute('style')).toContain('flex: 30 30 0%')

    // Expand P1
    act(() => {
      ref.current?.expand(0)
    })

    panels = container.querySelectorAll('.sp_panel')
    const p2Style = panels[1].getAttribute('style')
    const p2Flex = Number(p2Style?.match(/flex: ([\d.]+) /)?.[1])

    expect(p2Flex).toBeGreaterThanOrEqual(10)
  })
})
