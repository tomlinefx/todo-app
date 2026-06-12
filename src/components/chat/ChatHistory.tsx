import { useEffect, useRef } from 'react'
import type { Message } from '../../types/diagnosis'
import ChatMessage from './ChatMessage'

interface ChatHistoryProps {
  messages: Message[]
}

export default function ChatHistory({ messages }: ChatHistoryProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <section
      aria-label="チャット履歴"
      className="flex-1 overflow-y-auto p-4 min-h-64 max-h-[60vh]"
    >
      {messages.length === 0 && (
        <p className="text-center text-gray-400 mt-8">
          「診断開始」を押してセッションを始めてください
        </p>
      )}
      {messages.map(message => (
        <ChatMessage key={message.id} message={message} />
      ))}
      <div ref={bottomRef} />
    </section>
  )
}
