import { useDiagnosisSession } from './hooks/useDiagnosisSession'
import ChatHistory from './components/chat/ChatHistory'
import ChatInput from './components/chat/ChatInput'
import SessionControls from './components/chat/SessionControls'
import ExportControls from './components/ExportControls'

export default function App() {
  const {
    messages,
    sessionStatus,
    isLoading,
    summary,
    sessionStartedAt,
    startSession,
    sendUserMessage,
    endSession,
  } = useDiagnosisSession()

  return (
    <main className="min-h-screen bg-white flex flex-col max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-center py-6 border-b border-gray-200">
        自己診断
      </h1>
      <ChatHistory messages={messages} />
      {sessionStatus === 'active' && (
        <ChatInput onSend={sendUserMessage} disabled={isLoading} />
      )}
      <SessionControls
        sessionStatus={sessionStatus}
        onStart={startSession}
        onEnd={endSession}
        isLoading={isLoading}
      />
      {sessionStatus === 'completed' && summary !== null && sessionStartedAt !== null && (
        <ExportControls
          messages={messages}
          summary={summary}
          sessionDate={sessionStartedAt}
        />
      )}
    </main>
  )
}
