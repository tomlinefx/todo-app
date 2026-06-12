import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import ChatMessage from './ChatMessage'
import type { Message } from '../../types/diagnosis'

function makeMessage(role: Message['role'], content: string): Message {
  return {
    id: 'test-id',
    role,
    content,
    timestamp: new Date(),
  }
}

describe('ChatMessage', () => {
  it('should display the message content', () => {
    // Given
    const message = makeMessage('assistant', 'あなたを動かす価値観は何ですか？')

    // When
    render(<ChatMessage message={message} />)

    // Then
    expect(screen.getByText('あなたを動かす価値観は何ですか？')).toBeInTheDocument()
  })

  it('should label user messages with accessible name', () => {
    // Given
    const message = makeMessage('user', 'チームワークです')

    // When
    render(<ChatMessage message={message} />)

    // Then
    expect(screen.getByLabelText('あなたのメッセージ')).toBeInTheDocument()
  })

  it('should label assistant messages with accessible name', () => {
    // Given
    const message = makeMessage('assistant', 'なぜそう思いますか？')

    // When
    render(<ChatMessage message={message} />)

    // Then
    expect(screen.getByLabelText('AIのメッセージ')).toBeInTheDocument()
  })

  it('should display "You" for user role', () => {
    // Given
    const message = makeMessage('user', '回答')

    // When
    render(<ChatMessage message={message} />)

    // Then
    expect(screen.getByText('You')).toBeInTheDocument()
  })

  it('should display "AI" for assistant role', () => {
    // Given
    const message = makeMessage('assistant', '質問')

    // When
    render(<ChatMessage message={message} />)

    // Then
    expect(screen.getByText('AI')).toBeInTheDocument()
  })
})
