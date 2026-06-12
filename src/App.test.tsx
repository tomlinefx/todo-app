import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import App from './App'

vi.mock('./lib/claudeClient', () => ({
  sendMessage: vi.fn().mockResolvedValue('あなたを動かす価値観は何ですか？'),
  generateDiagnosisSummary: vi.fn().mockResolvedValue('診断サマリーが生成されました'),
}))

// @react-pdf/renderer は jsdom 環境で使用できないためモック
vi.mock('@react-pdf/renderer', () => ({
  pdf: vi.fn().mockReturnValue({
    toBlob: vi.fn().mockResolvedValue(new Blob(['mock'], { type: 'application/pdf' })),
  }),
  Document: vi.fn(),
  Page: vi.fn(),
  Text: vi.fn(),
  View: vi.fn(),
  StyleSheet: { create: (s: Record<string, unknown>) => s },
}))

describe('App (integration)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should show "診断開始" button in idle state', () => {
    // Given / When
    render(<App />)

    // Then
    expect(screen.getByRole('button', { name: '診断開始' })).toBeInTheDocument()
  })

  it('should not show chat input in idle state', () => {
    // Given / When
    render(<App />)

    // Then
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('should show AI first question and chat input after clicking "診断開始"', async () => {
    // Given
    const user = userEvent.setup()
    render(<App />)

    // When
    await user.click(screen.getByRole('button', { name: '診断開始' }))

    // Then
    await waitFor(() => {
      expect(screen.getByText('あなたを動かす価値観は何ですか？')).toBeInTheDocument()
    })
    expect(screen.getByRole('textbox')).toBeInTheDocument()
  })

  it('should show "診断を終える" button after session starts', async () => {
    // Given
    const user = userEvent.setup()
    render(<App />)

    // When
    await user.click(screen.getByRole('button', { name: '診断開始' }))

    // Then
    await waitFor(() => {
      expect(screen.getByRole('button', { name: '診断を終える' })).toBeInTheDocument()
    })
  })

  it('should display user message in chat after sending', async () => {
    // Given
    const { sendMessage } = await import('./lib/claudeClient')
    vi.mocked(sendMessage)
      .mockResolvedValueOnce('あなたを動かす価値観は何ですか？')
      .mockResolvedValueOnce('なぜそれが重要だと思いますか？')

    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: '診断開始' }))
    await waitFor(() => screen.getByRole('textbox'))

    // When
    await user.type(screen.getByRole('textbox'), 'チームワークです')
    await user.keyboard('{Enter}')

    // Then
    await waitFor(() => {
      expect(screen.getByText('チームワークです')).toBeInTheDocument()
    })
  })

  it('should show export controls after clicking "診断を終える"', async () => {
    // Given
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: '診断開始' }))
    await waitFor(() => screen.getByRole('button', { name: '診断を終える' }))

    // When
    await user.click(screen.getByRole('button', { name: '診断を終える' }))

    // Then
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Markdown で保存' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'PDF でダウンロード' })).toBeInTheDocument()
    })
  })

  it('should hide chat input after session ends', async () => {
    // Given
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: '診断開始' }))
    await waitFor(() => screen.getByRole('button', { name: '診断を終える' }))

    // When
    await user.click(screen.getByRole('button', { name: '診断を終える' }))

    // Then
    await waitFor(() => {
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    })
  })
})
