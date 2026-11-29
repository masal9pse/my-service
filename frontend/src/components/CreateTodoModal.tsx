import { useState } from 'react'
import { X, Plus, Loader2, AlertCircle, Edit3, Eye, Sparkles, User } from 'lucide-react'
import { MarkdownViewer } from './MarkdownViewer'

interface CreateTodoModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (description: string) => Promise<void>
  goalTitle: string
  goalNickname: string
}

export function CreateTodoModal({
  isOpen,
  onClose,
  onSubmit,
  goalTitle,
  goalNickname,
}: CreateTodoModalProps) {
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tab, setTab] = useState<'edit' | 'preview'>('edit')

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!description.trim()) return

    setSubmitting(true)
    setError(null)
    try {
      await onSubmit(description.trim())
      setDescription('')
      setTab('edit')
      onClose()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Todoの作成に失敗しました')
    } finally {
      setSubmitting(false)
    }
  }

  const handleClose = () => {
    if (submitting) return
    setError(null)
    onClose()
  }

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in"
      onClick={handleClose}
    >
      <div 
        className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-zinc-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* モーダルヘッダー */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-800/80 bg-zinc-950/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-100 flex items-center gap-2">
                <span>新しい頑張りを記録</span>
              </h2>
              <div className="flex items-center gap-2 mt-0.5 text-xs text-zinc-400">
                <span className="inline-flex items-center gap-1 text-cyan-300 font-medium bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-800/40">
                  <User className="w-3 h-3 text-cyan-400" />
                  {goalNickname}
                </span>
                <span className="truncate max-w-[280px] sm:max-w-md text-zinc-400">
                  {goalTitle}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={handleClose}
            disabled={submitting}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* エラーメッセージ */}
        {error && (
          <div className="mx-5 mt-4 p-3 rounded-xl bg-red-950/40 border border-red-800/60 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {/* フォーム本体 */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col p-5 overflow-hidden">
          {/* タブ切り替え（編集 / プレビュー） */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-lg border border-zinc-800">
              <button
                type="button"
                onClick={() => setTab('edit')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition ${
                  tab === 'edit'
                    ? 'bg-zinc-800 text-cyan-300 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>入力</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('preview')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition ${
                  tab === 'preview'
                    ? 'bg-zinc-800 text-cyan-300 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>プレビュー</span>
              </button>
            </div>

            <span className="text-[11px] text-zinc-500 font-mono hidden sm:inline">
              Markdown対応 (見出し、リスト、太字、コードなど)
            </span>
          </div>

          {/* テキストエリア / プレビュー領域 */}
          <div className="flex-1 min-h-[260px] overflow-y-auto mb-4">
            {tab === 'edit' ? (
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="今日やったこと、学んだこと、進捗などを自由に記録...&#10;&#10;例:&#10;## 今日の進捗&#10;- Reactのコンポーネント設計を改善した&#10;- ドキュメントの修正&#10;&#10;```ts&#10;const isDone = true;&#10;```"
                disabled={submitting}
                className="w-full h-full min-h-[260px] p-4 rounded-xl bg-zinc-950/80 border border-zinc-800 focus:border-cyan-500/60 focus:outline-none focus:ring-1 focus:ring-cyan-500/40 text-xs sm:text-sm text-zinc-100 placeholder:text-zinc-600 transition resize-none font-mono leading-relaxed"
                autoFocus
              />
            ) : (
              <div className="h-full min-h-[260px] rounded-xl border border-zinc-800 bg-[#0d1117] p-4 overflow-y-auto">
                <MarkdownViewer
                  content={description.trim() ? description : '*(プレビューする内容がありません)*'}
                />
              </div>
            )}
          </div>

          {/* モーダルフッター */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-800/80">
            <button
              type="button"
              onClick={handleClose}
              disabled={submitting}
              className="px-4 py-2.5 rounded-xl text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition"
            >
              キャンセル
            </button>
            <button
              type="submit"
              disabled={submitting || !description.trim()}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition flex items-center gap-1.5 disabled:opacity-50 shadow-md shadow-cyan-950/50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>記録中...</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>追加する</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
