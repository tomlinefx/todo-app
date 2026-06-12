import type { Message } from '../types/diagnosis'
import { formatDateForDisplay, formatDateTimeForFilename } from './dateUtils'

export function exportToMarkdown(messages: Message[], sessionDate: Date): string {
  const header = `# 自己診断セッション\n\n**セッション日時:** ${formatDateForDisplay(sessionDate)}\n\n---\n\n`
  const body = messages
    .map(m => {
      const speaker = m.role === 'user' ? '**You:**' : '**AI:**'
      return `${speaker}\n\n${m.content}`
    })
    .join('\n\n---\n\n')
  return header + body
}

export function downloadMarkdown(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/markdown; charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

export function buildMarkdownFilename(sessionDate: Date): string {
  return `diagnosis-${formatDateTimeForFilename(sessionDate)}.md`
}
