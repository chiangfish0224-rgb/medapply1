import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  ListChecks,
  Printer,
  RotateCcw,
} from 'lucide-react';
import {
  InstitutionCategory,
  NANTOU_TOWNSHIPS,
} from '../data/nantouChecklistData';
import {
  ATTACHMENT_OPTIONS,
  ApplicationFormData,
  CATEGORY_LABELS,
  CategoryCode,
  DEFAULT_ASSOCIATION_BY_SUBTYPE,
  DEFAULT_FORM_DATA,
  calculateLicenseFees,
  deriveAttachmentsFromChecklist,
  generateNantouApplicationPdf,
} from '../utils/pdfExport';
import { CheckedStateMap } from '../utils/progress';
import { GuidedFormLaunchPayload } from './ChecklistWorkspace';

interface ApplicationFormGuideProps {
  categories: InstitutionCategory[];
  checkedMap: CheckedStateMap;
  formData: ApplicationFormData;
  returnContext: GuidedFormLaunchPayload | null;
  onChangeForm: (next: ApplicationFormData) => void;
  onConfirmAndReturn: () => void;
  onCancelReturn: () => void;
}

type FormStep = 1 | 2 | 3 | 4;

const STEPS: { step: FormStep; title: string }[] = [
  { step: 1, title: '1. 機構類別與基本資料' },
  { step: 2, title: '2. 負責人與執業人力' },
  { step: 3, title: '3. 場所衛生所初勘與環保' },
  { step: 4, title: '4. 應附文件與匯出 PDF' },
];

