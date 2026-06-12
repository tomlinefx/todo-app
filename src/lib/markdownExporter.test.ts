import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { exportToMarkdown, downloadMarkdown, buildMarkdownFilename } from './markdownExporter'
import type { Message } from '../types/diagnosis'

function makeMessage(role: Message['role'], content: string): Message {
  return {
    id: 'test-id',
    role,
    content,
    timestamp: new Date('2025-01-15T10:00:00'),
  }
}

describe('exportToMarkdown', () => {
  it('should include the session date in the header', () => {
    // Given
    const sessionDate = new Date('2025-01-15T10:30:00')
    const messages: Message[] = []

    // When
    const result = exportToMarkdown(messages, sessionDate)

    // Then
    expect(result).toContain('2025/01/15 10:30:00')
  })

  it('should format user messages with **You:** prefix', () => {
    // Given
    const sessionDate = new Date('2025-01-15T10:00:00')
    const messages = [makeMessage('user', '私の価値観はチームワークです')]

    // When
    const result = exportToMarkdown(messages, sessionDate)

    // Then
    expect(result).toContain('**You:**')
    expect(result).toContain('私の価値観はチームワークです')
  })

  it('should format assistant messages with **AI:** prefix', () => {
    // Given
    const sessionDate = new Date('2025-01-15T10:00:00')
    const messages = [makeMessage('assistant', 'なぜチームワークが大切だと思いますか？')]

    // When
    const result = exportToMarkdown(messages, sessionDate)

    // Then
    expect(result).toContain('**AI:**')
    expect(result).toContain('なぜチームワークが大切だと思いますか？')
  })

  it('should include all messages in order', () => {
    // Given
    const sessionDate = new Date('2025-01-15T10:00:00')
    const messages = [
      makeMessage('assistant', '最初の質問'),
      makeMessage('user', 'ユーザーの回答'),
      makeMessage('assistant', 'フォローアップ'),
    ]

    // When
    const result = exportToMarkdown(messages, sessionDate)

    // Then
    const aiIndex = result.indexOf('最初の質問')
    const userIndex = result.indexOf('ユーザーの回答')
    const followIndex = result.indexOf('フォローアップ')
    expect(aiIndex).toBeLessThan(userIndex)
    expect(userIndex).toBeLessThan(followIndex)
  })
})

describe('buildMarkdownFilename', () => {
  it('should produce filename in diagnosis-YYYYMMDD-HHmmss.md format', () => {
    // Given
    const date = new Date('2025-01-05T08:03:09')

    // When
    const filename = buildMarkdownFilename(date)

    // Then
    expect(filename).toBe('diagnosis-20250105-080309.md')
  })

  it('should zero-pad single-digit month, day, hour, minute, second', () => {
    // Given
    const date = new Date('2025-09-01T01:02:03')

    // When
    const filename = buildMarkdownFilename(date)

    // Then
    expect(filename).toBe('diagnosis-20250901-010203.md')
  })
})

describe('downloadMarkdown', () => {
  let createObjectURL: ReturnType<typeof vi.fn>
  let revokeObjectURL: ReturnType<typeof vi.fn>
  let clickSpy: ReturnType<typeof vi.fn>

  beforeEach(() => {
    createObjectURL = vi.fn().mockReturnValue('blob:mock-url')
    revokeObjectURL = vi.fn()
    clickSpy = vi.fn()
    URL.createObjectURL = createObjectURL
    URL.revokeObjectURL = revokeObjectURL

    // 再帰呼び出しを避けるため元の関数への参照を保持する
    const originalCreateElement = document.createElement.bind(document)
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      const element = originalCreateElement(tag)
      if (tag === 'a') {
        element.click = clickSpy
      }
      return element
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should create a blob URL and trigger a download click', () => {
    // Given / When
    downloadMarkdown('# test content', 'test.md')

    // Then
    expect(createObjectURL).toHaveBeenCalledOnce()
    expect(clickSpy).toHaveBeenCalledOnce()
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-url')
  })
})
