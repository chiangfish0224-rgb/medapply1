import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  ExternalLink,
  FileEdit,
  FileText,
  ListChecks,
  RotateCcw,
  Scale,
} from 'lucide-react';
import {
  APPLICATION_TYPES,
  ApplicationType,
  ChecklistCondition,
  InstitutionCategory,
  resolveLegalLinks,
} from '../data/nantouChecklistData';
import {
  CheckedStateMap,
  getCategoryProgress,
  getItemProgress,
} from '../utils/progress';
import {
  AiServerStatus,
  ApplicabilityStatus,
  SituationConditionPayload,
} from '../utils/aiSettings';
import {
  ApplicabilityMap,
  ConfirmedApplicabilityEntry,
  SituationAssessmentPanel,
} from './SituationAssessmentPanel';

type StatusFilter = 'all' | 'pending' | 'completed';
type AppTypeFilter = 'all' | ApplicationType;

export interface GuidedFormLaunchPayload {
  categoryId: InstitutionCategory['id'];
  applicationType: ApplicationType;
  itemId: string;
  itemTitle: string;
  conditionId: string;
  targetPurpose: '新設立開業登記' | '登記事項變更' | '歇業申請';
  subType?: string;
}

interface ChecklistWorkspaceProps {
  categories: InstitutionCategory[];
  selectedCategoryId: InstitutionCategory['id'];
  selectedAppType: AppTypeFilter;
  selectedAlliedSubType: string;
  expandedItemIds: Record<string, boolean>;
  checkedMap: CheckedStateMap;
  returnedFromFormNotice: string | null;
  onDismissNotice: () => void;
  onSelectCategory: (categoryId: InstitutionCategory['id']) => void;
  onSelectAppType: (appType: AppTypeFilter) => void;
  onSelectAlliedSubType: (subType: string) => void;
  onToggleExpandItem: (itemId: string) => void;
  onToggleCondition: (conditionId: string) => void;
  onToggleAllSubConditions: (
    parentCondition: ChecklistCondition,
    checked: boolean,
  ) => void;
  onClearItem: (conditionIds: string[]) => void;
  onOpenFormForCategory: (categoryId: InstitutionCategory['id']) => void;
  onLaunchGuidedForm: (payload: GuidedFormLaunchPayload) => void;
  // 第二版「情況判斷（LLM）」所需 AI 設定與人工確認後之適用性標記狀態
  apiKey: string;
  model: string;
  serverStatus: AiServerStatus;
  applicabilityMap: ApplicabilityMap;
  onApplyConfirmedAssessments: (
    entries: Record<string, ConfirmedApplicabilityEntry>,
  ) => void;
  onClearConfirmedAssessments: () => void;
  onOpenAiSettings: () => void;
}

function getConfirmedBadgeStyle(status: ApplicabilityStatus): string {
  if (status === '適用') {
    return 'border-emerald-300 bg-emerald-50 text-emerald-900';
  }
  if (status === '不適用') {
    return 'border-slate-300 bg-slate-100 text-slate-700';
  }
  return 'border-amber-300 bg-amber-50 text-amber-900';
}

