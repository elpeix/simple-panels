/**
 * @vitest-environment jsdom
 */
import React from 'react'
import { render, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Group } from '../lib/components/Group'
import { Panel } from '../lib/components/Panel'
import { Separator } from '../lib/components/Separator'

describe('Mixed Layout (Panels + Static Divs)', () => {
  it('correctly detects separators when static elements offset them', () => {
    // We'll simulate a layout: Panel(50px) | Div(20px) | Separator | Panel(REMAINING)
    // The separator should be visually shifted by 20px.
    // If logic uses % of container, it might think separator is at 50% of container.
    // But actual position is 50px + 20px = 70px.

    // Using a vertical group for simplicity in mocking (heights)

    const { container } = render(
      <Group orientation="horizontal" style={{ height: '200px', width: '100px' }}>
        <Panel size={25}>
          <div>Panel A</div>
        </Panel>
        <div style={{ height: '20px' }} data-testid="static-div">
          Static Bar
        </div>
        <Separator />
        <Panel>
          <div>Panel B</div>
        </Panel>
      </Group>
    )

    const groupDiv = container.firstChild as HTMLElement
    const separator = container.querySelector('.sp_separator') as HTMLElement

    expect(separator).toBeTruthy()

    // We need to mock getBoundingClientRect because JSDOM doesn't do layout
    groupDiv.getBoundingClientRect = () => ({
      top: 0,
      left: 0,
      width: 100,
      height: 200,
      bottom: 200,
      right: 100,
      x: 0,
      y: 0,
      toJSON: () => {}
    })

    // Mock children rects
    // Child 0: Panel A (25% of 200 = 50px) -> top 0, height 50
    // Child 1: Static Div (20px) -> top 50, height 20
    // Child 2: Separator -> top 70, height 1

    // We must manually mock the getBoundingClientRect of the children
    // to reflect what would happen in a real browser.

    const children = Array.from(groupDiv.children)
    // 0: Panel wrapper
    children[0].getBoundingClientRect = () => ({
      top: 0,
      left: 0,
      width: 100,
      height: 50,
      bottom: 50,
      right: 100,
      x: 0,
      y: 0,
      toJSON: () => {}
    })
    // 1: Static div
    children[1].getBoundingClientRect = () => ({
      top: 50,
      left: 0,
      width: 100,
      height: 20,
      bottom: 70,
      right: 100,
      x: 0,
      y: 0,
      toJSON: () => {}
    })
    // 2: Separator
    children[2].getBoundingClientRect = () => ({
      top: 70,
      left: 0,
      width: 100,
      height: 1,
      bottom: 71,
      right: 100,
      x: 0,
      y: 0,
      toJSON: () => {}
    })

    // Proximity threshold is default 10px.
    // Separator center should be at 70 + 0.5 = 70.5px relative to container.

    // Test 1: Hover at 70px (should be active)
    fireEvent.pointerMove(groupDiv, { clientY: 70 })
    expect(document.body.getAttribute('data-active-sep-y')).toBeTruthy()

    // Test 2: Hover at 50px (where it WOULD be if static div wasn't counted)
    // 25% of 200px = 50px.
    // If we were using the old logic, 50px might trigger it (depending on proximity).
    // Now, 50px is 20px away from 70px, which is > 10px threshold.
    // So it should NOT be active.

    // Clear first
    fireEvent.pointerLeave(groupDiv)
    expect(document.body.getAttribute('data-active-sep-y')).toBeFalsy()

    fireEvent.pointerMove(groupDiv, { clientY: 50 })
    expect(document.body.getAttribute('data-active-sep-y')).toBeFalsy()
  })
})
