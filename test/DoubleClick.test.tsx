// @vitest-environment jsdom
import React from 'react'
import { render, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import Separator from '../src/Separator'

describe('Separator Double Click', () => {
  it('calls onDoubleClick when double clicked', () => {
    const handleDoubleClick = vi.fn()
    const { container } = render(<Separator index={0} onDoubleClick={handleDoubleClick} />)

    const separator = container.querySelector('.sp_separator')
    expect(separator).toBeTruthy()

    fireEvent.doubleClick(separator!)
    expect(handleDoubleClick).toHaveBeenCalledTimes(1)
    expect(handleDoubleClick).toHaveBeenCalledWith(expect.anything(), 0)
  })
})
