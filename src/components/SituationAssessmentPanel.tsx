import { FormEvent, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  KeyRound,
  RotateCcw,
  Send,
  ShieldAlert,
} from 'lucide-react';
import {
  AiServerStatus,
  ApplicabilityStatus,
  SituationAssessmentItem,
  SituationConditionPayload,
  assessSituationConditions,
} from '../utils/aiSettings';

export interface ConfirmedApplicabilityEntry {
  status: ApplicabilityStatus;
  reason: string;
}

export type ApplicabilityMap = Record<string, ConfirmedApplicabilityEntry>;

interface SituationAssessmentPanelProps {
  categoryName: string;
  conditions: SituationConditionPayload[];
  apiKey: string;
  model: string;
  serverStatus: AiServerStatus;
  confirmedCount: number;
  onApplyConfirmed: (entries: Record<string, ConfirmedApplicabilityEntry>) => void;
  onClearConfirmed: () => void;
  onOpenAiSettings: () => void;
}

interface DraftRowState {
  condition: SituationConditionPayload;
  aiStatus: ApplicabilityStatus;
  selectedStatus: ApplicabilityStatus;
  reason: string;
  checkedForApply: boolean;
  applied: boolean;
}

const SAMPLE_SITUATIONS: string[] = [
  '擬於草屯鎮承租約 30 平方公尺一樓店面新設立獨立驗光所，目前有 1 位具備 3 年執業經驗的驗光師，未設置住院病床。',
  '現有診所因租約到期擬遷移至同鄉鎮新址並擴增診間面積，負責醫師與診療科別均不變，想了解需要補辦哪些項目。',
];

function getStatusBadgeClass(status: ApplicabilityStatus): string {
  if (status === '適用') {
    return 'border-emerald-300 bg-emerald-50 text-emerald-900';
  }
  if (status === '不適用') {
    return 'border-slate-300 bg-slate-100 text-slate-700';
  }
  return 'border-amber-300 bg-amber-50 text-amber-900';
}

