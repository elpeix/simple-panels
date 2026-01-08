import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import React from 'react'
import Group from '../src/Group'
import { Panel } from '../src/Panel'

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// Mock localStorage
// Mock localStorage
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

describe('Panel Initialization', () => {
  it('should initialize panel 2 as collapsed when defaultCollapsed is true', () => {
    const html = renderToStaticMarkup(
      <Group>
        <Panel>Panel 1</Panel>
        <Panel defaultCollapsed>Panel 2</Panel>
      </Group>
    )

    expect(html).toContain('simple-panels__panel-collapsed')
  })

  it('should not initialize panel as collapsed by default', () => {
    const html = renderToStaticMarkup(
      <Group>
        <Panel>Panel 1</Panel>
        <Panel>Panel 2</Panel>
      </Group>
    )
    expect(html).not.toContain('simple-panels__panel-hacked')
  })
})
