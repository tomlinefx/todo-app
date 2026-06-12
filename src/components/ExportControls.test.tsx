import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import ExportControls from './ExportControls'
import type { Message } from '../types/diagnosis'

vi.mock('../lib/markdownExporter', () => ({
  exportToMarkdown: vi.fn().mockReturnValue('# mock markdown'),
  downloadMarkdown: vi.fn(),
  buildMarkdownFilename: vi.fn().mockReturnValue('diagnosis-20250115-100000.md'),
}))

vi.mock('../lib/pdfExporter', () => ({
  downloadPDF: vi.fn().mockResolvedValue(undefined),
}))

const MOCK_SESSION_DATE = new Date('2025-01-15T10:00:00')

function makeMessage(role: Message['role'], content: string): Message {
  return {
    id: 'test-id',
    role,
    content,
    timestamp: new Date(),
  }
}

describe('ExportControls', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should show both export buttons', () => {
    // Given / When
    render(
      <ExportControls
        messages={[]}
        summary="診断サマリー"
        sessionDate={MOCK_SESSION_DATE}
      />,
    )

    // Then
    expect(screen.getByRole('button', { name: 'Markdown で保存' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'PDF でダウンロード' })).toBeInTheDocument()
  })

  it('should call markdownExporter functions when "Markdown で保存" is clicked', async () => {
    // Given
    const user = userEvent.setup()
    const { exportToMarkdown, downloadMarkdown, buildMarkdownFilename } = await import('../lib/markdownExporter')
    const messages = [makeMessage('assistant', 'テスト')]

    render(
      <ExportControls
        messages={messages}
        summary="サマリー"
        sessionDate={MOCK_SESSION_DATE}
      />,
    )

    // When
    await user.click(screen.getByRole('button', { name: 'Markdown で保存' }))

    // Then
    expect(exportToMarkdown).toHaveBeenCalledWith(messages, MOCK_SESSION_DATE)
    expect(buildMarkdownFilename).toHaveBeenCalledWith(MOCK_SESSION_DATE)
    expect(downloadMarkdown).toHaveBeenCalledWith('# mock markdown', 'diagnosis-20250115-100000.md')
  })

  it('should call downloadPDF when "PDF でダウンロード" is clicked', async () => {
    // Given
    const user = userEvent.setup()
    const { downloadPDF } = await import('../lib/pdfExporter')
    const messages = [makeMessage('assistant', 'テスト')]

    render(
      <ExportControls
        messages={messages}
        summary="サマリー"
        sessionDate={MOCK_SESSION_DATE}
      />,
    )

    // When
    await user.click(screen.getByRole('button', { name: 'PDF でダウンロード' }))

    // Then
    expect(downloadPDF).toHaveBeenCalledWith(messages, 'サマリー', MOCK_SESSION_DATE)
  })
})
