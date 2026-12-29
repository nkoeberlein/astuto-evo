import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Markdown } from './Markdown'

describe('Markdown', () => {
  it('lets user text pick its own direction, e.g. English on an Arabic page', () => {
    render(<Markdown>{'This is **great**!'}</Markdown>)
    expect(screen.getByText(/This is/).closest('[dir]')).toHaveAttribute('dir', 'auto')
  })

  it('ignores raw HTML', () => {
    const { container } = render(<Markdown>{'<script>alert(1)</script>text'}</Markdown>)
    expect(container.querySelector('script')).toBeNull()
  })
})
