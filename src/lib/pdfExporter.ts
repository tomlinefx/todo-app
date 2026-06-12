import React from 'react'
import { pdf, Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'
import type { Message } from '../types/diagnosis'
import { formatDateForDisplay, formatDateForFilename } from './dateUtils'

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 11,
    paddingTop: 40,
    paddingBottom: 40,
    paddingHorizontal: 50,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  sessionDate: {
    fontSize: 10,
    color: '#666',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    paddingBottom: 4,
  },
  messageContainer: {
    marginBottom: 12,
  },
  messageSpeaker: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 3,
  },
  userSpeaker: {
    color: '#1a56db',
  },
  assistantSpeaker: {
    color: '#374151',
  },
  messageContent: {
    fontSize: 11,
    lineHeight: 1.5,
  },
  summary: {
    fontSize: 11,
    lineHeight: 1.6,
    marginTop: 8,
  },
})

function buildDocumentElement(
  messages: Message[],
  summary: string,
  sessionDate: Date,
): React.ReactElement<React.ComponentProps<typeof Document>> {
  return React.createElement(
    Document,
    null,
    React.createElement(
      Page,
      { size: 'A4', style: styles.page },
      React.createElement(Text, { style: styles.title }, '自己診断レポート'),
      React.createElement(
        Text,
        { style: styles.sessionDate },
        `セッション日時: ${formatDateForDisplay(sessionDate)}`,
      ),
      React.createElement(Text, { style: styles.sectionTitle }, '対話記録'),
      ...messages.map(m =>
        React.createElement(
          View,
          { key: m.id, style: styles.messageContainer },
          React.createElement(
            Text,
            { style: [styles.messageSpeaker, m.role === 'user' ? styles.userSpeaker : styles.assistantSpeaker] },
            m.role === 'user' ? 'You:' : 'AI:',
          ),
          React.createElement(Text, { style: styles.messageContent }, m.content),
        ),
      ),
      summary
        ? React.createElement(
            View,
            null,
            React.createElement(Text, { style: styles.sectionTitle }, '診断サマリー'),
            React.createElement(Text, { style: styles.summary }, summary),
          )
        : null,
    ),
  )
}

export async function downloadPDF(messages: Message[], summary: string, sessionDate: Date): Promise<void> {
  const doc = buildDocumentElement(messages, summary, sessionDate)
  const blob = await pdf(doc).toBlob()
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `diagnosis-report-${formatDateForFilename(sessionDate)}.pdf`
  anchor.click()
  URL.revokeObjectURL(url)
}
