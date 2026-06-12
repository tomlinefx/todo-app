import { renderHook, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useDiagnosisSession } from './useDiagnosisSession'

vi.mock('../lib/claudeClient', () => ({
  sendMessage: vi.fn(),
  generateDiagnosisSummary: vi.fn(),
}))

describe('useDiagnosisSession', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should initialize with idle status and empty messages', () => {
    // Given / When
    const { result } = renderHook(() => useDiagnosisSession())

    // Then
    expect(result.current.sessionStatus).toBe('idle')
    expect(result.current.messages).toHaveLength(0)
    expect(result.current.isLoading).toBe(false)
    expect(result.current.summary).toBeNull()
    expect(result.current.sessionStartedAt).toBeNull()
  })

  it('should transition to active and add first AI message after startSession', async () => {
    // Given
    const { sendMessage } = await import('../lib/claudeClient')
    vi.mocked(sendMessage).mockResolvedValue('あなたを動かす価値観は何ですか？')
    const { result } = renderHook(() => useDiagnosisSession())

    // When
    await act(async () => {
      await result.current.startSession()
    })

    // Then
    expect(result.current.sessionStatus).toBe('active')
    expect(result.current.messages).toHaveLength(1)
    expect(result.current.messages[0].role).toBe('assistant')
    expect(result.current.messages[0].content).toBe('あなたを動かす価値観は何ですか？')
    expect(result.current.sessionStartedAt).not.toBeNull()
    expect(result.current.isLoading).toBe(false)
  })

  it('should call sendMessage with empty history and empty string on startSession', async () => {
    // Given
    const { sendMessage } = await import('../lib/claudeClient')
    vi.mocked(sendMessage).mockResolvedValue('最初の質問')
    const { result } = renderHook(() => useDiagnosisSession())

    // When
    await act(async () => {
      await result.current.startSession()
    })

    // Then
    expect(sendMessage).toHaveBeenCalledWith([], '')
  })

  it('should append user and AI messages after sendUserMessage', async () => {
    // Given
    const { sendMessage } = await import('../lib/claudeClient')
    vi.mocked(sendMessage)
      .mockResolvedValueOnce('最初の質問')
      .mockResolvedValueOnce('フォローアップ質問')
    const { result } = renderHook(() => useDiagnosisSession())

    await act(async () => {
      await result.current.startSession()
    })

    // When
    await act(async () => {
      await result.current.sendUserMessage('チームワークです')
    })

    // Then
    expect(result.current.messages).toHaveLength(3)
    expect(result.current.messages[1].role).toBe('user')
    expect(result.current.messages[1].content).toBe('チームワークです')
    expect(result.current.messages[2].role).toBe('assistant')
    expect(result.current.messages[2].content).toBe('フォローアップ質問')
  })

  it('should transition to completed and set summary after endSession', async () => {
    // Given
    const { sendMessage, generateDiagnosisSummary } = await import('../lib/claudeClient')
    vi.mocked(sendMessage).mockResolvedValue('最初の質問')
    vi.mocked(generateDiagnosisSummary).mockResolvedValue('診断サマリーテキスト')
    const { result } = renderHook(() => useDiagnosisSession())

    await act(async () => {
      await result.current.startSession()
    })

    // When
    await act(async () => {
      await result.current.endSession()
    })

    // Then
    expect(result.current.sessionStatus).toBe('completed')
    expect(result.current.summary).toBe('診断サマリーテキスト')
    expect(result.current.isLoading).toBe(false)
  })
})