export function ApplicationFormGuide({
  categories,
  checkedMap,
  formData,
  returnContext,
  onChangeForm,
  onConfirmAndReturn,
  onCancelReturn,
}: ApplicationFormGuideProps) {
  const [activeStep, setActiveStep] = useState<FormStep>(1);
  const [pdfFeedback, setPdfFeedback] = useState<string>('');
  const [confirmClearForm, setConfirmClearForm] = useState(false);

  const selectedCategoryObj =
    categories.find((c) => c.id === formData.category) ?? categories[1];
  const subTypeOptions = selectedCategoryObj?.subTypes ?? ['一般'];
  const isFeeExemptPurpose =
    formData.applicationPurpose === '歇業申請' ||
    formData.applicationPurpose === '停業申請' ||
    formData.applicationPurpose === '復業申請';
  const fees = calculateLicenseFees(
    formData.practitionerCount,
    formData.applicationPurpose,
    formData.category,
    formData.hospitalBedTier,
  );

  const updateField = <K extends keyof ApplicationFormData>(
    key: K,
    value: ApplicationFormData[K],
  ) => {
    onChangeForm({ ...formData, [key]: value });
  };

  const handleCategoryChange = (categoryCode: CategoryCode) => {
    const cat = categories.find((c) => c.id === categoryCode);
    const firstSub = cat?.subTypes?.[0] ?? '';
    const defaultAssoc =
      DEFAULT_ASSOCIATION_BY_SUBTYPE[firstSub] ?? formData.associationName;
    onChangeForm({
      ...formData,
      category: categoryCode,
      subType: firstSub,
      associationName: defaultAssoc,
    });
  };

  const handleSubTypeChange = (subType: string) => {
    const defaultAssoc =
      DEFAULT_ASSOCIATION_BY_SUBTYPE[subType] ?? formData.associationName;
    onChangeForm({
      ...formData,
      subType,
      associationName: defaultAssoc,
    });
  };

  const handleTownshipChange = (township: string) => {
    onChangeForm({
      ...formData,
      township,
      healthStationName: `${township}衛生所`,
    });
  };

  const handleSyncFromChecklist = () => {
    const derived = deriveAttachmentsFromChecklist(checkedMap);
    onChangeForm({
      ...formData,
      attachments: {
        ...formData.attachments,
        ...derived,
      },
    });
    setPdfFeedback('已依您在「申辦項目檢核」勾選的項目，自動對應勾選應檢附文件。');
  };

  const handleToggleAttachment = (attId: string) => {
    onChangeForm({
      ...formData,
      attachments: {
        ...formData.attachments,
        [attId]: !formData.attachments[attId],
      },
    });
  };

  const handleDownloadPdf = () => {
    try {
      generateNantouApplicationPdf(formData);
      setPdfFeedback('已產生 A4 可供列印的 PDF 檔案並開始下載。');
    } catch {
      setPdfFeedback('產生 PDF 時發生異常，請改用「直接列印本表」或重試。');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8">
      {/* Guided Return-to-Checklist Banner */}
      {returnContext && (
        <section
          aria-label="檢核導引返回操作列"
          className="no-print flex flex-col gap-4 rounded-xl border border-teal-200 bg-teal-50 p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="space-y-1">
            <p className="text-sm font-semibold text-teal-900">
              檢核流程導引中・{CATEGORY_LABELS[returnContext.categoryId]}（
              {returnContext.applicationType}申請）
            </p>
            <p className="text-base font-medium text-slate-900">
              正在協助您完成「{returnContext.itemTitle}
              」之申請書填寫。填寫完成後請點擊右側確認按鈕，系統將自動標記「提具申請書」為已達成並帶您返回接續後續檢核。
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onCancelReturn}
              className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-base font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              僅返回檢核頁
            </button>
            <button
              type="button"
              onClick={onConfirmAndReturn}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-teal-700 px-5 py-2 text-base font-semibold text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              確認申請表完成並返回繼續檢核
            </button>
          </div>
        </section>
      )}

      {/* Top Guide Banner (hidden on print) */}
      <section className="no-print rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-teal-800">
              <span>南投縣政府衛生局表單導引</span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <a
                href="https://www.ntshb.gov.tw/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline decoration-teal-700/40 underline-offset-4 hover:text-teal-900"
              >
                官方下載專區（ntshb.gov.tw）
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              開業／變更／歇業申請表填寫導引與 PDF 匯出
            </h1>
            <p className="text-base leading-relaxed text-slate-600">
              依序填寫南投縣醫療／醫事／護理機構申請書欄位，完成後可直接下載成標準
              A4 可供列印的 PDF 檔。所有資料僅暫存於您的瀏覽器本機，敏感欄位亦可先留白待列印後親筆填寫。
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-teal-700 px-5 py-2.5 text-base font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              下載可供列印的 PDF 檔
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-base font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              直接列印本表
            </button>
          </div>
        </div>

        {pdfFeedback && (
          <div
            role="status"
            className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-base font-medium text-emerald-900"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />
            <span>{pdfFeedback}</span>
          </div>
        )}

        {/* Step Navigation */}
        <div
          role="tablist"
          aria-label="申請表填寫步驟"
          className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-5"
        >
          {STEPS.map((item) => {
            const isCurrent = activeStep === item.step;
            return (
              <button
                key={item.step}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                onClick={() => setActiveStep(item.step)}
                className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-lg border px-4 py-2 text-base font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                  isCurrent
                    ? 'border-teal-700 bg-teal-700 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {item.title}
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Split: Left Guided Form, Right Live A4 Preview */}
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        {/* Left Guided Form Wizard (hidden on print) */}
        <section
          aria-label="申請表填寫表單"
          className="no-print space-y-6 rounded-xl border border-slate-200 bg-white p-6 xl:col-span-6"
        >
          {activeStep === 1 && (
            <div className="space-y-5">
              <div className="space-y-1 border-b border-slate-100 pb-3">
                <h2 className="text-xl font-bold text-slate-900">
                  步驟 1：選擇機構類別與基本資料
                </h2>
                <p className="text-base text-slate-600">
                  請確認機構大類、細分類別與申請事由（開業／變更／歇業），系統會自動對應公會名稱與規費規定。
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="block text-base font-semibold text-slate-800">
                    機構大類
                  </span>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      handleCategoryChange(e.target.value as CategoryCode)
                    }
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-teal-700 focus:outline-none"
                  >
                    <option value="hospital">醫院</option>
                    <option value="clinic">診所</option>
                    <option value="allied">醫事機構</option>
                    <option value="nursing">護理之家（護理機構）</option>
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="block text-base font-semibold text-slate-800">
                    細分類別
                  </span>
                  <select
                    value={formData.subType}
                    onChange={(e) => handleSubTypeChange(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-teal-700 focus:outline-none"
                  >
                    {subTypeOptions.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="block text-base font-semibold text-slate-800">
                    申請事由
                  </span>
                  <select
                    value={formData.applicationPurpose}
                    onChange={(e) =>
                      updateField(
                        'applicationPurpose',
                        e.target.value as ApplicationFormData['applicationPurpose'],
                      )
                    }
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-teal-700 focus:outline-none"
                  >
                    <option value="新設立開業登記">新設立開業登記</option>
                    <option value="登記事項變更">登記事項變更</option>
                    <option value="停業申請">停業申請（免規費）</option>
                    <option value="復業申請">復業申請（免規費）</option>
                    <option value="歇業申請">歇業申請（免規費）</option>
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="block text-base font-semibold text-slate-800">
                    機構名稱
                  </span>
                  <input
                    type="text"
                    value={formData.institutionName}
                    onChange={(e) =>
                      updateField('institutionName', e.target.value)
                    }
                    placeholder="例：南投康健診所／草屯明視驗光所"
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="block space-y-1.5">
                  <span className="block text-base font-semibold text-slate-800">
                    所在鄉鎮市
                  </span>
                  <select
                    value={formData.township}
                    onChange={(e) => handleTownshipChange(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-teal-700 focus:outline-none"
                  >
                    {NANTOU_TOWNSHIPS.map((t) => (
                      <option key={t} value={t}>
                        南投縣{t}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5 sm:col-span-2">
                  <span className="block text-base font-semibold text-slate-800">
                    執業門牌地址
                  </span>
                  <input
                    type="text"
                    value={formData.streetAddress}
                    onChange={(e) =>
                      updateField('streetAddress', e.target.value)
                    }
                    placeholder="例：中興路○○號 1 樓"
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="block text-base font-semibold text-slate-800">
                    機構聯絡電話
                  </span>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="例：049-222○○○○"
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="block text-base font-semibold text-slate-800">
                    {formData.applicationPurpose === '歇業申請'
                      ? '歇業／停業生效日期'
                      : formData.applicationPurpose === '登記事項變更'
                        ? '變更事實發生日期'
                        : '預計開業日期'}
                  </span>
                  <input
                    type="date"
                    value={formData.plannedOpenDate}
                    onChange={(e) =>
                      updateField('plannedOpenDate', e.target.value)
                    }
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-teal-700 focus:outline-none"
                  />
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="block text-base font-semibold text-slate-800">
                  診療科別、變更內容或歇業事由說明
                </span>
                <input
                  type="text"
                  value={formData.departmentsOrScope}
                  onChange={(e) =>
                    updateField('departmentsOrScope', e.target.value)
                  }
                  placeholder="例：家醫科／地址遷移至○○路／結束營業辦理歇業"
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
                />
              </label>
            </div>
          )}

          {activeStep === 2 && (
            <div className="space-y-5">
              <div className="space-y-1 border-b border-slate-100 pb-3">
                <h2 className="text-xl font-bold text-slate-900">
                  步驟 2：負責人資料與執業規費試算
                </h2>
                <p className="text-base text-slate-600">
                  開業／變更須先加入所在地醫事公會並辦理人員執業登記（診所／醫事／護理機構開業執照
                  1,000 元、醫院一般病床 100 床以下 1,500 元／100 床以上 2,000
                  元、執業執照每位 300 元）；停／復／歇業免收規費。
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="block text-base font-semibold text-slate-800">
                    負責醫師／護理／醫事人員姓名
                  </span>
                  <input
                    type="text"
                    value={formData.directorName}
                    onChange={(e) => updateField('directorName', e.target.value)}
                    placeholder="可填寫或留白列印後親簽"
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="block text-base font-semibold text-slate-800">
                    身分證統一編號（選填）
                  </span>
                  <input
                    type="text"
                    value={formData.directorIdNumber}
                    onChange={(e) =>
                      updateField('directorIdNumber', e.target.value)
                    }
                    placeholder="考量隱私可先留白，列印後手寫"
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="block text-base font-semibold text-slate-800">
                    出生年月日（選填）
                  </span>
                  <input
                    type="date"
                    value={formData.directorBirthDate}
                    onChange={(e) =>
                      updateField('directorBirthDate', e.target.value)
                    }
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-teal-700 focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="block text-base font-semibold text-slate-800">
                    專業證書字號
                  </span>
                  <input
                    type="text"
                    value={formData.certificateNumber}
                    onChange={(e) =>
                      updateField('certificateNumber', e.target.value)
                    }
                    placeholder="例：醫字第 000000 號／驗師字第 000000 號"
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="block text-base font-semibold text-slate-800">
                    所屬南投縣醫事公會名稱
                  </span>
                  <input
                    type="text"
                    value={formData.associationName}
                    onChange={(e) =>
                      updateField('associationName', e.target.value)
                    }
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-teal-700 focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="block text-base font-semibold text-slate-800">
                    公會會員證號
                  </span>
                  <input
                    type="text"
                    value={formData.associationMemberNo}
                    onChange={(e) =>
                      updateField('associationMemberNo', e.target.value)
                    }
                    placeholder="入會後填寫證明字號"
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
                  />
                </label>
              </div>

              <div className="space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
                {formData.category === 'hospital' && !isFeeExemptPurpose && (
                  <label className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-3">
                    <span className="text-base font-semibold text-slate-900">
                      醫院一般病床總床數級距（影響開業執照規費）
                    </span>
                    <select
                      value={formData.hospitalBedTier ?? 'under100'}
                      onChange={(e) =>
                        updateField(
                          'hospitalBedTier',
                          e.target.value as 'under100' | 'over100',
                        )
                      }
                      className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-teal-700 focus:outline-none"
                    >
                      <option value="under100">100 床以下（NT$1,500）</option>
                      <option value="over100">100 床以上（NT$2,000）</option>
                    </select>
                  </label>
                )}

                <label className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <span className="block text-base font-semibold text-slate-900">
                      {formData.applicationPurpose === '歇業申請'
                        ? '須同步辦理執業執照註銷之醫事人員總數'
                        : isFeeExemptPurpose
                          ? '本案涉及停／復業登記之醫事人員總數'
                          : '預計辦理執業登記／異動之醫事人員總數（含負責人）'}
                    </span>
                    <span className="text-base text-slate-600">
                      {isFeeExemptPurpose ? (
                        <>
                          {formData.applicationPurpose}免收規費
                          {formData.applicationPurpose === '歇業申請'
                            ? '（應繳回開業及全體執業執照正本）'
                            : '（須檢附公會異動證明與對應申請書）'}
                        </>
                      ) : (
                        <>
                          規費試算：開業執照{' '}
                          <strong className="font-tabular text-slate-900">
                            NT${fees.institutionFee.toLocaleString()}
                          </strong>{' '}
                          ＋ 執業執照{' '}
                          <strong className="font-tabular text-slate-900">
                            NT${fees.practitionerFeeTotal.toLocaleString()}
                          </strong>{' '}
                          ＝ 合計{' '}
                          <strong className="font-tabular text-teal-800">
                            NT${fees.totalFee.toLocaleString()}
                          </strong>
                        </>
                      )}
                    </span>
                  </div>
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={formData.practitionerCount}
                    onChange={(e) =>
                      updateField(
                        'practitionerCount',
                        Math.max(1, Number(e.target.value) || 1),
                      )
                    }
                    className="font-tabular min-h-[44px] w-28 rounded-lg border border-slate-300 bg-white px-3 py-2 text-center text-base font-semibold text-slate-900 focus:border-teal-700 focus:outline-none"
                  />
                </label>
              </div>
            </div>
          )}

          {activeStep === 3 && (
            <div className="space-y-5">
              <div className="space-y-1 border-b border-slate-100 pb-3">
                <h2 className="text-xl font-bold text-slate-900">
                  步驟 3：執業場所、轄區衛生所初勘與廢棄物管理
                </h2>
                <p className="text-base text-slate-600">
                  提醒您：依南投縣流程，新設立或地址遷移之現場裝修與市招懸掛完畢後，需先請轄區鄉鎮市衛生所實地勘查核章，再向南投縣政府衛生局（一樓單一窗口醫政科）送件。
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="block text-base font-semibold text-slate-800">
                    建築物權屬
                  </span>
                  <select
                    value={formData.ownershipType}
                    onChange={(e) =>
                      updateField(
                        'ownershipType',
                        e.target.value as ApplicationFormData['ownershipType'],
                      )
                    }
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-teal-700 focus:outline-none"
                  >
                    <option value="租賃">租賃（須附租賃契約影本）</option>
                    <option value="自有">自有產權（免附租約）</option>
                    <option value="無償借用">
                      無償借用（須附屋主同意書）
                    </option>
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="block text-base font-semibold text-slate-800">
                    建物使用執照字號與用途類組
                  </span>
                  <input
                    type="text"
                    value={formData.buildingPermitNo}
                    onChange={(e) =>
                      updateField('buildingPermitNo', e.target.value)
                    }
                    placeholder="例：(112)投府建使字第○○號（G3類組）"
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="block text-base font-semibold text-slate-800">
                    機構總樓地板面積（平方公尺）
                  </span>
                  <input
                    type="text"
                    value={formData.floorAreaSqm}
                    onChange={(e) => updateField('floorAreaSqm', e.target.value)}
                    placeholder="例：95.5（如驗光所獨立設 ≥ 20 ㎡）"
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="block text-base font-semibold text-slate-800">
                    醫療／感染性廢棄物清運機構及合約
                  </span>
                  <input
                    type="text"
                    value={formData.wasteContractor}
                    onChange={(e) =>
                      updateField('wasteContractor', e.target.value)
                    }
                    placeholder="例：○○環保公司（合約編號○○）"
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="block text-base font-semibold text-slate-800">
                    轄區初勘衛生所
                  </span>
                  <input
                    type="text"
                    value={formData.healthStationName}
                    onChange={(e) =>
                      updateField('healthStationName', e.target.value)
                    }
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-teal-700 focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="block text-base font-semibold text-slate-800">
                    預計／實地初勘日期
                  </span>
                  <input
                    type="date"
                    value={formData.inspectionDate}
                    onChange={(e) =>
                      updateField('inspectionDate', e.target.value)
                    }
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-teal-700 focus:outline-none"
                  />
                </label>
              </div>
            </div>
          )}

          {activeStep === 4 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="space-y-1">
                  <h2 className="text-xl font-bold text-slate-900">
                    步驟 4：應檢附文件確認與匯出列印 PDF
                  </h2>
                  <p className="text-base text-slate-600">
                    勾選已備妥的送件附件（將同步印出於 PDF 申請書第四大項），確認無誤後即可下載成
                    A4 PDF 檔。
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleSyncFromChecklist}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-teal-700 bg-teal-50 px-3.5 py-2 text-base font-medium text-teal-900 transition-colors hover:bg-teal-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                >
                  <ListChecks className="h-4 w-4" aria-hidden="true" />
                  從檢核進度帶入已備妥文件
                </button>
              </div>

              <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200">
                {ATTACHMENT_OPTIONS.map((opt) => {
                  const checked = Boolean(formData.attachments[opt.id]);
                  return (
                    <li key={opt.id}>
                      <label className="flex min-h-[48px] cursor-pointer items-center gap-3 px-4 py-2.5 hover:bg-slate-50">
                        <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => handleToggleAttachment(opt.id)}
                            className="peer sr-only"
                          />
                          <span
                            aria-hidden="true"
                            className={`flex h-5 w-5 items-center justify-center rounded border transition-colors ${
                              checked
                                ? 'border-emerald-600 bg-emerald-600 text-white'
                                : 'border-slate-400 bg-white text-transparent'
                            }`}
                          >
                            <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                          </span>
                        </span>
                        <span className="text-base text-slate-900">
                          {opt.label}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>

              <label className="block space-y-1.5">
                <span className="block text-base font-semibold text-slate-800">
                  申請補充說明（選填，將列印於申請書備註）
                </span>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => updateField('notes', e.target.value)}
                  placeholder="例：聯合執業共 2 位醫師、或建物免變更用途說明等"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
                />
              </label>
            </div>
          )}

          {/* Wizard Footer Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
            <div className="flex items-center gap-2">
              {!confirmClearForm ? (
                <button
                  type="button"
                  onClick={() => setConfirmClearForm(true)}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base font-medium text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  清空表單
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onChangeForm(DEFAULT_FORM_DATA);
                      setConfirmClearForm(false);
                      setPdfFeedback('已清空申請表欄位。');
                    }}
                    className="min-h-[44px] rounded-lg bg-red-600 px-3.5 py-2 text-base font-semibold text-white hover:bg-red-700"
                  >
                    確定清空
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearForm(false)}
                    className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base font-medium text-slate-700 hover:bg-slate-50"
                  >
                    取消
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={activeStep === 1}
                onClick={() =>
                  setActiveStep((prev) => Math.max(1, prev - 1) as FormStep)
                }
                className="min-h-[44px] whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-base font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                上一步
              </button>

              {activeStep < 4 ? (
                <button
                  type="button"
                  onClick={() =>
                    setActiveStep((prev) => Math.min(4, prev + 1) as FormStep)
                  }
                  className="min-h-[44px] whitespace-nowrap rounded-lg bg-teal-700 px-5 py-2 text-base font-semibold text-white hover:bg-teal-800"
                >
                  下一步
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-teal-700 px-5 py-2 text-base font-semibold text-white hover:bg-teal-800"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  下載 PDF 檔
                </button>
              )}

              {returnContext && (
                <button
                  type="button"
                  onClick={onConfirmAndReturn}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-emerald-700 px-4 py-2 text-base font-semibold text-white hover:bg-emerald-800"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  確認並返回檢核
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Right Live A4 Application Sheet Preview (also used for @media print) */}
        <section
          aria-label="南投縣申請表列印預覽"
          className="print-only-sheet rounded-xl border border-slate-200 bg-white p-6 xl:col-span-6"
        >
          <div className="no-print mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-lg font-bold text-slate-900">
              A4 申請書即時預覽
            </h2>
            <span className="text-sm text-slate-500">
              匯出 PDF 與本預覽內容同步
            </span>
          </div>

          <div className="space-y-4 text-sm text-slate-900">
            <div className="border-b-2 border-slate-900 pb-3 text-center">
              <h3 className="text-lg font-bold text-slate-950">
                南投縣政府衛生局受理醫療（事）／護理機構開業登記申請書
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                申請事由：{formData.applicationPurpose} ｜ 機構類別：
                {CATEGORY_LABELS[formData.category]}（{formData.subType || '一般'}
                ）
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-slate-700 text-left text-sm">
                <tbody>
                  <tr>
                    <th className="w-28 border border-slate-400 bg-slate-100 px-2.5 py-2 font-semibold">
                      機構名稱
                    </th>
                    <td className="border border-slate-400 px-2.5 py-2">
                      {formData.institutionName || '（待填）'}
                    </td>
                    <th className="w-28 border border-slate-400 bg-slate-100 px-2.5 py-2 font-semibold">
                      聯絡電話
                    </th>
                    <td className="border border-slate-400 px-2.5 py-2">
                      {formData.phone || '（待填）'}
                    </td>
                  </tr>
                  <tr>
                    <th className="border border-slate-400 bg-slate-100 px-2.5 py-2 font-semibold">
                      執業地址
                    </th>
                    <td
                      colSpan={3}
                      className="border border-slate-400 px-2.5 py-2"
                    >
                      南投縣{formData.township}
                      {formData.streetAddress || '（門牌地址待填）'}
                    </td>
                  </tr>
                  <tr>
                    <th className="border border-slate-400 bg-slate-100 px-2.5 py-2 font-semibold">
                      申請生效日
                    </th>
                    <td className="border border-slate-400 px-2.5 py-2">
                      {formData.plannedOpenDate || '（待填）'}
                    </td>
                    <th className="border border-slate-400 bg-slate-100 px-2.5 py-2 font-semibold">
                      科別／事由
                    </th>
                    <td className="border border-slate-400 px-2.5 py-2">
                      {formData.departmentsOrScope || '（待填）'}
                    </td>
                  </tr>
                  <tr>
                    <th className="border border-slate-400 bg-slate-100 px-2.5 py-2 font-semibold">
                      負責人姓名
                    </th>
                    <td className="border border-slate-400 px-2.5 py-2">
                      {formData.directorName || '（待填）'}
                    </td>
                    <th className="border border-slate-400 bg-slate-100 px-2.5 py-2 font-semibold">
                      證書字號
                    </th>
                    <td className="border border-slate-400 px-2.5 py-2">
                      {formData.certificateNumber || '（待填）'}
                    </td>
                  </tr>
                  <tr>
                    <th className="border border-slate-400 bg-slate-100 px-2.5 py-2 font-semibold">
                      所屬公會
                    </th>
                    <td className="border border-slate-400 px-2.5 py-2">
                      {formData.associationName}{' '}
                      {formData.associationMemberNo
                        ? `(${formData.associationMemberNo})`
                        : ''}
                    </td>
                    <th className="border border-slate-400 bg-slate-100 px-2.5 py-2 font-semibold">
                      執業人數／費
                    </th>
                    <td className="font-tabular border border-slate-400 px-2.5 py-2">
                      {isFeeExemptPurpose
                        ? `${formData.practitionerCount} 名（免收規費）`
                        : `${formData.practitionerCount} 名（共 NT$${fees.totalFee.toLocaleString()}）`}
                    </td>
                  </tr>
                  <tr>
                    <th className="border border-slate-400 bg-slate-100 px-2.5 py-2 font-semibold">
                      建物／面積
                    </th>
                    <td className="border border-slate-400 px-2.5 py-2">
                      {formData.ownershipType}
                      {formData.floorAreaSqm
                        ? `・${formData.floorAreaSqm} ㎡`
                        : ''}
                    </td>
                    <th className="border border-slate-400 bg-slate-100 px-2.5 py-2 font-semibold">
                      初勘衛生所
                    </th>
                    <td className="border border-slate-400 px-2.5 py-2">
                      {formData.healthStationName}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="space-y-1.5">
              <p className="font-bold text-slate-900">
                應檢附文件自主檢核清單：
              </p>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {ATTACHMENT_OPTIONS.map((opt) => {
                  const checked = Boolean(formData.attachments[opt.id]);
                  return (
                    <div
                      key={opt.id}
                      className="flex items-start gap-2 rounded border border-slate-200 px-2.5 py-1.5"
                    >
                      <span className="font-mono font-bold text-teal-800">
                        {checked ? '☑' : '☐'}
                      </span>
                      <span className="text-xs leading-snug text-slate-800">
                        {opt.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {formData.notes.trim() && (
              <div className="rounded border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-800">
                <span className="font-semibold">申請補充說明：</span>
                {formData.notes.trim()}
              </div>
            )}

            <div className="grid grid-cols-3 gap-2 pt-2 text-xs">
              <div className="rounded border border-slate-400 p-2.5">
                <p className="font-semibold text-slate-900">
                  機構印信及負責人簽章
                </p>
                <p className="mt-8 text-slate-500">印信／簽章處</p>
              </div>
              <div className="rounded border border-slate-400 p-2.5">
                <p className="font-semibold text-slate-900">
                  轄區衛生所初勘核章
                </p>
                <p className="mt-8 text-slate-500">承辦人／主任核章</p>
              </div>
              <div className="rounded border border-slate-400 p-2.5">
                <p className="font-semibold text-slate-900">
                  南投縣政府衛生局複審
                </p>
                <p className="mt-8 text-slate-500">醫政科收件核章</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
