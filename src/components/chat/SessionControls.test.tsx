import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import SessionControls from './SessionControls'

describe('SessionControls', () => {
  it('should show "診断開始" button when status is idle', () => {
    // Given / When
    render(<SessionControls sessionStatus="idle" onStart={vi.fn()} onEnd={vi.fn()} isLoading={false} />)

    // Then
    expect(screen.getByRole('button', { name: '診断開始' })).toBeInTheDocument()
  })

  it('should not show "診断を終える" button when status is idle', () => {
    // Given / When
    render(<SessionControls sessionStatus="idle" onStart={vi.fn()} onEnd={vi.fn()} isLoading={false} />)

    // Then
    expect(screen.queryByRole('button', { name: '診断を終える' })).not.toBeInTheDocument()
  })

  it('should show "診断を終える" button when status is active', () => {
    // Given / When
    render(<SessionControls sessionStatus="active" onStart={vi.fn()} onEnd={vi.fn()} isLoading={false} />)

    // Then
    expect(screen.getByRole('button', { name: '診断を終える' })).toBeInTheDocument()
  })

  it('should not show "診断開始" button when status is active', () => {
    // Given / When
    render(<SessionControls sessionStatus="active" onStart={vi.fn()} onEnd={vi.fn()} isLoading={false} />)

    // Then
    expect(screen.queryByRole('button', { name: '診断開始' })).not.toBeInTheDocument()
  })

  it('should disable "診断を終える" button when isLoading is true', () => {
    // Given / When
    render(<SessionControls sessionStatus="active" onStart={vi.fn()} onEnd={vi.fn()} isLoading={true} />)

    // Then
    expect(screen.getByRole('button', { name: '診断を終える' })).toBeDisabled()
  })

  it('should render nothing when status is completed', () => {
    // Given / When
    const { container } = render(
      <SessionControls sessionStatus="completed" onStart={vi.fn()} onEnd={vi.fn()} isLoading={false} />,
    )

    // Then
    expect(container).toBeEmptyDOMElement()
  })

  it('should call onStart when "診断開始" is clicked', async () => {
    // Given
    const user = userEvent.setup()
    const onStart = vi.fn()
    render(<SessionControls sessionStatus="idle" onStart={onStart} onEnd={vi.fn()} isLoading={false} />)

    // When
    await user.click(screen.getByRole('button', { name: '診断開始' }))

    // Then
    expect(onStart).toHaveBeenCalledOnce()
  })

  it('should call onEnd when "診断を終える" is clicked', async () => {
    // Given
    const user = userEvent.setup()
    const onEnd = vi.fn()
    render(<SessionControls sessionStatus="active" onStart={vi.fn()} onEnd={onEnd} isLoading={false} />)

    // When
    await user.click(screen.getByRole('button', { name: '診断を終える' }))

    // Then
    expect(onEnd).toHaveBeenCalledOnce()
  })
})
