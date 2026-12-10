import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileText,
  HeartHandshake,
  LayoutGrid,
  MessageSquareText,
  Microscope,
  Stethoscope,
} from 'lucide-react';
import { InstitutionCategory } from '../data/nantouChecklistData';
import {
  CheckedStateMap,
  getCategoryProgress,
  getOverallProgress,
} from '../utils/progress';
import { ProgressDraftBar } from './ProgressDraftBar';

interface LandingHomeProps {
  categories: InstitutionCategory[];
  checkedMap: CheckedStateMap;
  lastSavedAt: string | null;
  draftFeedback: { type: 'success' | 'error'; message: string } | null;
  hasAnyProgress: boolean;
  lastCategoryId?: InstitutionCategory['id'];
  onSelectCategory: (categoryId: InstitutionCategory['id']) => void;
  onGoToOverview: () => void;
  onGoToQa: () => void;
  onGoToForm: () => void;
  onSaveDraft: () => void;
  onExportDraft: () => void;
  onImportDraftFile: (file: File) => void;
  onDismissDraftFeedback: () => void;
}

const CATEGORY_ICON_MAP = {
  hospital: Building2,
  clinic: Stethoscope,
  allied: Microscope,
  nursing: HeartHandshake,
} as const;

const CATEGORY_BUTTON_LABEL_MAP: Record<InstitutionCategory['id'], string> = {
  hospital: '醫院',
  clinic: '診所',
  allied: '醫事機構',
  nursing: '護理之家',
};

const CATEGORY_SUBTITLE_MAP: Record<InstitutionCategory['id'], string> = {
  hospital: '綜合醫院 · 專科醫院 · 精神科醫院',
  clinic: '西醫診所 · 牙醫診所 · 中醫診所',
  allied: '醫檢 · 放射 · 驗光 · 物理／職能治療所',
  nursing: '一般護理之家 · 產後護理之家 · 居家護理所',
};

// 首頁主標題下方醒目顯示之「申辦流程」七步驟
const APPLICATION_PROCESS_STEPS = [
  '申請文件整理及確認',
  '至衛生局送件',
  '衛生局指本文件檢核',
  '約定現勘日期',
  '現勘',
  '機管審核',
  '發給開業執照及繳納規費',
] as const;

