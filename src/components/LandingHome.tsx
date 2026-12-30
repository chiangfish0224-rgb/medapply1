import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileText,
  HeartHandshake,
  MessageSquareText,
  Microscope,
  Stethoscope,
} from 'lucide-react';
import { InstitutionCategory } from '../data/nantouChecklistData';
import {
  CheckedStateMap,
  getCategoryProgress,
} from '../utils/progress';
import {
  LandingSearchBar,
  SearchNavigationPayload,
} from './LandingSearchBar';

interface LandingHomeProps {
  categories: InstitutionCategory[];
  checkedMap: CheckedStateMap;
  lastCategoryId?: InstitutionCategory['id'];
  onSelectCategory: (categoryId: InstitutionCategory['id']) => void;
  onSearchNavigate: (payload: SearchNavigationPayload) => void;
  onGoToQa: () => void;
  onGoToForm: () => void;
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
  allied: '醫檢 · 放射 · 驗光 · 物治 · 職治 · 語言 · 聽力 · 牙技 · 鑲牙 · 居家呼吸照護所',
  nursing: '一般護理之家 · 產後護理之家 · 居家護理所',
};

// 首頁主標題下方醒目顯示之「申辦流程」五大階段（對齊南投縣政府衛生局為民服務手冊 v4 第 6 頁流程圖）
const APPLICATION_PROCESS_STAGES = [
  {
    title: '申辦前準備',
    detail: '加入所屬公會取得證明，備妥申請書、自評表及建物、租約等佐證文件',
    tag: null,
  },
  {
    title: '提出申請與收件',
    detail: '機構案洽醫政科收件；醫事人員案至 1 樓單一窗口臨櫃（或線上）辦理',
    tag: null,
  },
  {
    title: '書面審查與實地會勘',
    detail: '書面審查、資格／積分核算，並排定會勘（基本設施、消防、逃生、市招）',
    tag: '不齊限期補正／不合格改善複查',
  },
  {
    title: '核定與系統登錄',
    detail: '局內審查程序、登錄衛生福利部醫事管理系統、製作證照與核定公文',
    tag: null,
  },
  {
    title: '繳費領證與結案',
    detail: '先繳費再領照（機構通知至單一窗口、人員當日核發），結案發文並副知',
    tag: null,
  },
] as const;

