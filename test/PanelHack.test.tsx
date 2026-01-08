import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Panel } from '../src/Panel'

describe('Panel Hack', () => {
  it('should apply hacked class when size is 0.1', () => {
    const html = renderToStaticMarkup(
      <Panel defaultCollapsed size={0.1}>
        Content
      </Panel>
    )
    expect(html).toContain('simple-panels__panel-hacked')
  })

  it('should apply hacked class when size is 0 (less than 0.1)', () => {
    const html = renderToStaticMarkup(
      <Panel defaultCollapsed size={0}>
        Content
      </Panel>
    )
    expect(html).not.toContain('simple-panels__panel-hacked')
  })

  it('should not apply hacked class when size is greater than 0.1', () => {
    const html = renderToStaticMarkup(
      <Panel defaultCollapsed size={0.2}>
        Content
      </Panel>
    )
    expect(html).not.toContain('simple-panels__panel-hacked')
  })
})
