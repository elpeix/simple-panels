/**
 * @vitest-environment jsdom
 */
import { describe, it, expect } from 'vitest'
import React from 'react'
import { render, fireEvent, act } from '@testing-library/react'
import { Group } from '../lib/components/Group'
import { Panel } from '../lib/components/Panel'
import { Separator } from '../lib/components/Separator'

global.ResizeObserver = class ResizeObserver {
    observe() { }
    unobserve() { }
    disconnect() { }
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

Element.prototype.setPointerCapture = () => { }
Element.prototype.releasePointerCapture = () => { }
Element.prototype.hasPointerCapture = () => false

describe('Interaction Disabled via Body Attribute', () => {
    it('should prevent activation when data-simple-panels-disabled is present', () => {

        const { container } = render(
            <Group orientation="horizontal" style={{ width: 1000, height: 100 }}>
                <Panel>
                    <div>P1</div>
                </Panel>
                <Separator />
                <Panel>
                    <div>P2</div>
                </Panel>
            </Group>
        )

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
                toJSON: () => { }
            })
        }

        const mockPanels = container.querySelectorAll('.sp_panel')
        mockPanels.forEach((p, index) => {
            p.getBoundingClientRect = () => {
                const left = index === 0 ? 0 : 500
                const right = index === 0 ? 500 : 1000
                return {
                    width: 500,
                    height: 100,
                    top: 0,
                    left,
                    right,
                    bottom: 100,
                    x: left,
                    y: 0,
                    toJSON: () => { }
                }
            }
        })

        const separatorEl = container.querySelector('.sp_separator')
        if (separatorEl) {
            separatorEl.getBoundingClientRect = () => ({
                width: 1,
                height: 100,
                top: 0,
                left: 500, // Center
                right: 501,
                bottom: 100,
                x: 500,
                y: 0,
                toJSON: () => { }
            })
        }

        if (!containerEl) throw new Error("Container not found")

        act(() => {
            fireEvent.pointerMove(containerEl, {
                clientX: 500,
                clientY: 50,
                bubbles: true
            })
        })

        expect(separatorEl?.getAttribute('data-separator-state')).toBe('active')

        // Disable via body attribute
        document.body.setAttribute('data-simple-panels-disabled', 'true')

        act(() => {
            fireEvent.pointerMove(containerEl, {
                clientX: 500,
                clientY: 50,
                bubbles: true
            })
        })

        // Expect inactive state because disabled
        expect(separatorEl?.getAttribute('data-separator-state')).toBe('inactive') // OR null, depending on your impl

        // Re-enable
        document.body.removeAttribute('data-simple-panels-disabled')

        act(() => {
            fireEvent.pointerMove(containerEl, {
                clientX: 500,
                clientY: 50,
                bubbles: true
            })
        })

        expect(separatorEl?.getAttribute('data-separator-state')).toBe('active')
    })
})