export function ChecklistWorkspace({
  categories,
  selectedCategoryId,
  selectedAppType,
  selectedAlliedSubType,
  expandedItemIds,
  checkedMap,
  returnedFromFormNotice,
  onDismissNotice,
  onSelectCategory,
  onSelectAppType,
  onSelectAlliedSubType,
  onToggleExpandItem,
  onToggleCondition,
  onToggleAllSubConditions,
  onClearItem,
  onOpenFormForCategory,
  onLaunchGuidedForm,
  apiKey,
  model,
  serverStatus,
  applicabilityMap,
  onApplyConfirmedAssessments,
  onClearConfirmedAssessments,
  onOpenAiSettings,
}: ChecklistWorkspaceProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [onlyConfirmedApplicable, setOnlyConfirmedApplicable] = useState(false);
  // 預設將診所開業第 2 條「診所設立（變更）申請自評表」次級檢核向下展開，亦可手動收合
  const [expandedSubConditionIds, setExpandedSubConditionIds] = useState<
    Record<string, boolean>
  >({
    'clinic-open-2': true,
  });

  const handleToggleSubExpand = (conditionId: string) => {
    setExpandedSubConditionIds((prev) => ({
      ...prev,
      [conditionId]: !prev[conditionId],
    }));
  };

  const activeCategory =
    categories.find((cat) => cat.id === selectedCategoryId) ?? categories[0];

  const showAlliedSubFilter = activeCategory?.id === 'allied';
  // 醫事機構細分僅呈現 10 類機構，不顯示「全部醫事機構」與「共通項目」，共通項目直接納入各機構顯示
  const alliedSubOptions =
    activeCategory?.id === 'allied' && activeCategory.subTypes?.length
      ? activeCategory.subTypes
      : [
          '醫事檢驗所',
          '醫事放射所',
          '驗光所',
          '物理治療所',
          '職能治療所',
          '語言治療所',
          '聽力所',
          '牙體技術所',
          '鑲牙所',
          '居家呼吸照護所',
        ];
  const effectiveAlliedSubType = alliedSubOptions.includes(selectedAlliedSubType)
    ? selectedAlliedSubType
    : alliedSubOptions[0];

  const matchesAlliedSubType = (subType?: string) =>
    !showAlliedSubFilter ||
    subType === effectiveAlliedSubType ||
    subType === '共通項目';

  // 醫事機構檢核畫面右上角統計對應目前所選單一機構（含其專屬項目與共通項目）
  const categoryStats = activeCategory
    ? showAlliedSubFilter
      ? getCategoryProgress(
          {
            ...activeCategory,
            items: activeCategory.items.filter((item) =>
              matchesAlliedSubType(item.subType),
            ),
          },
          checkedMap,
        )
      : getCategoryProgress(activeCategory, checkedMap)
    : { completed: 0, total: 0, percentage: 0, isComplete: false };

  // 依據目前選擇的機構類別、細分類別與階段篩選組裝既有條件清單，供「情況判斷」送交後端比對（不增刪既有條件）
  const assessmentScopeItems = activeCategory
    ? activeCategory.items.filter((item) => {
        if (
          selectedAppType !== 'all' &&
          item.applicationType !== selectedAppType
        ) {
          return false;
        }
        if (!matchesAlliedSubType(item.subType)) {
          return false;
        }
        return true;
      })
    : [];

  const assessmentConditions: SituationConditionPayload[] =
    assessmentScopeItems.flatMap((item) =>
      item.conditions.map((cond) => ({
        conditionId: cond.id,
        itemTitle: item.title,
        applicationType: item.applicationType,
        label: cond.label,
        legalBasis: cond.legalBasis,
      })),
    );

  const categoryConditionIds = new Set(
    activeCategory?.items.flatMap((item) => item.conditions.map((c) => c.id)) ??
      [],
  );
  const confirmedInCategoryCount = Array.from(categoryConditionIds).filter(
    (id) => Boolean(applicabilityMap[id]),
  ).length;

  const APP_TYPE_ORDER: Record<ApplicationType, number> = {
    開業: 0,
    變更: 1,
    歇業: 2,
  };

  const visibleItems = activeCategory
    ? activeCategory.items
        .filter((item) => {
          if (
            selectedAppType !== 'all' &&
            item.applicationType !== selectedAppType
          ) {
            return false;
          }
          if (!matchesAlliedSubType(item.subType)) {
            return false;
          }
          if (
            onlyConfirmedApplicable &&
            !item.conditions.some(
              (cond) => applicabilityMap[cond.id]?.status === '適用',
            )
          ) {
            return false;
          }
          if (statusFilter === 'all') return true;
          const itemStats = getItemProgress(item, checkedMap);
          if (statusFilter === 'completed') return itemStats.isComplete;
          return !itemStats.isComplete;
        })
        .sort(
          (a, b) =>
            APP_TYPE_ORDER[a.applicationType] -
            APP_TYPE_ORDER[b.applicationType],
        )
    : [];

  const handleConditionFormAction = (
    itemId: string,
    itemTitle: string,
    applicationType: ApplicationType,
    subType: string | undefined,
    condition: ChecklistCondition,
  ) => {
    const defaultPurpose =
      applicationType === '變更'
        ? '登記事項變更'
        : applicationType === '歇業'
          ? '歇業申請'
          : '新設立開業登記';

    onLaunchGuidedForm({
      categoryId: activeCategory.id,
      applicationType,
      itemId,
      itemTitle,
      conditionId: condition.id,
      targetPurpose: condition.targetPurpose ?? defaultPurpose,
      subType,
    });
  };

  return (
    <div className="space-y-8">
      {/* Return-from-form Confirmation Notice */}
      {returnedFromFormNotice && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-base text-emerald-950"
        >
          <div className="flex items-center gap-2.5 font-medium">
            <CheckCircle2
              className="h-5 w-5 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <span>{returnedFromFormNotice}</span>
          </div>
          <button
            type="button"
            onClick={onDismissNotice}
            className="min-h-[44px] rounded-lg px-3 py-1.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-100"
          >
            關閉提示
          </button>
        </div>
      )}

      {/* Category & Application Type Selector Header */}
      <section
        aria-labelledby="checklist-category-heading"
        className="rounded-xl border border-slate-200 bg-white p-6"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-teal-800">
              {activeCategory?.authority ?? '南投縣政府衛生局醫政科'}
            </p>
            <h1
              id="checklist-category-heading"
              className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
            >
              申辦項目檢核清單
            </h1>
            <p className="text-base text-slate-600">
              先選擇機構類別與申辦階段（開業／變更／歇業），遇到「提具申請書」步驟可直接跳轉填表，完成後自動返回接續檢核。
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 md:items-end">
            <div className="text-left md:text-right">
              <div className="font-tabular text-2xl font-bold text-slate-900">
                {categoryStats.percentage}%
              </div>
              <div className="font-tabular text-base text-slate-600">
                {categoryStats.completed} / {categoryStats.total} 項條件已達成
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeCategory && (
                <button
                  type="button"
                  onClick={() => onOpenFormForCategory(activeCategory.id)}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-teal-700 bg-teal-50 px-4 py-2 text-base font-semibold text-teal-900 transition-colors hover:bg-teal-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                >
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  填寫「{activeCategory.shortName}」申請表
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="醫療與醫事機構類別"
          className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-5"
        >
          {categories.map((category) => {
            const stats = getCategoryProgress(category, checkedMap);
            const isSelected = category.id === activeCategory?.id;

            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  onSelectCategory(category.id);
                  setStatusFilter('all');
                  setOnlyConfirmedApplicable(false);
                }}
                className={`inline-flex min-h-[44px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg border px-4 py-2 text-base font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                  isSelected
                    ? 'border-teal-700 bg-teal-700 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span>{category.name}</span>
                <span
                  className={`font-tabular text-sm ${
                    isSelected ? 'text-teal-100' : 'text-slate-500'
                  }`}
                >
                  {stats.completed}/{stats.total}
                </span>
              </button>
            );
          })}
        </div>

        {/* Application Type Tabs: 開業 / 變更 / 歇業 */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
          <span className="mr-1 text-base font-medium text-slate-700">
            申辦階段：
          </span>
          {(['all', ...APPLICATION_TYPES] as const).map((typeKey) => {
            const active = selectedAppType === typeKey;
            const label =
              typeKey === 'all'
                ? '全部階段'
                : typeKey === '歇業'
                  ? '停／復／歇業'
                  : `${typeKey}申請`;
            return (
              <button
                key={typeKey}
                type="button"
                onClick={() => onSelectAppType(typeKey)}
                className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-lg border px-4 py-2 text-base font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                  active
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Allied Health Institution Sub-Type Selector */}
        {showAlliedSubFilter && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
            <span className="mr-1 text-base font-medium text-slate-700">
              醫事機構細分：
            </span>
            {alliedSubOptions.map((sub) => {
              const active = effectiveAlliedSubType === sub;
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => onSelectAlliedSubType(sub)}
                  className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-lg border px-3.5 py-2 text-base font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                    active
                      ? 'border-teal-800 bg-teal-50 text-teal-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {sub}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* 第二版「情況判斷（LLM）」輔助面板：輸入去識別情境、逐條人工確認後才套用標記 */}
      {activeCategory && (
        <SituationAssessmentPanel
          categoryName={`${activeCategory.name}${
            showAlliedSubFilter ? `・${effectiveAlliedSubType}` : ''
          }${selectedAppType !== 'all' ? `・${selectedAppType}申請` : ''}`}
          conditions={assessmentConditions}
          apiKey={apiKey}
          model={model}
          serverStatus={serverStatus}
          confirmedCount={confirmedInCategoryCount}
          onApplyConfirmed={onApplyConfirmedAssessments}
          onClearConfirmed={onClearConfirmedAssessments}
          onOpenAiSettings={onOpenAiSettings}
        />
      )}

      {/* Filter & Status Bar */}
      {activeCategory && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5">
            <h2 className="text-xl font-bold text-slate-900">
              {activeCategory.name}
              {showAlliedSubFilter ? `・${effectiveAlliedSubType}` : ''}
              {selectedAppType !== 'all' ? `・${selectedAppType}申請` : ''}
            </h2>
            <p className="text-base text-slate-600">
              {showAlliedSubFilter
                ? `已自動納入「${effectiveAlliedSubType}」專屬標準與醫事機構共通申請項目，可直接逐項檢核。`
                : activeCategory.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {confirmedInCategoryCount > 0 && (
              <button
                type="button"
                aria-pressed={onlyConfirmedApplicable}
                onClick={() => setOnlyConfirmedApplicable((prev) => !prev)}
                className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                  onlyConfirmedApplicable
                    ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {onlyConfirmedApplicable ? '顯示全部項目' : '僅看已確認「適用」項目'}
              </button>
            )}

            <div
              aria-label="項目狀態篩選"
              className="inline-flex shrink-0 items-center rounded-lg border border-slate-200 bg-slate-100 p-1"
            >
              {(
                [
                  { key: 'all', label: '全部項目' },
                  { key: 'pending', label: '尚未完成' },
                  { key: 'completed', label: '已完成' },
                ] as const
              ).map((tab) => {
                const active = statusFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setStatusFilter(tab.key)}
                    className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-md px-3.5 py-2 text-base font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Application Items Accordion List */}
      <section aria-label="申辦項目列表" className="space-y-4">
        {!activeCategory || visibleItems.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-lg font-semibold text-slate-800">
              目前尚無此類別的申辦項目資料
            </p>
            <p className="mt-2 text-base text-slate-600">
              {statusFilter !== 'all' ||
              selectedAppType !== 'all' ||
              onlyConfirmedApplicable
                ? '目前篩選條件下沒有相符的申辦項目，您可以重設篩選檢視全部項目。'
                : '此機構類別目前未設定公開示範項目。'}
            </p>
            {(statusFilter !== 'all' ||
              selectedAppType !== 'all' ||
              onlyConfirmedApplicable) && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all');
                  setOnlyConfirmedApplicable(false);
                  onSelectAppType('all');
                }}
                className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2 text-base font-medium text-slate-800 transition-colors hover:bg-slate-50"
              >
                顯示全部項目
              </button>
            )}
          </div>
        ) : (
          visibleItems.map((item) => {
            const isExpanded = Boolean(expandedItemIds[item.id]);
            const itemStats = getItemProgress(item, checkedMap);
            // 清除整項勾選時，一併清除主條件與其所有次級檢核 ID
            const conditionIds = item.conditions.flatMap((c) => [
              c.id,
              ...(c.subConditions?.map((sub) => sub.id) ?? []),
            ]);

            return (
              <article
                key={item.id}
                id={`item-${item.id}`}
                className="scroll-mt-24 overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                {/* Accordion Header */}
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={`panel-${item.id}`}
                  onClick={() => onToggleExpandItem(item.id)}
                  className="flex min-h-[72px] w-full items-start justify-between gap-4 px-6 py-5 text-left transition-colors duration-150 hover:bg-slate-50/70 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-700"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-base font-bold text-teal-800">
                        [{item.applicationType}]
                      </span>
                      <h3 className="text-lg font-bold text-slate-900 sm:text-xl">
                        {item.title}
                      </h3>
                      {item.subType && (
                        <span className="text-sm font-medium text-slate-500">
                          ·{' '}
                          {showAlliedSubFilter && item.subType === '共通項目'
                            ? `${effectiveAlliedSubType}（共通適用）`
                            : item.subType}
                        </span>
                      )}
                      {itemStats.isComplete && (
                        <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-sm font-semibold text-emerald-800">
                          <CheckCircle2
                            className="h-4 w-4 text-emerald-700"
                            aria-hidden="true"
                          />
                          已完成
                        </span>
                      )}
                    </div>
                    <p className="text-base leading-relaxed text-slate-600">
                      {item.summary}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-medium text-slate-500">
                      {item.checklistFormName && (
                        <span className="flex items-center gap-1.5 text-teal-800">
                          <ClipboardCheck
                            className="h-4 w-4 shrink-0"
                            aria-hidden="true"
                          />
                          <span>對應自評／查核表：{item.checklistFormName}</span>
                        </span>
                      )}
                      <span className="flex items-center gap-1.5">
                        <Scale className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>法規依據：{item.legalSummary}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-4 pt-1">
                    <span
                      className={`font-tabular whitespace-nowrap text-base font-semibold ${
                        itemStats.isComplete
                          ? 'text-emerald-700'
                          : 'text-slate-700'
                      }`}
                    >
                      {itemStats.completed} / {itemStats.total} 已達成
                    </span>
                    {isExpanded ? (
                      <ChevronUp
                        className="h-5 w-5 text-slate-500"
                        aria-hidden="true"
                      />
                    ) : (
                      <ChevronDown
                        className="h-5 w-5 text-slate-500"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </button>

                {/* Accordion Panel */}
                {isExpanded && (
                  <div
                    id={`panel-${item.id}`}
                    className="border-t border-slate-200 bg-slate-50/40 px-6 py-5"
                  >
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-base text-slate-600">
                        參考來源：{item.reference}
                      </p>

                      <button
                        type="button"
                        onClick={() => onClearItem(conditionIds)}
                        disabled={itemStats.completed === 0}
                        className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-base font-medium text-slate-700 transition-colors duration-150 hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                      >
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        清除本項勾選
                      </button>
                    </div>

                    <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
                      {item.conditions.map((condition, index) => {
                        const isChecked = Boolean(checkedMap[condition.id]);
                        const confirmed = applicabilityMap[condition.id];
                        const subConditions = condition.subConditions ?? [];
                        const hasSubConditions = subConditions.length > 0;
                        const subCompleted = subConditions.filter((sub) =>
                          Boolean(checkedMap[sub.id]),
                        ).length;
                        const isSubExpanded = Boolean(
                          expandedSubConditionIds[condition.id],
                        );

                        return (
                          <li
                            key={condition.id}
                            className={`transition-colors duration-150 ${
                              isChecked ? 'bg-emerald-50/35' : ''
                            }`}
                          >
                            <div className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-start sm:justify-between">
                              <label className="flex min-h-[48px] flex-1 cursor-pointer items-start gap-4 focus-within:outline-none">
                                <span className="relative mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center">
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={() =>
                                      onToggleCondition(condition.id)
                                    }
                                    className="peer sr-only"
                                  />
                                  <span
                                    aria-hidden="true"
                                    className={`flex h-6 w-6 items-center justify-center rounded-md border transition-colors duration-150 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-700 ${
                                      isChecked
                                        ? 'border-emerald-600 bg-emerald-600 text-white'
                                        : 'border-slate-400 bg-white text-transparent'
                                    }`}
                                  >
                                    <Check className="h-4 w-4 stroke-[2.5]" />
                                  </span>
                                </span>

                                <span className="min-w-0 flex-1 space-y-1.5">
                                  <span className="flex flex-wrap items-baseline gap-2">
                                    <span
                                      className={`text-base font-medium leading-relaxed ${
                                        isChecked
                                          ? 'text-slate-500 line-through'
                                          : 'text-slate-900'
                                      }`}
                                    >
                                      {index + 1}. {condition.label}
                                    </span>
                                    {confirmed && (
                                      <span
                                        className={`shrink-0 whitespace-nowrap rounded border px-2 py-0.5 text-xs font-semibold ${getConfirmedBadgeStyle(
                                          confirmed.status,
                                        )}`}
                                      >
                                        已確認：{confirmed.status}
                                      </span>
                                    )}
                                    {isChecked && (
                                      <span className="shrink-0 whitespace-nowrap text-sm font-semibold text-emerald-700">
                                        已達成
                                      </span>
                                    )}
                                  </span>

                                  {(condition.legalBasis ||
                                    condition.note ||
                                    confirmed) && (
                                    <span className="block space-y-1 text-base leading-relaxed text-slate-600">
                                      {condition.legalBasis && (() => {
                                        const links = resolveLegalLinks(
                                          condition.legalBasis,
                                          condition.legalLinks,
                                        );
                                        return (
                                          <span className="block space-y-1 text-slate-700">
                                            <span className="block">
                                              <strong className="font-semibold text-slate-900">
                                                補充說明（法規規定）：
                                              </strong>
                                              {condition.legalBasis}
                                            </span>
                                            {links.length > 0 && (
                                              <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                                                {links.map((link) => (
                                                  <a
                                                    key={`${condition.id}-${link.url}`}
                                                    href={link.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    onClick={(e) =>
                                                      e.stopPropagation()
                                                    }
                                                    className="inline-flex items-center gap-1 font-medium text-teal-800 underline decoration-teal-700/40 underline-offset-2 hover:text-teal-950 hover:decoration-teal-900"
                                                  >
                                                    <ExternalLink
                                                      className="h-3.5 w-3.5 shrink-0"
                                                      aria-hidden="true"
                                                    />
                                                    <span>{link.label}</span>
                                                  </a>
                                                ))}
                                              </span>
                                            )}
                                          </span>
                                        );
                                      })()}
                                      {condition.note && (
                                        <span className="block text-slate-500">
                                          實務提示：{condition.note}
                                        </span>
                                      )}
                                      {confirmed && (
                                        <span className="mt-1.5 block rounded-md border border-teal-200 bg-teal-50/70 px-3 py-1.5 text-sm text-teal-950">
                                          <strong className="font-semibold">
                                            情況判斷確認理由（{confirmed.status}）：
                                          </strong>
                                          {confirmed.reason}
                                        </span>
                                      )}
                                    </span>
                                  )}
                                </span>
                              </label>

                              <div className="flex shrink-0 flex-wrap items-center gap-2 pl-10 sm:pl-0">
                                {hasSubConditions && (
                                  <button
                                    type="button"
                                    aria-expanded={isSubExpanded}
                                    onClick={() =>
                                      handleToggleSubExpand(condition.id)
                                    }
                                    className={`inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                                      isSubExpanded
                                        ? 'border-teal-700 bg-teal-50 text-teal-900'
                                        : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                                    }`}
                                  >
                                    <ListChecks
                                      className="h-4 w-4 text-teal-700"
                                      aria-hidden="true"
                                    />
                                    <span className="font-tabular">
                                      {isSubExpanded
                                        ? '收合次級檢核'
                                        : '展開次級檢核'}
                                      （{subCompleted}/{subConditions.length}）
                                    </span>
                                    {isSubExpanded ? (
                                      <ChevronUp
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                      />
                                    ) : (
                                      <ChevronDown
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                      />
                                    )}
                                  </button>
                                )}

                                {condition.isFormCondition && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleConditionFormAction(
                                        item.id,
                                        item.title,
                                        item.applicationType,
                                        item.subType,
                                        condition,
                                      )
                                    }
                                    className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-teal-700 px-4 py-2 text-base font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                                  >
                                    <FileEdit
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                    前往填寫申請表
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* 向下展開自評表次級檢核區：全數勾選後同步完成主條件 */}
                            {hasSubConditions && isSubExpanded && (
                              <div className="border-t border-slate-200 bg-slate-50/75 px-4 py-4 sm:pl-14">
                                <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-base font-bold text-slate-900">
                                      診所設立（變更）申請自評表・次級檢核
                                    </span>
                                    <span
                                      className={`font-tabular rounded border px-2 py-0.5 text-sm font-semibold ${
                                        subCompleted === subConditions.length
                                          ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                                          : 'border-slate-300 bg-white text-slate-700'
                                      }`}
                                    >
                                      {subCompleted === subConditions.length
                                        ? `已完成 ${subCompleted}/${subConditions.length} 項，本主項目已自動完成`
                                        : `進度 ${subCompleted}/${subConditions.length} 項（全數完成將自動勾選第 ${index + 1} 項）`}
                                    </span>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-2">
                                    {condition.attachmentPdfUrl && (
                                      <a
                                        href={condition.attachmentPdfUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-teal-700 bg-white px-3 py-1.5 text-sm font-semibold text-teal-900 transition-colors hover:bg-teal-50"
                                      >
                                        <ExternalLink
                                          className="h-4 w-4"
                                          aria-hidden="true"
                                        />
                                        檢視原表 PDF
                                      </a>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onToggleAllSubConditions(
                                          condition,
                                          subCompleted < subConditions.length,
                                        )
                                      }
                                      className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100"
                                    >
                                      <CheckCircle2
                                        className="h-4 w-4 text-teal-700"
                                        aria-hidden="true"
                                      />
                                      {subCompleted === subConditions.length
                                        ? '清除次級勾選'
                                        : '全部完成次級檢核'}
                                    </button>
                                  </div>
                                </div>

                                <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
                                  {subConditions.map((sub, subIdx) => {
                                    const isSubChecked = Boolean(
                                      checkedMap[sub.id],
                                    );
                                    return (
                                      <li
                                        key={sub.id}
                                        className={`transition-colors ${
                                          isSubChecked ? 'bg-emerald-50/35' : ''
                                        }`}
                                      >
                                        <label className="flex min-h-[48px] cursor-pointer items-start gap-3.5 px-4 py-3">
                                          <span className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
                                            <input
                                              type="checkbox"
                                              checked={isSubChecked}
                                              onChange={() =>
                                                onToggleCondition(sub.id)
                                              }
                                              className="peer sr-only"
                                            />
                                            <span
                                              aria-hidden="true"
                                              className={`flex h-5 w-5 items-center justify-center rounded border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-700 ${
                                                isSubChecked
                                                  ? 'border-emerald-600 bg-emerald-600 text-white'
                                                  : 'border-slate-400 bg-white text-transparent'
                                              }`}
                                            >
                                              <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                                            </span>
                                          </span>

                                          <span className="min-w-0 flex-1 space-y-1">
                                            <span className="flex flex-wrap items-center gap-2">
                                              {sub.section && (
                                                <span className="rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                                                  {sub.section}
                                                </span>
                                              )}
                                              {sub.requiredMark && (
                                                <span className="rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-xs font-semibold text-amber-900">
                                                  ＊必填項目
                                                </span>
                                              )}
                                              {isSubChecked && (
                                                <span className="text-xs font-semibold text-emerald-700">
                                                  已達成
                                                </span>
                                              )}
                                            </span>

                                            <span
                                              className={`block text-base font-medium leading-relaxed ${
                                                isSubChecked
                                                  ? 'text-slate-500 line-through'
                                                  : 'text-slate-900'
                                              }`}
                                            >
                                              {index + 1}-{subIdx + 1}. {sub.label}
                                            </span>

                                            {sub.legalBasis && (() => {
                                              const subLinks = resolveLegalLinks(
                                                sub.legalBasis,
                                                sub.legalLinks,
                                              );
                                              return (
                                                <span className="block space-y-1 text-sm leading-relaxed text-slate-700">
                                                  <span className="block">
                                                    <strong className="font-semibold text-slate-900">
                                                      標準與說明：
                                                    </strong>
                                                    {sub.legalBasis}
                                                  </span>
                                                  {subLinks.length > 0 && (
                                                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                                                      {subLinks.map((link) => (
                                                        <a
                                                          key={`${sub.id}-${link.url}`}
                                                          href={link.url}
                                                          target="_blank"
                                                          rel="noopener noreferrer"
                                                          onClick={(e) =>
                                                            e.stopPropagation()
                                                          }
                                                          className="inline-flex items-center gap-1 font-medium text-teal-800 underline decoration-teal-700/40 underline-offset-2 hover:text-teal-950 hover:decoration-teal-900"
                                                        >
                                                          <ExternalLink
                                                            className="h-3 w-3 shrink-0"
                                                            aria-hidden="true"
                                                          />
                                                          <span>{link.label}</span>
                                                        </a>
                                                      ))}
                                                    </span>
                                                  )}
                                                </span>
                                              );
                                            })()}
                                            {sub.note && (
                                              <span className="block text-sm leading-relaxed text-slate-500">
                                                對照欄位：{sub.note}
                                              </span>
                                            )}
                                          </span>
                                        </label>
                                      </li>
                                    );
                                  })}
                                </ul>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </article>
            );
          })
        )}
      </section>
    </div>
  );
}
