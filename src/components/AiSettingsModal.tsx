import { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  RotateCcw,
  ShieldCheck,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import {
  AiServerStatus,
  DEFAULT_AI_MODEL,
  testAiConnection,
} from '../utils/aiSettings';

interface AiSettingsModalProps {
  isOpen: boolean;
  apiKey: string;
  model: string;
  serverStatus: AiServerStatus;
  onClose: () => void;
  onSaveSettings: (nextKey: string, nextModel: string) => void;
  onClearApiKey: () => void;
}

export function AiSettingsModal({
  isOpen,
  apiKey,
  model,
  serverStatus,
  onClose,
  onSaveSettings,
  onClearApiKey,
}: AiSettingsModalProps) {
  const [draftKey, setDraftKey] = useState(apiKey);
  const [draftModel, setDraftModel] = useState(model || DEFAULT_AI_MODEL);
  const [showKey, setShowKey] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  if (!isOpen) return null;

  const handleSave = () => {
    const cleanModel = draftModel.trim() || DEFAULT_AI_MODEL;
    onSaveSettings(draftKey.trim(), cleanModel);
    setDraftModel(cleanModel);
    setFeedback({
      type: 'success',
      message: draftKey.trim()
        ? '已將金鑰與模型設定儲存於目前瀏覽器本機。'
        : '已更新模型設定（目前未儲存個人金鑰）。',
    });
  };

  const handleTest = async () => {
    const cleanKey = draftKey.trim();
    const cleanModel = draftModel.trim() || DEFAULT_AI_MODEL;
    onSaveSettings(cleanKey, cleanModel);
    setDraftModel(cleanModel);
    setIsTesting(true);
    setFeedback(null);

    const result = await testAiConnection(cleanKey, cleanModel);
    setIsTesting(false);
    setFeedback({
      type: result.ok ? 'success' : 'error',
      message: result.message,
    });
  };

  const handleClear = () => {
    setDraftKey('');
    onClearApiKey();
    setFeedback({
      type: 'success',
      message: '已清除瀏覽器中保存的個人 Gemini API Key。',
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-settings-title"
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        {/* 標題列 */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="space-y-1">
            <h2
              id="ai-settings-title"
              className="flex items-center gap-2 text-xl font-bold text-slate-900"
            >
              <KeyRound className="h-5 w-5 text-teal-700" aria-hidden="true" />
              AI 設定
            </h2>
            <p className="text-base text-slate-600">
              設定 Gemini API Key 與呼叫模型，所有 AI 呼叫皆由後端代理執行。
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="關閉 AI 設定"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* 金鑰輸入欄位 */}
          <div className="space-y-2">
            <label
              htmlFor="user-gemini-key-input"
              className="block text-base font-semibold text-slate-900"
            >
              Gemini API Key
            </label>

            <div className="flex items-center gap-2">
              <input
                id="user-gemini-key-input"
                type={showKey ? 'text' : 'password'}
                value={draftKey}
                onChange={(e) => setDraftKey(e.target.value)}
                autoComplete="off"
                placeholder="請貼上您的 Gemini API Key（預設遮蔽顯示）"
                className="min-h-[44px] flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? '隱藏金鑰' : '顯示金鑰'}
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-medium text-slate-700 hover:bg-slate-50"
              >
                {showKey ? (
                  <>
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                    <span>隱藏</span>
                  </>
                ) : (
                  <>
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    <span>顯示</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-base text-slate-600">
              金鑰可到{' '}
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-teal-800 underline decoration-teal-700/40 underline-offset-4 hover:text-teal-950"
              >
                Google AI Studio
              </a>{' '}
              申請。
            </p>
          </div>

          {/* 模型名稱欄位 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="gemini-model-input"
                className="block text-base font-semibold text-slate-900"
              >
                Gemini 模型名稱
              </label>
              <button
                type="button"
                onClick={() => setDraftModel(DEFAULT_AI_MODEL)}
                className="inline-flex min-h-[36px] items-center gap-1 rounded px-2 text-sm font-medium text-teal-800 hover:bg-teal-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                回復預設（{DEFAULT_AI_MODEL}）
              </button>
            </div>

            <input
              id="gemini-model-input"
              type="text"
              value={draftModel}
              onChange={(e) => setDraftModel(e.target.value)}
              placeholder={DEFAULT_AI_MODEL}
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
            />

            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-600">
              <span>常用模型快選：</span>
              {(['gemini-3.5-flash-lite', 'gemini-4-hydrogen', 'gemini-2.5-flash'] as const).map(
                (preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDraftModel(preset)}
                    className={`min-h-[32px] rounded border px-2.5 py-1 font-mono text-xs transition-colors ${
                      draftModel === preset
                        ? 'border-teal-700 bg-teal-50 font-semibold text-teal-900'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {preset}
                  </button>
                ),
              )}
            </div>
          </div>

          {/* 安全與伺服器備援說明 */}
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-base text-slate-700">
            <p className="flex items-start gap-2 font-medium text-slate-900">
              <ShieldCheck
                className="mt-0.5 h-5 w-5 shrink-0 text-teal-700"
                aria-hidden="true"
              />
              <span>金鑰安全與隱私保護</span>
            </p>
            <ul className="list-disc space-y-1 pl-6 text-sm leading-relaxed text-slate-600">
              <li>
                您的 API Key 僅保存於目前瀏覽器的 localStorage，送出問答時透過
                X-User-Gemini-Key 標頭傳給本系統後端單次使用。
              </li>
              <li>
                後端絕不會將您的金鑰寫入資料庫、日誌紀錄或匯出的進度暫存檔。
              </li>
              <li>
                後端環境變數（GEMINI_API_KEY）目前狀態：
                <strong className="text-slate-800">
                  {serverStatus.hasServerKey
                    ? '已設定（未輸入自訂金鑰時可作為備援）'
                    : '未設定（需輸入個人金鑰才能呼叫 AI）'}
                </strong>
              </li>
            </ul>
          </div>

          {/* 測試或操作結果回饋 */}
          {feedback && (
            <div
              role="status"
              className={`flex items-start gap-2 rounded-lg border px-4 py-3 text-base font-medium ${
                feedback.type === 'error'
                  ? 'border-red-200 bg-red-50 text-red-900'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-950'
              }`}
            >
              <CheckCircle2
                className={`mt-0.5 h-5 w-5 shrink-0 ${
                  feedback.type === 'error'
                    ? 'text-red-700'
                    : 'text-emerald-700'
                }`}
                aria-hidden="true"
              />
              <span>{feedback.message}</span>
            </div>
          )}

          {/* 底部操作按鈕 */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-base font-medium text-slate-700 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-800"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              清除金鑰
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleTest}
                disabled={isTesting}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border border-teal-700 bg-teal-50 px-4 py-2 text-base font-semibold text-teal-900 transition-colors hover:bg-teal-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Zap className="h-4 w-4" aria-hidden="true" />
                {isTesting ? '連線測試中…' : '測試連線'}
              </button>

              <button
                type="button"
                onClick={handleSave}
                className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-lg bg-teal-700 px-5 py-2 text-base font-semibold text-white transition-colors hover:bg-teal-800"
              >
                儲存設定
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