export function SituationAssessmentPanel({
  categoryName,
  conditions,
  apiKey,
  model,
  serverStatus,
  confirmedCount,
  onApplyConfirmed,
  onClearConfirmed,
  onOpenAiSettings,
}: SituationAssessmentPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  // 情況描述僅保留於當次操作記憶體中，絕不寫入 localStorage 或傳送至不相關紀錄
  const [situationInput, setSituationInput] = useState('');
  const [isAssessing, setIsAssessing] = useState(false);
  const [errorReason, setErrorReason] = useState<string | null>(null);
  const [draftSummary, setDraftSummary] = useState<string | null>(null);
  const [draftModelUsed, setDraftModelUsed] = useState<string | null>(null);
  const [draftRows, setDraftRows] = useState<DraftRowState[]>([]);
  const [applyFeedback, setApplyFeedback] = useState<string | null>(null);

  const hasEffectiveKey =
    Boolean(apiKey.trim()) || Boolean(serverStatus.hasServerKey);
  const targetConditions = conditions.slice(0, 35);

  const handleSubmitAssessment = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = situationInput.trim();
    if (!trimmed || isAssessing || targetConditions.length === 0) return;

    setApplyFeedback(null);
    setErrorReason(null);

    if (!hasEffectiveKey) {
      setDraftSummary(null);
      setDraftRows([]);
      setErrorReason(
        '尚未設定金鑰：請點擊「開啟 AI 設定」輸入您的 Gemini API Key；未設定金鑰時您仍可正常使用下方示範檢核清單逐條勾選。',
      );
      return;
    }

    setIsAssessing(true);
    const result = await assessSituationConditions({
      apiKey,
      model,
      categoryName,
      situationDescription: trimmed,
      conditions: targetConditions,
    });
    setIsAssessing(false);

    if (!result.ok || !result.assessments) {
      setDraftSummary(null);
      setDraftRows([]);
      setErrorReason(
        result.message || '情況判斷呼叫失敗，請檢查「AI 設定」或稍後再試。',
      );
      return;
    }

    const condMap = new Map(targetConditions.map((c) => [c.conditionId, c]));
    const rows: DraftRowState[] = result.assessments
      .map((item: SituationAssessmentItem) => {
        const cond = condMap.get(item.conditionId);
        if (!cond) return null;
        return {
          condition: cond,
          aiStatus: item.status,
          selectedStatus: item.status,
          reason: item.reason,
          checkedForApply: false,
          applied: false,
        };
      })
      .filter((row): row is DraftRowState => row !== null);

    setDraftSummary(result.summary || null);
    setDraftModelUsed(result.model || model);
    setDraftRows(rows);
  };

  const handleToggleRowCheck = (conditionId: string) => {
    setDraftRows((prev) =>
      prev.map((row) =>
        row.condition.conditionId === conditionId
          ? { ...row, checkedForApply: !row.checkedForApply }
          : row,
      ),
    );
  };

  const handleChangeRowStatus = (
    conditionId: string,
    nextStatus: ApplicabilityStatus,
  ) => {
    setDraftRows((prev) =>
      prev.map((row) =>
        row.condition.conditionId === conditionId
          ? { ...row, selectedStatus: nextStatus, checkedForApply: true }
          : row,
      ),
    );
  };

  const handleSelectAllRows = (checked: boolean) => {
    setDraftRows((prev) =>
      prev.map((row) => ({ ...row, checkedForApply: checked })),
    );
  };

  const handleApplySelected = () => {
    const selected = draftRows.filter((row) => row.checkedForApply);
    if (selected.length === 0) return;

    const payload: Record<string, ConfirmedApplicabilityEntry> = {};
    const appliedIds = new Set<string>();
    for (const row of selected) {
      payload[row.condition.conditionId] = {
        status: row.selectedStatus,
        reason: row.reason,
      };
      appliedIds.add(row.condition.conditionId);
    }

    onApplyConfirmed(payload);
    setDraftRows((prev) =>
      prev.map((row) =>
        appliedIds.has(row.condition.conditionId)
          ? { ...row, applied: true }
          : row,
      ),
    );
    setApplyFeedback(
      `已將您確認的 ${selected.length} 條適用性標記套用至下方檢核清單（未更動您已勾選的完成狀態）。`,
    );
  };

  const handleApplySingleRow = (row: DraftRowState) => {
    onApplyConfirmed({
      [row.condition.conditionId]: {
        status: row.selectedStatus,
        reason: row.reason,
      },
    });
    setDraftRows((prev) =>
      prev.map((r) =>
        r.condition.conditionId === row.condition.conditionId
          ? { ...r, checkedForApply: true, applied: true }
          : r,
      ),
    );
    setApplyFeedback(
      `已確認並套用「${row.condition.itemTitle}」該條條件標記（${row.selectedStatus}）。`,
    );
  };

  const handleClearTransient = () => {
    setSituationInput('');
    setErrorReason(null);
    setDraftSummary(null);
    setDraftModelUsed(null);
    setDraftRows([]);
    setApplyFeedback(null);
  };

  const selectedCount = draftRows.filter((r) => r.checkedForApply).length;
  const countApplicable = draftRows.filter(
    (r) => r.aiStatus === '適用',
  ).length;
  const countNotApplicable = draftRows.filter(
    (r) => r.aiStatus === '不適用',
  ).length;
  const countUncertain = draftRows.filter(
    (r) => r.aiStatus === '不確定',
  ).length;

  return (
    <section
      aria-labelledby="situation-assess-heading"
      className="rounded-xl border border-slate-200 bg-white"
    >
      {/* 可收合標題列 */}
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={() => setIsExpanded((prev) => !prev)}
        className="flex min-h-[64px] w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-slate-50/70 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-700"
      >
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <ClipboardList
              className="h-5 w-5 shrink-0 text-teal-700"
              aria-hidden="true"
            />
            <h2
              id="situation-assess-heading"
              className="text-lg font-bold text-slate-900 sm:text-xl"
            >
              AI 情況判斷輔助（評估目前類別條件適用性）
            </h2>
            {confirmedCount > 0 && (
              <span className="font-tabular rounded border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-sm font-semibold text-teal-900">
                已套用 {confirmedCount} 條確認標記
              </span>
            )}
          </div>
          <p className="text-base text-slate-600">
            以一段去識別文字描述您的機構狀況，AI 將逐條標註現有檢核條件為「適用／不適用／不確定」並附理由，經您逐條確認後才套用。
          </p>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-base font-semibold text-teal-800">
          <span>{isExpanded ? '收合輔助面板' : '展開情況判斷'}</span>
          {isExpanded ? (
            <ChevronUp className="h-5 w-5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-5 w-5" aria-hidden="true" />
          )}
        </span>
      </button>

      {isExpanded && (
        <div className="space-y-5 border-t border-slate-200 bg-slate-50/40 p-6">
          {!hasEffectiveKey && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-base text-amber-950">
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
                  aria-hidden="true"
                />
                <span>
                  尚未設定 Gemini API Key，請先設定金鑰以啟用情況判斷（下方檢核清單仍可隨時手動使用）。
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenAiSettings}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg bg-amber-800 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-900"
              >
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                開啟 AI 設定
              </button>
            </div>
          )}

          {/* 範例試填 */}
          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-700">
              去識別描述範例（點擊可帶入輸入框）：
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SAMPLE_SITUATIONS.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSituationInput(sample)}
                  className="min-h-[44px] rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-left text-sm text-slate-700 transition-colors hover:border-teal-700 hover:bg-teal-50/50 hover:text-slate-900"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmitAssessment} className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label
                htmlFor="situation-description-input"
                className="text-base font-semibold text-slate-900"
              >
                請描述您的籌備或異動情況（評估範圍：{categoryName}・共{' '}
                <span className="font-tabular">{targetConditions.length}</span>{' '}
                條既有條件）
              </label>
              <span className="text-sm text-slate-500">
                模型：{model}
              </span>
            </div>

            <textarea
              id="situation-description-input"
              rows={3}
              value={situationInput}
              onChange={(e) => setSituationInput(e.target.value)}
              placeholder="請使用去識別方式說明機構類型、目前階段（開業／變更／歇業）、場所坪數或人力情況等，勿填寫真實姓名、身分證字號或電話。"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-600">
                隱私與安全說明：您的描述僅於當次請求送交模型比對，不會儲存於本機或伺服器，且模型不可新增或刪除既有檢核條件。
              </p>

              <div className="flex flex-wrap items-center gap-2">
                {confirmedCount > 0 && (
                  <button
                    type="button"
                    onClick={onClearConfirmed}
                    className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    清除已套用標記
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleClearTransient}
                  disabled={!situationInput && draftRows.length === 0 && !errorReason}
                  className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  清除本次描述
                </button>

                <button
                  type="submit"
                  disabled={
                    isAssessing ||
                    !situationInput.trim() ||
                    targetConditions.length === 0
                  }
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-teal-700 px-5 py-2 text-base font-semibold text-white transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {isAssessing ? '正在分析適用條件…' : '分析適用條件'}
                </button>
              </div>
            </div>
          </form>

          {/* 錯誤提示（無金鑰／金鑰無效／配額不足等） */}
          {errorReason && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-base text-red-900"
            >
              <span>{errorReason}</span>
              <button
                type="button"
                onClick={onOpenAiSettings}
                className="min-h-[40px] rounded-lg border border-red-300 bg-white px-3.5 py-1.5 text-sm font-semibold text-red-800 hover:bg-red-100"
              >
                開啟 AI 設定
              </button>
            </div>
          )}

          {/* 套用完成回饋 */}
          {applyFeedback && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-base font-medium text-emerald-950"
            >
              <CheckCircle2
                className="h-5 w-5 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <span>{applyFeedback}</span>
            </div>
          )}

          {/* AI 判斷草稿結果列表（須由民眾逐條確認後才套用） */}
          {draftRows.length > 0 && (
            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded border border-amber-300 bg-amber-50 px-2.5 py-1 text-sm font-semibold text-amber-950">
                      <ShieldAlert
                        className="h-4 w-4 text-amber-700"
                        aria-hidden="true"
                      />
                      AI 草稿，須人工確認
                    </span>
                    {draftModelUsed && (
                      <span className="text-sm text-slate-500">
                        模型：{draftModelUsed}
                      </span>
                    )}
                  </div>
                  {draftSummary && (
                    <p className="text-base leading-relaxed text-slate-800">
                      {draftSummary}
                    </p>
                  )}
                </div>

                <div className="font-tabular flex flex-wrap items-center gap-3 text-sm font-semibold">
                  <span className="text-emerald-800">
                    適用 {countApplicable} 項
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-600">
                    不適用 {countNotApplicable} 項
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="text-amber-800">
                    不確定 {countUncertain} 項
                  </span>
                </div>
              </div>

              {/* 批次選擇與確認套用列 */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectAllRows(true)}
                    className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
                  >
                    全選草稿項目
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectAllRows(false)}
                    className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
                  >
                    取消全選
                  </button>
                </div>

                <button
                  type="button"
                  disabled={selectedCount === 0}
                  onClick={handleApplySelected}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-teal-700 px-4 py-2 text-base font-semibold text-white transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span className="font-tabular">
                    確認並套用已選標記（{selectedCount} 條）
                  </span>
                </button>
              </div>

              {/* 逐條判斷列表 */}
              <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200">
                {draftRows.map((row) => (
                  <li
                    key={row.condition.conditionId}
                    className={`p-4 transition-colors ${
                      row.applied ? 'bg-teal-50/30' : 'bg-white'
                    }`}
                  >
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                      <label className="flex min-h-[44px] flex-1 cursor-pointer items-start gap-3">
                        <span className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
                          <input
                            type="checkbox"
                            checked={row.checkedForApply}
                            onChange={() =>
                              handleToggleRowCheck(row.condition.conditionId)
                            }
                            className="peer sr-only"
                          />
                          <span
                            aria-hidden="true"
                            className={`flex h-5 w-5 items-center justify-center rounded border transition-colors ${
                              row.checkedForApply
                                ? 'border-teal-700 bg-teal-700 text-white'
                                : 'border-slate-400 bg-white text-transparent'
                            }`}
                          >
                            <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                          </span>
                        </span>

                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-teal-800">
                              [{row.condition.applicationType}] {row.condition.itemTitle}
                            </span>
                            <span
                              className={`rounded border px-2 py-0.5 text-xs font-semibold ${getStatusBadgeClass(
                                row.aiStatus,
                              )}`}
                            >
                              AI 建議：{row.aiStatus}
                            </span>
                            {row.applied && (
                              <span className="text-xs font-semibold text-emerald-700">
                                已確認套用
                              </span>
                            )}
                          </div>

                          <p className="text-base font-medium text-slate-900">
                            {row.condition.label}
                          </p>
                          <p className="text-sm leading-relaxed text-slate-600">
                            判斷理由：{row.reason}
                          </p>
                        </div>
                      </label>

                      <div className="flex shrink-0 flex-wrap items-center gap-2 pl-8 lg:pl-0">
                        <label className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700">
                          <span>人工確認：</span>
                          <select
                            value={row.selectedStatus}
                            onChange={(e) =>
                              handleChangeRowStatus(
                                row.condition.conditionId,
                                e.target.value as ApplicabilityStatus,
                              )
                            }
                            className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-sm font-semibold text-slate-900 focus:border-teal-700 focus:outline-none"
                          >
                            <option value="適用">適用</option>
                            <option value="不適用">不適用</option>
                            <option value="不確定">不確定</option>
                          </select>
                        </label>

                        <button
                          type="button"
                          onClick={() => handleApplySingleRow(row)}
                          className="min-h-[40px] whitespace-nowrap rounded-lg border border-teal-700 bg-white px-3 py-1.5 text-sm font-semibold text-teal-900 transition-colors hover:bg-teal-50"
                        >
                          套用此條
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
