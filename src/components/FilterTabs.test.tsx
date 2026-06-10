import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import FilterTabs from './FilterTabs'
import type { FilterType } from '../types/todo'

describe('FilterTabs', () => {
  it('should render three filter tabs', () => {
    // Given + When
    render(<FilterTabs filter="all" onFilterChange={vi.fn()} />)

    // Then
    expect(screen.getByRole('button', { name: '全件' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '未完了' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '完了' })).toBeInTheDocument()
  })

  it('should call onFilterChange with "all" when the 全件 tab is clicked', async () => {
    // Given
    const user = userEvent.setup()
    const onFilterChange = vi.fn()
    render(<FilterTabs filter="active" onFilterChange={onFilterChange} />)

    // When
    await user.click(screen.getByRole('button', { name: '全件' }))

    // Then
    expect(onFilterChange).toHaveBeenCalledWith('all')
    expect(onFilterChange).toHaveBeenCalledTimes(1)
  })

  it('should call onFilterChange with "active" when the 未完了 tab is clicked', async () => {
    // Given
    const user = userEvent.setup()
    const onFilterChange = vi.fn()
    render(<FilterTabs filter="all" onFilterChange={onFilterChange} />)

    // When
    await user.click(screen.getByRole('button', { name: '未完了' }))

    // Then
    expect(onFilterChange).toHaveBeenCalledWith('active')
    expect(onFilterChange).toHaveBeenCalledTimes(1)
  })

  it('should call onFilterChange with "completed" when the 完了 tab is clicked', async () => {
    // Given
    const user = userEvent.setup()
    const onFilterChange = vi.fn()
    render(<FilterTabs filter="all" onFilterChange={onFilterChange} />)

    // When
    await user.click(screen.getByRole('button', { name: '完了' }))

    // Then
    expect(onFilterChange).toHaveBeenCalledWith('completed')
    expect(onFilterChange).toHaveBeenCalledTimes(1)
  })

  it('should mark the "all" tab as pressed when filter is "all"', () => {
    // Given + When
    render(<FilterTabs filter="all" onFilterChange={vi.fn()} />)

    // Then
    expect(screen.getByRole('button', { name: '全件' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: '未完了' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: '完了' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('should mark the "active" tab as pressed when filter is "active"', () => {
    // Given + When
    render(<FilterTabs filter="active" onFilterChange={vi.fn()} />)

    // Then
    expect(screen.getByRole('button', { name: '全件' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: '未完了' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: '完了' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('should mark the "completed" tab as pressed when filter is "completed"', () => {
    // Given + When
    render(<FilterTabs filter="completed" onFilterChange={vi.fn()} />)

    // Then
    expect(screen.getByRole('button', { name: '全件' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: '未完了' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: '完了' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('should call onFilterChange exactly once per click', async () => {
    // Given
    const user = userEvent.setup()
    const onFilterChange = vi.fn()
    render(<FilterTabs filter="all" onFilterChange={onFilterChange} />)

    // When: click all three tabs
    await user.click(screen.getByRole('button', { name: '未完了' }))
    await user.click(screen.getByRole('button', { name: '完了' }))
    await user.click(screen.getByRole('button', { name: '全件' }))

    // Then
    expect(onFilterChange).toHaveBeenCalledTimes(3)
    const calls = onFilterChange.mock.calls.map((c) => c[0] as FilterType)
    expect(calls).toEqual(['active', 'completed', 'all'])
  })
})
