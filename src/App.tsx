import { useEffect, useState } from 'react';
import { AiSettingsModal } from './components/AiSettingsModal';
import { ApplicationFormGuide } from './components/ApplicationFormGuide';
import {
  ChecklistWorkspace,
  GuidedFormLaunchPayload,
} from './components/ChecklistWorkspace';
import { Footer } from './components/Footer';
import { HomeOverview } from './components/HomeOverview';
import { LandingHome } from './components/LandingHome';
import { SearchNavigationPayload } from './components/LandingSearchBar';
import { ProgressDraftBar } from './components/ProgressDraftBar';
import { RagQaWorkspace } from './components/RagQaWorkspace';
import {
  ApplicabilityMap,
  ConfirmedApplicabilityEntry,
} from './components/SituationAssessmentPanel';
import { ActiveView, TopNav } from './components/TopNav';
import {
  ApplicationType,
  ChecklistCondition,
  InstitutionCategory,
  NANTOU_HEALTH_CATEGORIES,
} from './data/nantouChecklistData';
import {
  AiServerStatus,
  DEFAULT_AI_MODEL,
  clearUserApiKey,
  fetchAiServerStatus,
  loadAiSettings,
  saveAiModel,
  saveUserApiKey,
} from './utils/aiSettings';
import {
  ApplicationFormData,
  DEFAULT_ASSOCIATION_BY_SUBTYPE,
  DEFAULT_FORM_DATA,
  deriveAttachmentsFromChecklist,
  loadFormData,
  saveFormData,
} from './utils/pdfExport';
import {
  CheckedStateMap,
  DraftMeta,
  clearDraftMeta,
  exportDraftSnapshotFile,
  formatSavedTimestamp,
  loadCheckedState,
  loadDraftMeta,
  parseDraftSnapshotJson,
  saveCheckedState,
  saveDraftMeta,
  setSubConditionsBulk,
  toggleConditionWithChildren,
} from './utils/progress';
import {
  PublicGuidelineDoc,
  loadGuidelineDocs,
  saveGuidelineDocs,
} from './utils/rag';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('landing');
  const [draftMeta, setDraftMeta] = useState<DraftMeta | null>(() =>
    loadDraftMeta(),
  );
  const [selectedCategoryId, setSelectedCategoryId] = useState<
    InstitutionCategory['id']
  >(() => loadDraftMeta()?.lastCategoryId ?? NANTOU_HEALTH_CATEGORIES[0].id);
  const [selectedAppType, setSelectedAppType] = useState<
    'all' | ApplicationType
  >(() => loadDraftMeta()?.lastAppType ?? 'all');
  const [selectedAlliedSubType, setSelectedAlliedSubType] = useState<string>(
    () =>
      NANTOU_HEALTH_CATEGORIES.find((cat) => cat.id === 'allied')
        ?.subTypes?.[0] ?? '醫事檢驗所',
  );
  const [expandedItemIds, setExpandedItemIds] = useState<
    Record<string, boolean>
  >(() => {
    const initialCatId =
      loadDraftMeta()?.lastCategoryId ?? NANTOU_HEALTH_CATEGORIES[0].id;
    const category =
      NANTOU_HEALTH_CATEGORIES.find((cat) => cat.id === initialCatId) ??
      NANTOU_HEALTH_CATEGORIES[0];
    const firstItem = category?.items[0];
    return firstItem ? { [firstItem.id]: true } : {};
  });
  const [checkedMap, setCheckedMap] = useState<CheckedStateMap>(() =>
    loadCheckedState(),
  );
  const [formData, setFormData] = useState<ApplicationFormData>(() =>
    loadFormData(),
  );
  const [pendingScrollItemId, setPendingScrollItemId] = useState<string | null>(
    null,
  );
  const [returnContext, setReturnContext] =
    useState<GuidedFormLaunchPayload | null>(null);
  const [returnedFromFormNotice, setReturnedFromFormNotice] = useState<
    string | null
  >(null);
  const [draftFeedback, setDraftFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // AI 設定與 RAG 公開須知狀態（金鑰僅保存於瀏覽器 localStorage）
  const [aiSettings, setAiSettings] = useState(() => loadAiSettings());
  const [aiServerStatus, setAiServerStatus] = useState<AiServerStatus>({
    hasServerKey: false,
    defaultModel: DEFAULT_AI_MODEL,
  });
  const [isAiSettingsOpen, setIsAiSettingsOpen] = useState(false);
  const [ragDocs, setRagDocs] = useState<PublicGuidelineDoc[]>(() =>
    loadGuidelineDocs(),
  );
  // 第二版「情況判斷」經人工確認後才套用的條件適用性標記（僅存於工作階段記憶體）
  const [applicabilityMap, setApplicabilityMap] = useState<ApplicabilityMap>({});

  useEffect(() => {
    void fetchAiServerStatus().then((status) => {
      setAiServerStatus(status);
    });
  }, []);

  useEffect(() => {
    saveCheckedState(checkedMap);
  }, [checkedMap]);

  useEffect(() => {
    saveFormData(formData);
  }, [formData]);

  useEffect(() => {
    saveGuidelineDocs(ragDocs);
  }, [ragDocs]);

  useEffect(() => {
    if (activeView === 'checklist' && pendingScrollItemId) {
      const target = document.getElementById(`item-${pendingScrollItemId}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      setPendingScrollItemId(null);
    }
  }, [activeView, pendingScrollItemId]);

  const handleSaveAiSettings = (nextKey: string, nextModel: string) => {
    saveUserApiKey(nextKey);
    saveAiModel(nextModel);
    setAiSettings({ apiKey: nextKey, model: nextModel });
  };

  const handleClearAiKey = () => {
    clearUserApiKey();
    setAiSettings((prev) => ({ ...prev, apiKey: '' }));
  };

  const handleApplyConfirmedAssessments = (
    entries: Record<string, ConfirmedApplicabilityEntry>,
  ) => {
    setApplicabilityMap((prev) => ({
      ...prev,
      ...entries,
    }));
  };

  const handleClearConfirmedAssessments = () => {
    setApplicabilityMap({});
  };

  const handleNavigate = (view: ActiveView) => {
    setActiveView(view);
    if (view !== 'form') {
      setReturnContext(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategoryToChecklist = (
    categoryId: InstitutionCategory['id'],
  ) => {
    setSelectedCategoryId(categoryId);
    setSelectedAppType('all');
    const category = NANTOU_HEALTH_CATEGORIES.find(
      (cat) => cat.id === categoryId,
    );
    const firstItem = category?.items[0];
    if (firstItem) {
      setExpandedItemIds((prev) => ({ ...prev, [firstItem.id]: true }));
    }
    setActiveView('checklist');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchNavigate = (payload: SearchNavigationPayload) => {
    setSelectedCategoryId(payload.categoryId);
    setSelectedAppType(payload.applicationType ?? 'all');
    if (payload.categoryId === 'allied' && payload.subType) {
      setSelectedAlliedSubType(payload.subType);
    }
    const category = NANTOU_HEALTH_CATEGORIES.find(
      (cat) => cat.id === payload.categoryId,
    );
    const preferredItem =
      category?.items.find((item) => {
        const typeMatch =
          !payload.applicationType ||
          payload.applicationType === 'all' ||
          item.applicationType === payload.applicationType;
        const subMatch =
          payload.categoryId !== 'allied' ||
          !payload.subType ||
          item.subType === payload.subType;
        return typeMatch && subMatch;
      }) ?? category?.items[0];
    if (preferredItem) {
      setExpandedItemIds((prev) => ({ ...prev, [preferredItem.id]: true }));
    }
    setActiveView('checklist');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectItemFromOverview = (
    categoryId: InstitutionCategory['id'],
    itemId: string,
    applicationType: ApplicationType,
  ) => {
    setSelectedCategoryId(categoryId);
    setSelectedAppType(applicationType);
    if (categoryId === 'allied') {
      const alliedCat = NANTOU_HEALTH_CATEGORIES.find(
        (cat) => cat.id === 'allied',
      );
      const targetItem = alliedCat?.items.find((item) => item.id === itemId);
      if (targetItem?.subType && targetItem.subType !== '共通項目') {
        setSelectedAlliedSubType(targetItem.subType);
      }
    }
    setExpandedItemIds((prev) => ({ ...prev, [itemId]: true }));
    setPendingScrollItemId(itemId);
    setActiveView('checklist');
  };

  const handleSelectCategoryInChecklist = (
    categoryId: InstitutionCategory['id'],
  ) => {
    setSelectedCategoryId(categoryId);
    setSelectedAppType('all');
    const category = NANTOU_HEALTH_CATEGORIES.find(
      (cat) => cat.id === categoryId,
    );
    if (category && category.items.length > 0) {
      const anyExpanded = category.items.some(
        (item) => expandedItemIds[item.id],
      );
      if (!anyExpanded) {
        setExpandedItemIds((prev) => ({
          ...prev,
          [category.items[0].id]: true,
        }));
      }
    }
  };

  const handleOpenFormForCategory = (categoryId: InstitutionCategory['id']) => {
    const category = NANTOU_HEALTH_CATEGORIES.find(
      (cat) => cat.id === categoryId,
    );
    const defaultSub = category?.subTypes?.[0] ?? '';
    const defaultAssoc =
      DEFAULT_ASSOCIATION_BY_SUBTYPE[defaultSub] ?? formData.associationName;
    setFormData((prev) => ({
      ...prev,
      category: categoryId,
      subType: defaultSub,
      associationName: defaultAssoc,
    }));
    setReturnContext(null);
    setActiveView('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLaunchGuidedForm = (payload: GuidedFormLaunchPayload) => {
    const category = NANTOU_HEALTH_CATEGORIES.find(
      (cat) => cat.id === payload.categoryId,
    );
    const resolvedSub =
      payload.subType && payload.subType !== '共通項目'
        ? payload.subType
        : payload.categoryId === 'allied'
          ? selectedAlliedSubType
          : (category?.subTypes?.[0] ?? formData.subType);
    const defaultAssoc =
      DEFAULT_ASSOCIATION_BY_SUBTYPE[resolvedSub] ?? formData.associationName;

    setFormData((prev) => ({
      ...prev,
      category: payload.categoryId,
      subType: resolvedSub,
      applicationPurpose: payload.targetPurpose,
      associationName: defaultAssoc,
    }));
    setReturnContext(payload);
    setActiveView('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmFormAndReturn = () => {
    if (!returnContext) {
      setActiveView('checklist');
      return;
    }

    const updatedChecked: CheckedStateMap = {
      ...checkedMap,
      [returnContext.conditionId]: true,
    };
    setCheckedMap(updatedChecked);

    const syncedAttachments = deriveAttachmentsFromChecklist(updatedChecked);
    setFormData((prev) => ({
      ...prev,
      attachments: {
        ...prev.attachments,
        ...syncedAttachments,
        'att-form': true,
      },
    }));

    setSelectedCategoryId(returnContext.categoryId);
    setSelectedAppType(returnContext.applicationType);
    setExpandedItemIds((prev) => ({ ...prev, [returnContext.itemId]: true }));
    setPendingScrollItemId(returnContext.itemId);
    setReturnedFromFormNotice(
      `已完成「${returnContext.itemTitle}」申請書填寫並自動勾選該項條件，請繼續核對後續項目。`,
    );
    setReturnContext(null);
    setActiveView('checklist');
  };

  const handleCancelReturnToChecklist = () => {
    if (returnContext) {
      setSelectedCategoryId(returnContext.categoryId);
      setSelectedAppType(returnContext.applicationType);
      setExpandedItemIds((prev) => ({
        ...prev,
        [returnContext.itemId]: true,
      }));
      setPendingScrollItemId(returnContext.itemId);
    }
    setReturnContext(null);
    setActiveView('checklist');
  };

  const handleToggleExpandItem = (itemId: string) => {
    setExpandedItemIds((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  };

  // 支援主條件與次級檢核雙向聯動：次級全數勾選後主條件自動完成
  const handleToggleCondition = (conditionId: string) => {
    setCheckedMap((prev) =>
      toggleConditionWithChildren(prev, conditionId, NANTOU_HEALTH_CATEGORIES),
    );
  };

  const handleToggleAllSubConditions = (
    parentCondition: ChecklistCondition,
    checked: boolean,
  ) => {
    setCheckedMap((prev) =>
      setSubConditionsBulk(prev, parentCondition, checked),
    );
  };

  const handleClearItem = (conditionIds: string[]) => {
    setCheckedMap((prev) => {
      const next = { ...prev };
      for (const id of conditionIds) {
        delete next[id];
      }
      return next;
    });
  };

  const handleSaveDraft = () => {
    const savedAt = new Date().toISOString();
    const meta: DraftMeta = {
      savedAt,
      lastCategoryId: selectedCategoryId,
      lastAppType: selectedAppType,
    };
    saveCheckedState(checkedMap);
    saveFormData(formData);
    saveDraftMeta(meta);
    setDraftMeta(meta);
    setDraftFeedback({
      type: 'success',
      message: `已於 ${formatSavedTimestamp(savedAt)} 完成進度暫存（含檢核勾選與申請表草稿）。`,
    });
  };

  const handleExportDraft = () => {
    const savedAt = new Date().toISOString();
    const meta: DraftMeta = {
      savedAt,
      lastCategoryId: selectedCategoryId,
      lastAppType: selectedAppType,
    };
    saveCheckedState(checkedMap);
    saveFormData(formData);
    saveDraftMeta(meta);
    setDraftMeta(meta);

    // 匯出檔僅包含進度與表單草稿，絕不寫入使用者 API 金鑰
    exportDraftSnapshotFile({
      version: 1,
      savedAt,
      lastCategoryId: selectedCategoryId,
      lastAppType: selectedAppType,
      checkedMap,
      formData: formData as unknown as Record<string, unknown>,
    });

    setDraftFeedback({
      type: 'success',
      message: `已於 ${formatSavedTimestamp(savedAt)} 匯出暫存進度檔案，可保存供後續接續載入。`,
    });
  };

  const handleImportDraftFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = parseDraftSnapshotJson(text);
      if (!parsed) {
        setDraftFeedback({
          type: 'error',
          message: '暫存檔案格式不符，請選擇由本系統匯出的 .json 暫存檔。',
        });
        return;
      }

      setCheckedMap(parsed.checkedMap);
      saveCheckedState(parsed.checkedMap);

      if (parsed.formData) {
        const mergedForm: ApplicationFormData = {
          ...DEFAULT_FORM_DATA,
          ...(parsed.formData as Partial<ApplicationFormData>),
          attachments: {
            ...DEFAULT_FORM_DATA.attachments,
            ...((parsed.formData.attachments as Record<string, boolean>) ??
              {}),
          },
        };
        setFormData(mergedForm);
        saveFormData(mergedForm);
      }

      const nextCat = parsed.lastCategoryId ?? selectedCategoryId;
      const nextAppType = parsed.lastAppType ?? selectedAppType;
      if (parsed.lastCategoryId) {
        setSelectedCategoryId(parsed.lastCategoryId);
      }
      if (parsed.lastAppType) {
        setSelectedAppType(parsed.lastAppType);
      }

      const meta: DraftMeta = {
        savedAt: parsed.savedAt,
        lastCategoryId: nextCat,
        lastAppType: nextAppType,
      };
      saveDraftMeta(meta);
      setDraftMeta(meta);

      const checkedCount = Object.keys(parsed.checkedMap).length;
      setDraftFeedback({
        type: 'success',
        message: `已成功載入暫存檔（原暫存時間：${formatSavedTimestamp(parsed.savedAt)}，共恢復 ${checkedCount} 項檢核進度）。`,
      });
    } catch {
      setDraftFeedback({
        type: 'error',
        message: '讀取暫存檔案時發生錯誤，請確認檔案是否完整。',
      });
    }
  };

  const handleResetAll = () => {
    setCheckedMap({});
    setFormData(DEFAULT_FORM_DATA);
    clearDraftMeta();
    setDraftMeta(null);
    setDraftFeedback(null);
    setReturnContext(null);
    setReturnedFromFormNotice(null);
    setApplicabilityMap({});
  };

  const hasAnyProgress =
    Object.keys(checkedMap).length > 0 ||
    Boolean(formData.institutionName || formData.directorName);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <TopNav
        activeView={activeView}
        hasUserApiKey={Boolean(aiSettings.apiKey.trim())}
        onNavigate={handleNavigate}
        onOpenAiSettings={() => setIsAiSettingsOpen(true)}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {activeView === 'landing' && (
          <LandingHome
            categories={NANTOU_HEALTH_CATEGORIES}
            checkedMap={checkedMap}
            lastCategoryId={draftMeta?.lastCategoryId}
            onSelectCategory={handleSelectCategoryToChecklist}
            onSearchNavigate={handleSearchNavigate}
            onGoToQa={() => handleNavigate('qa')}
            onGoToForm={() => handleNavigate('form')}
          />
        )}

        {activeView === 'overview' && (
          <HomeOverview
            categories={NANTOU_HEALTH_CATEGORIES}
            checkedMap={checkedMap}
            onSelectCategory={handleSelectCategoryToChecklist}
            onSelectItem={handleSelectItemFromOverview}
            onGoToChecklist={() => handleNavigate('checklist')}
            onGoToForm={() => handleNavigate('form')}
          />
        )}

        {activeView === 'checklist' && (
          <ChecklistWorkspace
            categories={NANTOU_HEALTH_CATEGORIES}
            selectedCategoryId={selectedCategoryId}
            selectedAppType={selectedAppType}
            selectedAlliedSubType={selectedAlliedSubType}
            expandedItemIds={expandedItemIds}
            checkedMap={checkedMap}
            returnedFromFormNotice={returnedFromFormNotice}
            onDismissNotice={() => setReturnedFromFormNotice(null)}
            onSelectCategory={handleSelectCategoryInChecklist}
            onSelectAppType={setSelectedAppType}
            onSelectAlliedSubType={setSelectedAlliedSubType}
            onToggleExpandItem={handleToggleExpandItem}
            onToggleCondition={handleToggleCondition}
            onToggleAllSubConditions={handleToggleAllSubConditions}
            onClearItem={handleClearItem}
            onOpenFormForCategory={handleOpenFormForCategory}
            onLaunchGuidedForm={handleLaunchGuidedForm}
            apiKey={aiSettings.apiKey}
            model={aiSettings.model}
            serverStatus={aiServerStatus}
            applicabilityMap={applicabilityMap}
            onApplyConfirmedAssessments={handleApplyConfirmedAssessments}
            onClearConfirmedAssessments={handleClearConfirmedAssessments}
            onOpenAiSettings={() => setIsAiSettingsOpen(true)}
          />
        )}

        {activeView === 'qa' && (
          <RagQaWorkspace
            docs={ragDocs}
            apiKey={aiSettings.apiKey}
            model={aiSettings.model}
            serverStatus={aiServerStatus}
            onChangeDocs={setRagDocs}
            onOpenAiSettings={() => setIsAiSettingsOpen(true)}
          />
        )}

        {activeView === 'form' && (
          <ApplicationFormGuide
            categories={NANTOU_HEALTH_CATEGORIES}
            checkedMap={checkedMap}
            formData={formData}
            returnContext={returnContext}
            onChangeForm={setFormData}
            onConfirmAndReturn={handleConfirmFormAndReturn}
            onCancelReturn={handleCancelReturnToChecklist}
          />
        )}

        {/* 所有頁面統一置於下方之「進度暫存」管理區（列印申請書時自動隱藏） */}
        <div className="no-print mt-10">
          <ProgressDraftBar
            lastSavedAt={draftMeta?.savedAt ?? null}
            draftFeedback={draftFeedback}
            hasAnyProgress={hasAnyProgress}
            onSaveDraft={handleSaveDraft}
            onExportDraft={handleExportDraft}
            onImportDraftFile={handleImportDraftFile}
            onDismissFeedback={() => setDraftFeedback(null)}
          />
        </div>
      </main>

      <Footer hasAnyProgress={hasAnyProgress} onResetAll={handleResetAll} />

      {isAiSettingsOpen && (
        <AiSettingsModal
          isOpen={isAiSettingsOpen}
          apiKey={aiSettings.apiKey}
          model={aiSettings.model}
          serverStatus={aiServerStatus}
          onClose={() => setIsAiSettingsOpen(false)}
          onSaveSettings={handleSaveAiSettings}
          onClearApiKey={handleClearAiKey}
        />
      )}
    </div>
  );
}
