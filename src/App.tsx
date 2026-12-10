import { useEffect, useState } from 'react';
import { ApplicationFormGuide } from './components/ApplicationFormGuide';
import {
  ChecklistWorkspace,
  GuidedFormLaunchPayload,
} from './components/ChecklistWorkspace';
import { Footer } from './components/Footer';
import { HomeOverview } from './components/HomeOverview';
import { ActiveView, TopNav } from './components/TopNav';
import {
  ApplicationType,
  InstitutionCategory,
  NANTOU_HEALTH_CATEGORIES,
} from './data/nantouChecklistData';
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
  loadCheckedState,
  saveCheckedState,
} from './utils/progress';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [selectedCategoryId, setSelectedCategoryId] = useState<
    InstitutionCategory['id']
  >(NANTOU_HEALTH_CATEGORIES[0].id);
  const [selectedAppType, setSelectedAppType] = useState<
    'all' | ApplicationType
  >('all');
  const [expandedItemIds, setExpandedItemIds] = useState<
    Record<string, boolean>
  >(() => {
    const firstItem = NANTOU_HEALTH_CATEGORIES[0]?.items[0];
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

  useEffect(() => {
    saveCheckedState(checkedMap);
  }, [checkedMap]);

  useEffect(() => {
    saveFormData(formData);
  }, [formData]);

  useEffect(() => {
    if (activeView === 'checklist' && pendingScrollItemId) {
      const target = document.getElementById(`item-${pendingScrollItemId}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      setPendingScrollItemId(null);
    }
  }, [activeView, pendingScrollItemId]);

  const handleNavigate = (view: ActiveView) => {
    setActiveView(view);
    if (view !== 'form') {
      setReturnContext(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategoryFromHome = (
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

  const handleSelectItemFromHome = (
    categoryId: InstitutionCategory['id'],
    itemId: string,
    applicationType: ApplicationType,
  ) => {
    setSelectedCategoryId(categoryId);
    setSelectedAppType(applicationType);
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

  const handleToggleCondition = (conditionId: string) => {
    setCheckedMap((prev) => {
      const next = { ...prev };
      if (next[conditionId]) {
        delete next[conditionId];
      } else {
        next[conditionId] = true;
      }
      return next;
    });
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

  const handleResetAll = () => {
    setCheckedMap({});
    setFormData(DEFAULT_FORM_DATA);
    setReturnContext(null);
    setReturnedFromFormNotice(null);
  };

  const hasAnyProgress =
    Object.keys(checkedMap).length > 0 ||
    Boolean(formData.institutionName || formData.directorName);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <TopNav activeView={activeView} onNavigate={handleNavigate} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {activeView === 'home' && (
          <HomeOverview
            categories={NANTOU_HEALTH_CATEGORIES}
            checkedMap={checkedMap}
            onSelectCategory={handleSelectCategoryFromHome}
            onSelectItem={handleSelectItemFromHome}
            onGoToChecklist={() => handleNavigate('checklist')}
            onGoToForm={() => handleNavigate('form')}
          />
        )}

        {activeView === 'checklist' && (
          <ChecklistWorkspace
            categories={NANTOU_HEALTH_CATEGORIES}
            selectedCategoryId={selectedCategoryId}
            selectedAppType={selectedAppType}
            expandedItemIds={expandedItemIds}
            checkedMap={checkedMap}
            returnedFromFormNotice={returnedFromFormNotice}
            onDismissNotice={() => setReturnedFromFormNotice(null)}
            onSelectCategory={handleSelectCategoryInChecklist}
            onSelectAppType={setSelectedAppType}
            onToggleExpandItem={handleToggleExpandItem}
            onToggleCondition={handleToggleCondition}
            onClearItem={handleClearItem}
            onOpenFormForCategory={handleOpenFormForCategory}
            onLaunchGuidedForm={handleLaunchGuidedForm}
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
      </main>

      <Footer hasAnyProgress={hasAnyProgress} onResetAll={handleResetAll} />
    </div>
  );
}
