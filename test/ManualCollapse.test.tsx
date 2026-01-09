/**
 * @vitest-environment jsdom
 */
import { describe, it, expect } from 'vitest'
import React from 'react'
import { render, act, fireEvent } from '@testing-library/react'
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

// Mock PointerCapture methods for JSDOM
Element.prototype.setPointerCapture = () => {}
Element.prototype.releasePointerCapture = () => {}
Element.prototype.hasPointerCapture = () => false

describe('Manual Collapse & Expand', () => {
  it('should restore DEFAULT size after manual collapse (clearing history)', () => {
    const ref = React.createRef<GroupHandle>()

    // 1. Initial Render: P1 (Default 25%), P2 (Default 75%)
    const { container } = render(
      <Group ref={ref} orientation="vertical" style={{ width: 1000, height: 100 }}>
        <Panel defaultSize={25} collapsible minSize={10}>
          <div>P1</div>
        </Panel>
        <Separator />
        <Panel defaultSize={75}>
          <div>P2</div>
        </Panel>
      </Group>
    )

    // Mock getBoundingClientRect for the container
    const containerEl = container.querySelector('.sp_group')
    if (containerEl) {
      containerEl.getBoundingClientRect = () => ({
        width: 1000,
        height: 100,
        top: 0,
        left: 0,
        right: 1000,
        bottom: 100,
        x: 0,
        y: 0,
        toJSON: () => {}
      })
    }

    // Mock getBoundingClientRect for panels
    const mockPanels = container.querySelectorAll('.sp_panel')
    mockPanels.forEach((p, index) => {
      p.getBoundingClientRect = () => {
        // Initial sizes: P1 25% of 1000 = 250, P2 75% of 1000 = 750
        // But wait, after render they might be 0 until layout effect?
        // Actually, flex layout in JSDOM doesn't compute.
        // We can return mocked values based on our expectations.
        const width = index === 0 ? 250 : 750
        return {
          width: width,
          height: 100,
          top: 0,
          left: index === 0 ? 0 : 250,
          right: index === 0 ? 250 : 1000,
          bottom: 100,
          x: index === 0 ? 0 : 250,
          y: 0,
          toJSON: () => {}
        }
      }
    })

    // Verify P1 is 25%
    let panels = container.querySelectorAll('.sp_panel')
    let p1Style = panels[0].getAttribute('style')
    let p1Flex = Number(p1Style?.match(/flex: ([\d.]+) /)?.[1])
    expect(p1Flex).toBeCloseTo(25, 1)

    const separators = container.querySelectorAll('.sp_separator')
    const separator = separators[0]

    // 2. Drag P1 to 50%
    // Start at 250px (25%). Drag +250px to 500px (50%).
    fireEvent.pointerDown(separator, {
      clientX: 250,
      clientY: 50,
      pointerId: 1,
      buttons: 1
    })
    fireEvent.pointerMove(window, {
      clientX: 500,
      clientY: 50,
      pointerId: 1,
      buttons: 1
    })
    fireEvent.pointerUp(window, {
      pointerId: 1,
      buttons: 1
    })

    // Verify P1 is 50%
    panels = container.querySelectorAll('.sp_panel')
    p1Style = panels[0].getAttribute('style')
    p1Flex = Number(p1Style?.match(/flex: ([\d.]+) /)?.[1])
    expect(p1Flex).toBeCloseTo(50, 1)

    // 3. Drag to Collapse P1
    fireEvent.pointerDown(separator, {
      clientX: 500,
      clientY: 50,
      pointerId: 2,
      buttons: 1
    })
    // Drag UP/Left to 0
    fireEvent.pointerMove(window, {
      clientX: 0,
      clientY: 50,
      pointerId: 2,
      buttons: 1
    })
    fireEvent.pointerUp(window, {
      pointerId: 2,
      buttons: 1
    })

    // Verify P1 is collapsed
    panels = container.querySelectorAll('.sp_panel')
    p1Style = panels[0].getAttribute('style')
    p1Flex = Number(p1Style?.match(/flex: ([\d.]+) /)?.[1])
    expect(p1Flex).toBeLessThan(1)

    // 4. Expand P1 programmatically
    act(() => {
      ref.current?.expand(0)
    })

    panels = container.querySelectorAll('.sp_panel')
    p1Style = panels[0].getAttribute('style')
    p1Flex = Number(p1Style?.match(/flex: ([\d.]+) /)?.[1])

    console.log('Restored Size:', p1Flex)

    // EXPECTATION: Should be 25 (Default), NOT 50 (History)
    // The user explicitly requested: "Si es col·lapsa arrossegant, al descol·lapsar via una acció (expand()), hauria d'agafar el valor defaultSize"
    expect(p1Flex).toBeCloseTo(25, 1)
  })
})
