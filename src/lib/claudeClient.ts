// SECURITY NOTE: VITE_ANTHROPIC_API_KEY は VITE_ プレフィックスにより
// ビルド時にバンドルに埋め込まれブラウザに公開される。
// タスク指示書の明示要件（order.md:29）に従いフロントエンド直接利用で実装している。
import Anthropic from '@anthropic-ai/sdk'
import type { Message } from '../types/diagnosis'

const DIAGNOSIS_SYSTEM_PROMPT = `あなたは自己探求のインタビュアーです。ユーザーが自分の本質・価値観・思考パターンを深く理解できるよう、grill-me スタイルで深掘り質問をしてください。

ルール：
- 1回のターンで質問は必ず1つだけ
- 表面的な答えには「なぜそう思うのですか？」「具体的にはどんな状況でしたか？」と掘り下げる
- 抽象的な答えを受け入れず、具体的なエピソードや経験を引き出す
- セッションを自分から終了しない（ユーザーが「診断を終える」を選ぶまで継続）
- 最初のメッセージは「あなたを動かす価値観は何ですか？」のように、本質を問う質問から始める`

const SUMMARY_SYSTEM_PROMPT = `あなたは心理分析の専門家です。提供された対話記録を分析し、ユーザーの本質・価値観・思考パターンをまとめた診断レポートを生成してください。

レポートの形式：
- ユーザーの中核的な価値観（3〜5個）
- 特徴的な思考パターン
- 強みと成長の可能性
- 総評

日本語で、具体的かつ洞察に富んだ分析を提供してください。`

function buildApiKey(): string {
  const key = import.meta.env.VITE_ANTHROPIC_API_KEY
  if (!key) {
    throw new Error('VITE_ANTHROPIC_API_KEY is not set')
  }
  return key
}

function buildClient(): Anthropic {
  return new Anthropic({ apiKey: buildApiKey(), dangerouslyAllowBrowser: true })
}

function extractTextFromResponse(response: Anthropic.Message): string {
  const textBlock = response.content.find(block => block.type === 'text')
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('Unexpected response format from Claude API')
  }
  return textBlock.text
}

function toApiMessages(history: Message[], userMessage: string): Array<{ role: 'user' | 'assistant'; content: string }> {
  const historyMessages = history.map(m => ({
    role: m.role,
    content: m.content,
  }))
  return [...historyMessages, { role: 'user' as const, content: userMessage }]
}

export async function sendMessage(history: Message[], userMessage: string): Promise<string> {
  const client = buildClient()

  const messages = userMessage
    ? toApiMessages(history, userMessage)
    : [{ role: 'user' as const, content: '診断を開始してください。最初の質問をしてください。' }]

  const response = await client.messages.create({
    model: 'claude-opus-4-5',
    max_tokens: 1024,
    system: DIAGNOSIS_SYSTEM_PROMPT,
    messages,
  })

  return extractTextFromResponse(response)
}

export async function generateDiagnosisSummary(messages: Message[]): Promise<string> {
  const client = buildClient()

  const dialogueText = messages
    .map(m => `${m.role === 'user' ? 'ユーザー' : 'AI'}: ${m.content}`)
    .join('\n\n')

  const response = await client.messages.create({
    model: 'claude-opus-4-5',
    max_tokens: 2048,
    system: SUMMARY_SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `以下の対話記録を分析して診断レポートを生成してください。\n\n${dialogueText}`,
      },
    ],
  })

  return extractTextFromResponse(response)
}
