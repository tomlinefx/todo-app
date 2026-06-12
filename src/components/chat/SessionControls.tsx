import type { SessionStatus } from '../../types/diagnosis'

interface SessionControlsProps {
  sessionStatus: SessionStatus
  onStart: () => void
  onEnd: () => void
  isLoading: boolean
}

export default function SessionControls({
  sessionStatus,
  onStart,
  onEnd,
  isLoading,
}: SessionControlsProps) {
  if (sessionStatus === 'idle') {
    return (
      <div className="p-4 flex justify-center">
        <button
          type="button"
          onClick={onStart}
          className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
        >
          診断開始
        </button>
      </div>
    )
  }

  if (sessionStatus === 'active') {
    return (
      <div className="p-4 flex justify-center">
        <button
          type="button"
          onClick={onEnd}
          disabled={isLoading}
          className="px-6 py-3 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          診断を終える
        </button>
      </div>
    )
  }

  return null
}