export function LandingHome({
  categories,
  checkedMap,
  lastCategoryId,
  onSelectCategory,
  onSearchNavigate,
  onGoToQa,
  onGoToForm,
}: LandingHomeProps) {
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

        {/* Google 風格打字與語音搜尋框（位於「申辦流程」上方） */}
        <LandingSearchBar onSelectResult={onSearchNavigate} />

        {/* 醒目配色之「申辦流程」五大階段導覽（對齊為民服務手冊 v4 第 6 頁） */}
        <div
          aria-labelledby="landing-process-heading"
          className="mt-7 rounded-xl border-2 border-amber-400 bg-amber-50/90 p-4 text-left sm:p-5"
        >
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-600 px-3 py-1 text-base font-bold text-white">
                <ClipboardList className="h-4 w-4" aria-hidden="true" />
                <span id="landing-process-heading">申辦流程</span>
              </span>
              <span className="text-base font-semibold text-amber-950">
                醫療・醫事機構及人員申辦五大階段
              </span>
            </div>
            <a
              href="/assets/aistudio/_____________________________v4_40e8ee68.pdf#page=6"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm font-medium text-amber-900 underline decoration-amber-700/40 underline-offset-2 hover:text-amber-950"
            >
              對照手冊第 6 頁流程圖
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <ol className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {APPLICATION_PROCESS_STAGES.map((stage, idx) => (
              <li
                key={stage.title}
                className="flex flex-col gap-2 rounded-lg border border-amber-300 bg-white px-3.5 py-3.5"
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-tabular inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-amber-600 text-sm font-bold text-white">
                    {idx + 1}
                  </span>
                  <span className="text-base font-bold leading-snug text-slate-900">
                    {stage.title}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-slate-700">
                  {stage.detail}
                </p>
                {stage.tag && (
                  <p className="mt-auto rounded border border-amber-300 bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-950">
                    {stage.tag}
                  </p>
                )}
              </li>
            ))}
          </ol>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 border-t border-amber-200/90 pt-3 text-xs leading-relaxed text-amber-950 sm:text-sm">
            <span>
              <strong>規費參考：</strong>
              診所／醫事機構 1,000 元、醫院 1,500–2,000 元（依一般病床數）、執業執照 300 元／人、停／復／歇業免費
            </span>
            <span>
              <strong>受理窗口：</strong>
              醫政科（總機 049-2222473）｜1 樓單一窗口（南投市復興路 6 號）
            </span>
          </div>
        </div>

        {/* 依南投縣政府衛生局為民服務手冊 v4 新增：申辦前必做 3 件事 */}
        <div
          aria-labelledby="pre-apply-heading"
          className="mt-5 rounded-xl border border-teal-200 bg-teal-50/60 p-4 text-left sm:p-5"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2
              id="pre-apply-heading"
              className="text-base font-bold text-teal-950 sm:text-lg"
            >
              申辦前必做 3 件事（避免退件或延誤開業時程）
            </h2>
            <a
              href="/assets/aistudio/_____________________________v4_40e8ee68.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm font-medium text-teal-800 underline decoration-teal-700/40 underline-offset-2 hover:text-teal-950"
            >
              為民服務手冊 v4 PDF
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <ol className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <li className="rounded-lg border border-teal-200 bg-white p-3.5">
              <div className="flex items-start gap-2.5">
                <span className="font-tabular inline-flex h-6 w-6 shrink-0 items-center justify-center rounded bg-teal-700 text-sm font-bold text-white">
                  1
                </span>
                <div className="space-y-1 text-sm leading-relaxed text-slate-700">
                  <p className="font-bold text-slate-900">確認機構名稱不重複</p>
                  <p>
                    新設立或更名前，請先至{' '}
                    <a
                      href="https://ma.mohw.gov.tw/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 font-medium text-teal-800 underline decoration-teal-700/40 underline-offset-2 hover:text-teal-950"
                    >
                      衛福部醫事機構查詢系統
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>{' '}
                    確認名稱未與本縣現有同類機構重複。
                  </p>
                </div>
              </div>
            </li>

            <li className="rounded-lg border border-teal-200 bg-white p-3.5">
              <div className="flex items-start gap-2.5">
                <span className="font-tabular inline-flex h-6 w-6 shrink-0 items-center justify-center rounded bg-teal-700 text-sm font-bold text-white">
                  2
                </span>
                <div className="space-y-1 text-sm leading-relaxed text-slate-700">
                  <p className="font-bold text-slate-900">確認建物合法用途</p>
                  <p>
                    遞交前先洽「南投縣政府建設處使用管理科」確認用途是否為{' '}
                    <strong>F1</strong>（醫院／護理機構≥500㎡）、
                    <strong>G3</strong>（診所／醫事機構）、
                    <strong>G2</strong>（居家護理所）、
                    <strong>H1</strong>（護理機構&lt;500㎡）或免變更使用執照規定。
                  </p>
                </div>
              </div>
            </li>

            <li className="rounded-lg border border-teal-200 bg-white p-3.5">
              <div className="flex items-start gap-2.5">
                <span className="font-tabular inline-flex h-6 w-6 shrink-0 items-center justify-center rounded bg-teal-700 text-sm font-bold text-white">
                  3
                </span>
                <div className="space-y-1 text-sm leading-relaxed text-slate-700">
                  <p className="font-bold text-slate-900">加入所屬醫事公會</p>
                  <p>
                    負責人及所屬醫事人員辦理開業、遷址、停復歇業、執業更新等，皆須先向所屬公會辦理入會或異動登記取得證明後再送衛生局。
                  </p>
                </div>
              </div>
            </li>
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
        <div className="mt-7 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-6">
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
      </section>
    </div>
  );
}
