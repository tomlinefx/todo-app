import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import ChatHistory from './ChatHistory'
import type { Message } from '../../types/diagnosis'

function makeMessage(role: Message['role'], content: string): Message {
  return {
    id: crypto.randomUUID(),
    role,
    content,
    timestamp: new Date(),
  }
}

describe('ChatHistory', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('should show placeholder text when there are no messages', () => {
    // Given / When
    render(<ChatHistory messages={[]} />)

    // Then
    expect(screen.getByText('「診断開始」を押してセッションを始めてください')).toBeInTheDocument()
  })

  it('should render each message when messages are provided', () => {
    // Given
    const messages = [
      makeMessage('assistant', '価値観について教えてください'),
      makeMessage('user', '誠実さを大切にしています'),
    ]

    // When
    render(<ChatHistory messages={messages} />)

    // Then
    expect(screen.getByText('価値観について教えてください')).toBeInTheDocument()
    expect(screen.getByText('誠実さを大切にしています')).toBeInTheDocument()
  })

  it('should call scrollIntoView when messages change', () => {
    // Given
    const scrollIntoViewSpy = vi.spyOn(window.HTMLElement.prototype, 'scrollIntoView')
    const messages = [makeMessage('assistant', '最初の質問')]

    // When
    render(<ChatHistory messages={messages} />)

    // Then
    expect(scrollIntoViewSpy).toHaveBeenCalledWith({ behavior: 'smooth' })
  })
})
