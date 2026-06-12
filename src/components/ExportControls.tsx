import { useState } from 'react'
import type { Message } from '../types/diagnosis'
import { exportToMarkdown, downloadMarkdown, buildMarkdownFilename } from '../lib/markdownExporter'
import { downloadPDF } from '../lib/pdfExporter'

interface ExportControlsProps {
  messages: Message[]
  summary: string
  sessionDate: Date
}

export default function ExportControls({
  messages,
  summary,
  sessionDate,
}: ExportControlsProps) {
  const [isDownloadingPDF, setIsDownloadingPDF] = useState(false)

  function handleMarkdownDownload(): void {
    const content = exportToMarkdown(messages, sessionDate)
    const filename = buildMarkdownFilename(sessionDate)
    downloadMarkdown(content, filename)
  }

  async function handlePDFDownload(): Promise<void> {
    setIsDownloadingPDF(true)
    await downloadPDF(messages, summary, sessionDate)
    setIsDownloadingPDF(false)
  }

  return (
    <section aria-label="エクスポート" className="p-4 border-t border-gray-200 flex gap-3 justify-center">
      <button
        type="button"
        onClick={handleMarkdownDownload}
        className="px-4 py-2 bg-gray-700 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
      >
        Markdown で保存
      </button>
      <button
        type="button"
        onClick={handlePDFDownload}
        disabled={isDownloadingPDF}
        className="px-4 py-2 bg-rose-600 text-white rounded-lg text-sm font-medium hover:bg-rose-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
      >
        {isDownloadingPDF ? 'PDF 生成中...' : 'PDF でダウンロード'}
      </button>
    </section>
  )
}
