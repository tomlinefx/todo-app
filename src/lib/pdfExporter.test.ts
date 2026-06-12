import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { Message } from '../types/diagnosis'

// @react-pdf/renderer は jsdom 環境で実レンダリングできないためモック
vi.mock('@react-pdf/renderer', () => ({
  pdf: vi.fn().mockReturnValue({
    toBlob: vi.fn().mockResolvedValue(new Blob(['mock-pdf'], { type: 'application/pdf' })),
  }),
  Document: vi.fn(),
  Page: vi.fn(),
  Text: vi.fn(),
  View: vi.fn(),
  StyleSheet: {
    create: (styles: Record<string, unknown>) => styles,
  },
}))

function makeMessage(role: Message['role'], content: string): Message {
  return {
    id: 'test-id',
    role,
    content,
    timestamp: new Date('2025-01-15T10:00:00'),
  }
}

describe('downloadPDF', () => {
  let createObjectURL: ReturnType<typeof vi.fn>
  let revokeObjectURL: ReturnType<typeof vi.fn>
  let clickSpy: ReturnType<typeof vi.fn>

  beforeEach(() => {
    createObjectURL = vi.fn().mockReturnValue('blob:mock-pdf-url')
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

  it('should create a PDF blob and trigger download click', async () => {
    // Given
    const { downloadPDF } = await import('./pdfExporter')
    const messages = [makeMessage('assistant', 'テスト質問')]
    const sessionDate = new Date('2025-01-15T10:00:00')

    // When
    await downloadPDF(messages, '診断サマリー', sessionDate)

    // Then
    expect(createObjectURL).toHaveBeenCalledOnce()
    expect(clickSpy).toHaveBeenCalledOnce()
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-pdf-url')
  })
})
