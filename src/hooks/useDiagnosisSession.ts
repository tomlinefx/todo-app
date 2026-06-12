import { useState, useRef } from 'react'
import { sendMessage, generateDiagnosisSummary } from '../lib/claudeClient'
import type { Message, SessionStatus } from '../types/diagnosis'

interface DiagnosisSession {
  messages: Message[]
  sessionStatus: SessionStatus
  isLoading: boolean
  summary: string | null
  sessionStartedAt: Date | null
  startSession: () => Promise<void>
  sendUserMessage: (text: string) => Promise<void>
  endSession: () => Promise<void>
}

function buildMessage(role: Message['role'], content: string): Message {
  return {
    id: crypto.randomUUID(),
    role,
    content,
    timestamp: new Date(),
  }
}

export function useDiagnosisSession(): DiagnosisSession {
  const [messages, setMessages] = useState<Message[]>([])
  const [sessionStatus, setSessionStatus] = useState<SessionStatus>('idle')
  const [isLoading, setIsLoading] = useState(false)
  const [summary, setSummary] = useState<string | null>(null)
  const [sessionStartedAt, setSessionStartedAt] = useState<Date | null>(null)
  // React の state は非同期更新のため、async ハンドラ内では stale closure が発生する
  const messagesRef = useRef<Message[]>([])

  function syncMessages(newMessages: Message[]): void {
    messagesRef.current = newMessages
    setMessages(newMessages)
  }

  async function startSession(): Promise<void> {
    setSessionStatus('active')
    setIsLoading(true)
    setSessionStartedAt(new Date())
    const firstQuestion = await sendMessage([], '')
    syncMessages([buildMessage('assistant', firstQuestion)])
    setIsLoading(false)
  }

  async function sendUserMessage(text: string): Promise<void> {
    const historyBeforeUser = messagesRef.current
    const userMsg = buildMessage('user', text)
    const withUser = [...historyBeforeUser, userMsg]
    syncMessages(withUser)
    setIsLoading(true)
    const aiResponse = await sendMessage(historyBeforeUser, text)
    syncMessages([...withUser, buildMessage('assistant', aiResponse)])
    setIsLoading(false)
  }

  async function endSession(): Promise<void> {
    setIsLoading(true)
    const diagnosisSummary = await generateDiagnosisSummary(messagesRef.current)
    setSummary(diagnosisSummary)
    setSessionStatus('completed')
    setIsLoading(false)
  }

  return {
    messages,
    sessionStatus,
    isLoading,
    summary,
    sessionStartedAt,
    startSession,
    sendUserMessage,
    endSession,
  }
}
