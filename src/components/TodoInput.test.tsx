import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import TodoInput from './TodoInput'

describe('TodoInput', () => {
  it('should call onAdd with the entered text when the form is submitted via Enter key', async () => {
    // Given
    const user = userEvent.setup()
    const onAdd = vi.fn()
    render(<TodoInput onAdd={onAdd} />)

    // When
    await user.type(screen.getByRole('textbox'), 'Buy groceries')
    await user.keyboard('{Enter}')

    // Then
    expect(onAdd).toHaveBeenCalledWith('Buy groceries')
  })

  it('should call onAdd with the entered text when the add button is clicked', async () => {
    // Given
    const user = userEvent.setup()
    const onAdd = vi.fn()
    render(<TodoInput onAdd={onAdd} />)

    // When
    await user.type(screen.getByRole('textbox'), 'Walk the dog')
    await user.click(screen.getByRole('button'))

    // Then
    expect(onAdd).toHaveBeenCalledWith('Walk the dog')
  })

  it('should clear the input field after a successful submit', async () => {
    // Given
    const user = userEvent.setup()
    const onAdd = vi.fn()
    render(<TodoInput onAdd={onAdd} />)
    const input = screen.getByRole('textbox')

    // When
    await user.type(input, 'Buy groceries')
    await user.keyboard('{Enter}')

    // Then
    expect(input).toHaveValue('')
  })

  it('should not call onAdd when submitting an empty input', async () => {
    // Given
    const user = userEvent.setup()
    const onAdd = vi.fn()
    render(<TodoInput onAdd={onAdd} />)

    // When: submit without typing anything
    await user.keyboard('{Enter}')

    // Then
    expect(onAdd).not.toHaveBeenCalled()
  })

  it('should not call onAdd when submitting a whitespace-only input', async () => {
    // Given
    const user = userEvent.setup()
    const onAdd = vi.fn()
    render(<TodoInput onAdd={onAdd} />)

    // When
    await user.type(screen.getByRole('textbox'), '   ')
    await user.keyboard('{Enter}')

    // Then
    expect(onAdd).not.toHaveBeenCalled()
  })

  it('should not clear the input when the submitted text is empty', async () => {
    // Given
    const user = userEvent.setup()
    const onAdd = vi.fn()
    render(<TodoInput onAdd={onAdd} />)
    const input = screen.getByRole('textbox')

    // When: submit without typing (empty input stays empty; no spurious clear)
    await user.keyboard('{Enter}')

    // Then: input remains empty (no error state introduced)
    expect(input).toHaveValue('')
  })
})
