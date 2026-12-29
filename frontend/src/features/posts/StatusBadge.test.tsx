import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { PostStatus } from '@/api/client'
import { StatusBadge } from './StatusBadge'

const planned: PostStatus = {
  id: 1,
  name: 'Planned',
  color: '#0096ff',
  order: 0,
  showInRoadmap: true,
}

describe('StatusBadge', () => {
  it('shows the name next to a dot in the status color, not a filled badge', () => {
    const { container } = render(<StatusBadge status={planned} />)
    const badge = screen.getByText('Planned')
    expect(badge).not.toHaveStyle({ backgroundColor: '#0096ff' })
    const dot = container.querySelector('[aria-hidden]')
    expect(dot).toHaveStyle({ backgroundColor: '#0096ff' })
  })

  it('renders nothing without a status', () => {
    const { container } = render(<StatusBadge status={undefined} />)
    expect(container).toBeEmptyDOMElement()
  })
})
