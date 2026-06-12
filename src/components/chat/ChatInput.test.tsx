import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import ChatInput from './ChatInput'

describe('ChatInput', () => {
  it('should call onSend with trimmed text when the form is submitted', async () => {
    // Given
    const user = userEvent.setup()
    const onSend = vi.fn()
    render(<ChatInput onSend={onSend} disabled={false} />)

    // When
    await user.type(screen.getByRole('textbox'), 'テスト入力')
    await user.click(screen.getByRole('button', { name: '送信' }))

    // Then
    expect(onSend).toHaveBeenCalledWith('テスト入力')
  })

  it('should call onSend when Enter is pressed', async () => {
    // Given
    const user = userEvent.setup()
    const onSend = vi.fn()
    render(<ChatInput onSend={onSend} disabled={false} />)

    // When
    await user.type(screen.getByRole('textbox'), 'Enter送信テスト')
    await user.keyboard('{Enter}')

    // Then
    expect(onSend).toHaveBeenCalledWith('Enter送信テスト')
  })

  it('should not call onSend when Shift+Enter is pressed', async () => {
    // Given
    const user = userEvent.setup()
    const onSend = vi.fn()
    render(<ChatInput onSend={onSend} disabled={false} />)

    // When
    await user.type(screen.getByRole('textbox'), '改行テスト')
    await user.keyboard('{Shift>}{Enter}{/Shift}')

    // Then
    expect(onSend).not.toHaveBeenCalled()
  })

  it('should clear the textarea after sending', async () => {
    // Given
    const user = userEvent.setup()
    const onSend = vi.fn()
    render(<ChatInput onSend={onSend} disabled={false} />)
    const textarea = screen.getByRole('textbox')

    // When
    await user.type(textarea, 'クリアテスト')
    await user.keyboard('{Enter}')

    // Then
    expect(textarea).toHaveValue('')
  })

  it('should not call onSend when disabled', async () => {
    // Given
    const user = userEvent.setup()
    const onSend = vi.fn()
    render(<ChatInput onSend={onSend} disabled={true} />)

    // When
    await user.type(screen.getByRole('textbox'), '無効テスト')
    await user.keyboard('{Enter}')

    // Then
    expect(onSend).not.toHaveBeenCalled()
  })

  it('should disable the textarea when disabled prop is true', () => {
    // Given / When
    render(<ChatInput onSend={vi.fn()} disabled={true} />)

    // Then
    expect(screen.getByRole('textbox')).toBeDisabled()
  })
})
