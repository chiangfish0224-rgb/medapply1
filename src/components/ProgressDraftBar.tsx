import { ChangeEvent, useRef } from 'react';
import {
  CheckCircle2,
  Download,
  Save,
  Upload,
} from 'lucide-react';
import { formatSavedTimestamp } from '../utils/progress';

interface ProgressDraftBarProps {
  lastSavedAt: string | null;
  draftFeedback: { type: 'success' | 'error'; message: string } | null;
  hasAnyProgress: boolean;
  onSaveDraft: () => void;
  onExportDraft: () => void;
  onImportDraftFile: (file: File) => void;
  onDismissFeedback?: () => void;
  compact?: boolean;
}

export function ProgressDraftBar({
  lastSavedAt,
  draftFeedback,
  hasAnyProgress,
  onSaveDraft,
  onExportDraft,
  onImportDraftFile,
  onDismissFeedback,
  compact = false,
}: ProgressDraftBarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImportDraftFile(file);
    }
    event.target.value = '';
  };

  return (
    <section
      aria-label="進度暫存與匯出入管理"
      className={`rounded-xl border border-slate-200 bg-white ${
        compact ? 'p-4 sm:p-5' : 'p-5 sm:p-6'
      }`}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="text-lg font-bold text-slate-900">進度暫存</h2>
            <span className="font-tabular text-sm font-medium text-slate-600">
              上次暫存時間：{formatSavedTimestamp(lastSavedAt)}
            </span>
          </div>
          <p className="text-base text-slate-600">
            勾選檢核項目與申請表內容會暫存於目前瀏覽器；點擊「立即暫存進度」可留存最新時間點，或匯出暫存檔供跨裝置接續使用。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onSaveDraft}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-teal-700 px-4 py-2 text-base font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            立即暫存進度
          </button>

          <button
            type="button"
            onClick={onExportDraft}
            disabled={!hasAnyProgress && !lastSavedAt}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-base font-medium text-slate-800 transition-colors hover:border-teal-700 hover:bg-teal-50 hover:text-teal-900 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            匯出暫存檔
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="sr-only"
            aria-label="選擇暫存進度 JSON 檔案"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-base font-medium text-slate-800 transition-colors hover:border-teal-700 hover:bg-teal-50 hover:text-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            載入暫存檔
          </button>
        </div>
      </div>

      {draftFeedback && (
        <div
          role="status"
          className={`mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-4 py-3 text-base font-medium ${
            draftFeedback.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-900'
              : 'border-emerald-200 bg-emerald-50 text-emerald-950'
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2
              className={`h-5 w-5 shrink-0 ${
                draftFeedback.type === 'error'
                  ? 'text-red-700'
                  : 'text-emerald-700'
              }`}
              aria-hidden="true"
            />
            <span>{draftFeedback.message}</span>
          </div>
          {onDismissFeedback && (
            <button
              type="button"
              onClick={onDismissFeedback}
              className="min-h-[36px] rounded px-2.5 py-1 text-sm font-semibold underline-offset-2 hover:underline"
            >
              關閉
            </button>
          )}
        </div>
      )}
    </section>
  );
}