export function LandingHome({
  categories,
  checkedMap,
  lastSavedAt,
  draftFeedback,
  hasAnyProgress,
  lastCategoryId,
  onSelectCategory,
  onGoToOverview,
  onGoToQa,
  onGoToForm,
  onSaveDraft,
  onExportDraft,
  onImportDraftFile,
  onDismissDraftFeedback,
}: LandingHomeProps) {
  const overall = getOverallProgress(categories, checkedMap);
  const lastCategoryLabel = lastCategoryId
    ? CATEGORY_BUTTON_LABEL_MAP[lastCategoryId]
    : null;

  return (
    <div className="space-y-8">
      {/* Main Title + 4 Direct Category Buttons */}
      <section
        aria-labelledby="landing-main-title"
        className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10"
      >
        <div className="mx-auto max-w-3xl text-center">
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm font-medium text-teal-800">
            <a
              href="https://www.ntshb.gov.tw/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 underline decoration-teal-700/40 underline-offset-4 hover:text-teal-900"
            >
              南投縣政府衛生局（ntshb.gov.tw）
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>衛生福利部醫療機構設置標準檢核</span>
          </div>

          <h1
            id="landing-main-title"
            className="mt-4 text-balance text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
          >
            智慧醫療機構申辦準備檢核系統
          </h1>

          <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg">
            請直接選擇您的機構類別，立即進入「開業、變更、歇業」準備進度檢核與自評作業，並可隨時暫存進度或匯出可列印申請書
            PDF。
          </p>
        </div>

        {/* 醒目配色之「申辦流程」七步驟導覽 */}
        <div
          aria-labelledby="landing-process-heading"
          className="mt-7 rounded-xl border-2 border-amber-400 bg-amber-50/90 p-4 text-left sm:p-5"
        >
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-600 px-3 py-1 text-base font-bold text-white">
                <ClipboardList className="h-4 w-4" aria-hidden="true" />
                <span id="landing-process-heading">申辦流程</span>
              </span>
              <span className="text-base font-semibold text-amber-950">
                機構設立開業標準作業七步驟
              </span>
            </div>
          </div>

          <ol className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-7">
            {APPLICATION_PROCESS_STEPS.map((stepLabel, idx) => (
              <li
                key={stepLabel}
                className="flex items-start gap-2.5 rounded-lg border border-amber-300 bg-white px-3 py-3 lg:flex-col lg:items-start lg:gap-2"
              >
                <span className="font-tabular inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-amber-600 text-sm font-bold text-white">
                  {idx + 1}
                </span>
                <span className="text-base font-semibold leading-snug text-slate-900">
                  {stepLabel}
                </span>
              </li>
            ))}
          </ol>
        </div>

        {/* Four Primary Category Link Buttons */}
        <div
          aria-label="機構類別進度檢核入口"
          className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {categories.map((category) => {
            const Icon = CATEGORY_ICON_MAP[category.id];
            const stats = getCategoryProgress(category, checkedMap);
            const buttonTitle =
              CATEGORY_BUTTON_LABEL_MAP[category.id] ?? category.shortName;
            const subtitle =
              CATEGORY_SUBTITLE_MAP[category.id] ??
              category.subTypes?.join(' · ') ??
              '';

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategory(category.id)}
                className="group flex min-h-[168px] flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-5 text-left transition-all duration-150 hover:border-teal-700 hover:bg-teal-50/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-white text-teal-800 transition-colors group-hover:border-teal-200 group-hover:bg-teal-700 group-hover:text-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>

                    <span className="font-tabular text-sm font-semibold text-slate-700">
                      {stats.isComplete ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <CheckCircle2
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                          已完成
                        </span>
                      ) : (
                        <span>{stats.percentage}%</span>
                      )}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h2 className="text-xl font-bold tracking-tight text-slate-900 group-hover:text-teal-900">
                      {buttonTitle}
                    </h2>
                    <p className="text-sm leading-relaxed text-slate-600">
                      {subtitle}
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-2.5 pt-2">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        stats.isComplete ? 'bg-emerald-600' : 'bg-teal-700'
                      }`}
                      style={{ width: `${stats.percentage}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-sm font-semibold text-teal-800">
                    <span className="font-tabular text-slate-600">
                      {stats.completed} / {stats.total} 項條件
                    </span>
                    <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      進度檢核
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Quick Utility Links below the 4 buttons */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
          <div className="text-base text-slate-700">
            整體進度：
            <strong className="font-tabular font-bold text-slate-900">
              {overall.percentage}%
            </strong>
            <span className="font-tabular ml-2 text-slate-600">
              （{overall.completed} / {overall.total} 項檢核條件）
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {lastCategoryId && lastCategoryLabel && (
              <button
                type="button"
                onClick={() => onSelectCategory(lastCategoryId)}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-teal-700 bg-teal-50 px-4 py-2 text-base font-semibold text-teal-900 transition-colors hover:bg-teal-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                接續上次「{lastCategoryLabel}」檢核
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={onGoToOverview}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-base font-medium text-slate-800 transition-colors hover:border-teal-700 hover:bg-teal-50 hover:text-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              檢視全部進度總覽
            </button>

            <button
              type="button"
              onClick={onGoToQa}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-base font-medium text-slate-800 transition-colors hover:border-teal-700 hover:bg-teal-50 hover:text-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <MessageSquareText className="h-4 w-4" aria-hidden="true" />
              申辦問答（公開須知）
            </button>

            <button
              type="button"
              onClick={onGoToForm}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-base font-medium text-slate-800 transition-colors hover:border-teal-700 hover:bg-teal-50 hover:text-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              申請表填寫與匯出 PDF
            </button>
          </div>
        </div>
      </section>

      {/* Progress Temporary Save Section */}
      <ProgressDraftBar
        lastSavedAt={lastSavedAt}
        draftFeedback={draftFeedback}
        hasAnyProgress={hasAnyProgress}
        onSaveDraft={onSaveDraft}
        onExportDraft={onExportDraft}
        onImportDraftFile={onImportDraftFile}
        onDismissFeedback={onDismissDraftFeedback}
      />
    </div>
  );
}
