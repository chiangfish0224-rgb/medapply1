import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  FileText,
} from 'lucide-react';
import {
  ApplicationType,
  InstitutionCategory,
} from '../data/nantouChecklistData';
import {
  CheckedStateMap,
  getCategoryProgress,
  getItemProgress,
  getOverallProgress,
} from '../utils/progress';

interface HomeOverviewProps {
  categories: InstitutionCategory[];
  checkedMap: CheckedStateMap;
  onSelectCategory: (categoryId: InstitutionCategory['id']) => void;
  onSelectItem: (
    categoryId: InstitutionCategory['id'],
    itemId: string,
    applicationType: ApplicationType,
  ) => void;
  onGoToChecklist: () => void;
  onGoToForm: () => void;
}

export function HomeOverview({
  categories,
  checkedMap,
  onSelectCategory,
  onSelectItem,
  onGoToChecklist,
  onGoToForm,
}: HomeOverviewProps) {
  const overall = getOverallProgress(categories, checkedMap);

  return (
    <div className="space-y-10">
      {/* Overall Progress Banner */}
      <section
        aria-labelledby="overall-progress-heading"
        className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-teal-800">
              <a
                href="https://www.ntshb.gov.tw/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline decoration-teal-700/40 underline-offset-4 hover:text-teal-900"
              >
                南投縣政府衛生局公開申辦基準（ntshb.gov.tw）
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span>對照衛生福利部醫療機構設置標準及相關醫事人員法規</span>
            </div>
            <h1
              id="overall-progress-heading"
              className="text-balance text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
            >
              醫療與醫事機構申辦進度總覽
            </h1>
            <p className="text-base leading-relaxed text-slate-600">
              涵蓋醫院、診所、醫事機構及護理之家（護理機構）之「開業、變更、歇業」申請檢核，提供法規條文對照，以及導引填寫申請表匯出
              A4 可列印 PDF。
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 sm:items-end">
            <div className="flex items-baseline gap-3">
              <span className="font-tabular text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                {overall.percentage}%
              </span>
              <span className="font-tabular text-base font-medium text-slate-600">
                {overall.completed} / {overall.total} 項條件
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onGoToChecklist}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-teal-700 px-5 py-2.5 text-base font-semibold text-white transition-colors duration-150 hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                前往申辦項目檢核
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onGoToForm}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-base font-semibold text-slate-800 transition-colors duration-150 hover:border-teal-700 hover:bg-teal-50 hover:text-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                填寫申請表並匯出 PDF
              </button>
            </div>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="mt-6 space-y-2">
          <div
            role="progressbar"
            aria-valuenow={overall.percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="整體申辦準備完成進度"
            className="h-3 w-full overflow-hidden rounded-full bg-slate-100"
          >
            <div
              className={`h-full rounded-full transition-all duration-200 ${
                overall.isComplete ? 'bg-emerald-600' : 'bg-teal-700'
              }`}
              style={{ width: `${overall.percentage}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-base text-slate-600">
            <span>
              已完成申辦項目：
              <strong className="font-tabular font-semibold text-slate-900">
                {overall.completedItems} / {overall.totalItems} 項
              </strong>
            </span>
            {overall.isComplete ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                全部檢核項目已達成，可前往填寫並匯出申請表 PDF
              </span>
            ) : (
              <span className="text-slate-500">
                點擊下方任一機構類別或申辦項目（含開業／變更／歇業）即可進入檢核
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Category Progress Cards Grid */}
      <section aria-labelledby="categories-heading" className="space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="categories-heading"
            className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
          >
            各醫療與醫事機構類別進度
          </h2>
          <p className="text-base text-slate-600">
            每類皆含開業、變更、歇業三種申辦階段
          </p>
        </div>

        {categories.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
            <p className="text-base font-medium text-slate-700">
              目前尚無此類別的申辦項目資料
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {categories.map((category) => {
              const catStats = getCategoryProgress(category, checkedMap);

              return (
                <article
                  key={category.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors duration-150 hover:border-slate-300"
                >
                  <div>
                    {/* Category Header */}
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-xl font-bold leading-snug text-slate-900">
                          {category.name}
                        </h3>
                        {catStats.isComplete && (
                          <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-semibold text-emerald-700">
                            <CheckCircle2
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                            已完成
                          </span>
                        )}
                      </div>

                      {category.subTypes && category.subTypes.length > 0 && (
                        <p className="text-sm font-medium text-teal-800">
                          {category.subTypes.join(' · ')}
                        </p>
                      )}

                      <p className="text-base leading-relaxed text-slate-600">
                        {category.description}
                      </p>
                    </div>

                    {/* Category Progress Summary */}
                    <div className="mt-5 space-y-2">
                      <div className="flex items-baseline justify-between text-base">
                        <span className="font-tabular font-semibold text-slate-900">
                          {catStats.percentage}%
                        </span>
                        <span className="font-tabular text-slate-600">
                          {catStats.completed} / {catStats.total} 項條件
                        </span>
                      </div>
                      <div
                        role="progressbar"
                        aria-valuenow={catStats.percentage}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${category.shortName}準備進度`}
                        className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
                      >
                        <div
                          className={`h-full rounded-full transition-all duration-200 ${
                            catStats.isComplete
                              ? 'bg-emerald-600'
                              : 'bg-teal-700'
                          }`}
                          style={{ width: `${catStats.percentage}%` }}
                        />
                      </div>
                    </div>

                    {/* Application Items List inside Category Card */}
                    <div className="mt-5 border-t border-slate-200 pt-2">
                      {category.items.length === 0 ? (
                        <p className="py-4 text-base text-slate-500">
                          目前尚無此類別的申辦項目資料
                        </p>
                      ) : (
                        <ul className="divide-y divide-slate-100">
                          {category.items.map((item) => {
                            const itemStats = getItemProgress(item, checkedMap);
                            return (
                              <li key={item.id}>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onSelectItem(
                                      category.id,
                                      item.id,
                                      item.applicationType,
                                    )
                                  }
                                  className="group flex min-h-[48px] w-full items-center justify-between gap-3 py-2.5 text-left transition-colors duration-150 hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                                >
                                  <span className="flex min-w-0 items-center gap-2 text-base font-medium text-slate-800 group-hover:text-teal-800">
                                    {itemStats.isComplete && (
                                      <CheckCircle2
                                        className="h-4 w-4 shrink-0 text-emerald-600"
                                        aria-hidden="true"
                                      />
                                    )}
                                    <span className="shrink-0 font-semibold text-teal-800">
                                      [{item.applicationType}]
                                    </span>
                                    <span className="truncate">{item.title}</span>
                                  </span>

                                  <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
                                    <span
                                      className={`font-tabular text-base ${
                                        itemStats.isComplete
                                          ? 'font-semibold text-emerald-700'
                                          : 'text-slate-500'
                                      }`}
                                    >
                                      {itemStats.completed}/{itemStats.total}
                                    </span>
                                    <ChevronRight
                                      className="h-4 w-4 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-teal-700"
                                      aria-hidden="true"
                                    />
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  </div>

                  {/* Card Footer Action */}
                  <div className="mt-6 border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={() => onSelectCategory(category.id)}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-base font-semibold text-slate-900 transition-colors duration-150 hover:border-teal-700 hover:bg-teal-50 hover:text-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                    >
                      前往檢核{category.shortName}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
