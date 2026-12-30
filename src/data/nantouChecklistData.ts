export type ApplicationType = '開業' | '變更' | '歇業';

export interface LegalLink {
  label: string;
  url: string;
}

export interface ChecklistSubCondition {
  id: string;
  section?: string;
  label: string;
  requiredMark?: boolean;
  legalBasis?: string;
  legalLinks?: LegalLink[];
  note?: string;
}

export interface ChecklistCondition {
  id: string;
  label: string;
  note?: string;
  legalBasis?: string;
  legalLinks?: LegalLink[];
  isFormCondition?: boolean;
  targetPurpose?: '新設立開業登記' | '登記事項變更' | '歇業申請';
  // 可向下展開的次級檢核項目（次級檢核全部完成時，此主項目同步完成）
  subConditions?: ChecklistSubCondition[];
  attachmentPdfUrl?: string;
  attachmentPdfLabel?: string;
}

export interface ApplicationItem {
  id: string;
  title: string;
  applicationType: ApplicationType;
  subType?: string;
  checklistFormName?: string;
  summary: string;
  reference: string;
  legalSummary: string;
  conditions: ChecklistCondition[];
}

export interface InstitutionCategory {
  id: 'hospital' | 'clinic' | 'allied' | 'nursing';
  name: string;
  shortName: string;
  subTypes?: string[];
  description: string;
  authority: string;
  portalUrl: string;
  items: ApplicationItem[];
}

// 全國法規資料庫（law.moj.gov.tw）與衛福部／衛生局官方連結對照表
const mojSearch = (keyword: string) =>
  `https://law.moj.gov.tw/Law/LawSearchResult.aspx?ty=ONEBAR&kw=${encodeURIComponent(keyword)}`;

export const LAW_LINKS = {
  medicalCareAct: {
    label: '全國法規資料庫：醫療法',
    url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=L0020021',
  },
  medicalCareRules: {
    label: '全國法規資料庫：醫療法施行細則',
    url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=L0020023',
  },
  medicalStandards: {
    label: '全國法規資料庫：醫療機構設置標準',
    url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?PCODE=L0020025',
  },
  physiciansAct: {
    label: '全國法規資料庫：醫師法',
    url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=L0020001',
  },
  nursingAct: {
    label: '全國法規資料庫：護理人員法',
    url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=L0020166',
  },
  nursingStandards: {
    label: '全國法規資料庫：護理機構分類設置標準',
    url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=L0020035',
  },
  nursingPermitRules: {
    label: '全國法規資料庫：護理機構設置或擴充許可辦法',
    url: mojSearch('護理機構設置或擴充許可辦法'),
  },
  ltcAct: {
    label: '全國法規資料庫：長期照顧服務法',
    url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=L0070040',
  },
  mentalHealthAct: {
    label: '全國法規資料庫：精神衛生法',
    url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=L0020030',
  },
  optometristAct: {
    label: '全國法規資料庫：驗光人員法',
    url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=L0020190',
  },
  optometryStandards: {
    label: '全國法規資料庫：驗光所設置標準',
    url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=L0020193',
  },
  medTechAct: {
    label: '全國法規資料庫：醫事檢驗師法',
    url: mojSearch('醫事檢驗師法'),
  },
  medTechStandards: {
    label: '全國法規資料庫：醫事檢驗所設置標準',
    url: mojSearch('醫事檢驗所設置標準'),
  },
  radiologyAct: {
    label: '全國法規資料庫：醫事放射師法',
    url: mojSearch('醫事放射師法'),
  },
  radiologyStandards: {
    label: '全國法規資料庫：醫事放射所設置標準',
    url: mojSearch('醫事放射所設置標準'),
  },
  ptAct: {
    label: '全國法規資料庫：物理治療師法',
    url: mojSearch('物理治療師法'),
  },
  ptStandards: {
    label: '全國法規資料庫：物理治療所設置標準',
    url: mojSearch('物理治療所設置標準'),
  },
  otAct: {
    label: '全國法規資料庫：職能治療師法',
    url: mojSearch('職能治療師法'),
  },
  otStandards: {
    label: '全國法規資料庫：職能治療所設置標準',
    url: mojSearch('職能治療所設置標準'),
  },
  slpAct: {
    label: '全國法規資料庫：語言治療師法',
    url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=L0020135',
  },
  slpStandards: {
    label: '全國法規資料庫：語言治療所設置標準',
    url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=L0020171',
  },
  audiologistAct: {
    label: '全國法規資料庫：聽力師法',
    url: mojSearch('聽力師法'),
  },
  audiologyStandards: {
    label: '全國法規資料庫：聽力所設置標準',
    url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=L0020172',
  },
  dentalTechAct: {
    label: '全國法規資料庫：牙體技術師法',
    url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=L0020167',
  },
  dentalTechStandards: {
    label: '全國法規資料庫：牙體技術所設置標準',
    url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=L0020175',
  },
  denturistRules: {
    label: '全國法規資料庫：鑲牙生管理辦法',
    url: mojSearch('鑲牙生管理辦法'),
  },
  respiratoryAct: {
    label: '全國法規資料庫：呼吸治療師法',
    url: mojSearch('呼吸治療師法'),
  },
  homeRespStandards: {
    label: '全國法規資料庫：居家呼吸照護所設置標準',
    url: mojSearch('居家呼吸照護所設置標準'),
  },
  medDevicesAct: {
    label: '全國法規資料庫：醫療器材管理法',
    url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=L0030106',
  },
  wasteAct: {
    label: '全國法規資料庫：廢棄物清理法',
    url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=O0050001',
  },
  radiationAct: {
    label: '全國法規資料庫：游離輻射防護法',
    url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=J0130001',
  },
  continuingEduRules: {
    label: '全國法規資料庫：醫事人員執業登記及繼續教育辦法',
    url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=L0020181',
  },
  mohwSearch: {
    label: '衛福部醫事查詢系統',
    url: 'https://ma.mohw.gov.tw/',
  },
  ntshbPortal: {
    label: '南投縣政府衛生局官網',
    url: 'https://www.ntshb.gov.tw/',
  },
  serviceManualPdf: {
    label: '南投縣衛生局為民服務手冊 v4（PDF）',
    url: '/assets/aistudio/_____________________________v4_40e8ee68.pdf',
  },
} as const satisfies Record<string, LegalLink>;

export const APPLICATION_TYPES: ApplicationType[] = ['開業', '變更', '歇業'];

export const NANTOU_TOWNSHIPS = [
  '南投市',
  '埔里鎮',
  '草屯鎮',
  '竹山鎮',
  '集集鎮',
  '名間鄉',
  '鹿谷鄉',
  '中寮鄉',
  '魚池鄉',
  '國姓鄉',
  '水里鄉',
  '信義鄉',
  '仁愛鄉',
] as const;

export const NANTOU_HEALTH_CATEGORIES: InstitutionCategory[] = [
  {
    id: 'hospital',
    name: '醫院',
    shortName: '醫院',
    subTypes: ['綜合醫院', '專科醫院', '精神科醫院'],
    description:
      '涵蓋醫院之開業設立、登記事項變更及歇業停業申辦，納入醫院基本設施實地勘查表與感控、急救、無障礙自評項目。',
    authority: '南投縣政府衛生局醫政科',
    portalUrl: 'https://www.ntshb.gov.tw/',
    items: [
      {
        id: 'hospital-open-permit',
        title: '醫院設立許可、開業申請書與負責醫師資格',
        applicationType: '開業',
        checklistFormName: '南投縣醫療機構開業／執業申請書',
        summary:
          '取得設立／擴充許可函件後，提具開業申請書及負責醫師證書、公會證明送南投縣政府衛生局登記。',
        reference: '南投縣政府衛生局（ntshb.gov.tw）便民服務・醫政業務表單',
        legalSummary:
          '《醫療法》第 14 條、第 15 條第 1 項；《醫療機構設置標準》第 2 條、第 3 條及附表一',
        conditions: [
          {
            id: 'hospital-open-1',
            label: '取得衛生主管機關核准之醫院設立或擴充許可函件與籌設計畫書',
            legalBasis: '《醫療法》第 14 條（醫院設立或擴充應經主管機關許可）',
            note: '含核定診療科別、急性／慢性一般病床數及法人登記文件。',
          },
          {
            id: 'hospital-open-2',
            label: '提具「南投縣政府衛生局受理醫療機構開業／醫事人員執業申請書」',
            legalBasis: '《醫療法》第 15 條第 1 項（申請核准登記發給開業執照）',
            note: '須蓋妥醫院機構印信及院長（負責醫師）私章。',
            isFormCondition: true,
            targetPurpose: '新設立開業登記',
          },
          {
            id: 'hospital-open-3',
            label: '備齊負責醫師身分證影本、醫師證書與專科證書正影本及相片',
            legalBasis: '《醫療法》第 18 條（醫療機構應置負責醫師一人，負督導責任）',
            note: '並須符合中央主管機關規定之專科或訓練資歷條件。',
          },
          {
            id: 'hospital-open-4',
            label:
              '取得南投縣醫師公會會員證明及繳交開業執照規費（依一般病床總床數：100 床以下 1,500 元；100 床以上 2,000 元）',
            legalBasis:
              '《醫師法》第 9 條（執業應加入所在地醫師公會）；南投縣衛生局為民服務手冊 v4（p.4、p.7、p.10）規費基準',
            legalLinks: [LAW_LINKS.physiciansAct, LAW_LINKS.serviceManualPdf],
          },
        ],
      },
      {
        id: 'hospital-open-facility',
        title: '醫院建築設置標準、消防安全與人力清冊',
        applicationType: '開業',
        checklistFormName: '醫療機構基本設施實地勘查表（醫院）',
        summary:
          '確認病房面積、緊急供電、消防竣工查驗及各類醫事人員配置符合醫院設置基準（預估處理期限約 7–14 個工作天）。',
        reference: '南投縣政府聯合會勘基準・為民服務手冊 v4（p.4、p.8–9）',
        legalSummary: '《醫療機構設置標準》第 3 條至第 8 條及附表一（醫院設置基準表）',
        conditions: [
          {
            id: 'hospital-open-fac-1',
            label: '取得符合醫院用途（F1 醫療類組）建築物使用執照及室內裝修合格證明',
            legalBasis:
              '《醫療機構設置標準》第 3 條及附表一（院舍建築與病房設施規範）；申請前請先洽南投縣政府建設處使用管理科確認用途（手冊 p.4、p.8）',
            legalLinks: [LAW_LINKS.medicalStandards, LAW_LINKS.serviceManualPdf],
          },
          {
            id: 'hospital-open-fac-2',
            label:
              '完成消防安全設備竣工查驗（每層樓至少 1 支有效期限內滅火器、逃生燈、緊急照明燈、2–6 樓避難緩降機）、未妨礙防火避難切結及平面配置圖（長寬公尺、面積平方公尺）',
            legalBasis: '《醫療機構設置標準》附表一（手術室、產房、急診室及病房淨面積規定）',
            note: '增建、違建、花臺、陽臺、平臺、騎樓均不可計入營業面積；須以固定隔牆隔至天花板且不得私自打通。',
          },
          {
            id: 'hospital-open-fac-3',
            label: '備妥全院醫師、護理師、藥師、醫檢及放射人員名冊、繼續教育學分證明與執業登記（每位 300 元）',
            legalBasis: '《醫療機構設置標準》附表一（各病床規模之最低醫事人員配置比例）',
            note: '含事業廢棄物清理計畫書核備函及生物醫療廢棄物清運合約。',
          },
        ],
      },
      {
        id: 'hospital-open-inspection',
        title: '醫院感控、急救、無障礙與病歷安全實地查核表',
        applicationType: '開業',
        checklistFormName: '醫院開業實地勘查自評表（感控／急救／無障礙）',
        summary:
          '依實地勘查表檢核手部衛生、廢棄物桶規格、急救氧氣與藥品效期、無障礙動線及病歷隱私保存。',
        reference: '南投縣政府衛生局實地勘查作業・感控及醫療設施查核基準',
        legalSummary:
          '《醫療機構設置標準》第 3 條附表一；《醫療法》第 67、70 條（病歷製作與保存安全）',
        conditions: [
          {
            id: 'hospital-open-insp-1',
            label: '各出入口、護理站及診間備妥乾／濕洗手設備與正確洗手海報，感染性垃圾桶採腳踏或感應式加蓋（禁用搖擺式上蓋）',
            legalBasis: '《醫療機構設置標準》衛生安全設施規定及感控查核基準',
          },
          {
            id: 'hospital-open-insp-2',
            label: '急救設備（氧氣、甦醒袋 Ambu、抽吸設備）及急救藥品箱齊備且具效期定期盤點簽名紀錄',
            legalBasis: '《醫療機構設置標準》附表一（醫院急診及急救裝備規定）',
          },
          {
            id: 'hospital-open-insp-3',
            label: '無障礙通道（輪椅／病床雙向通行）、無障礙電梯及衛浴扶手與緊急求助鈴檢測正常',
            legalBasis: '《建築物無障礙設施設計規範》及《醫療機構設置標準》空間動線規定',
          },
          {
            id: 'hospital-open-insp-4',
            label: '現場市招名稱與核准登記完全一致、醫療器材衛福部許可證字號備查，且病歷室具備上鎖防潮防火防護',
            legalBasis: '《醫療法》第 17 條（市招名稱管理）、第 70 條（病歷安全保存）',
          },
        ],
      },
      {
        id: 'hospital-change',
        title: '醫院登記事項變更申請（負責人／科別／床數／名稱）',
        applicationType: '變更',
        checklistFormName: '醫療機構變更登記申請書暨變更自評表',
        summary:
          '醫院名稱、負責醫師、診療科別、病床數或院舍面積變更時，須於法定期限內報請核准變更登記。',
        reference: '南投縣政府衛生局（ntshb.gov.tw）醫療機構變更登記須知',
        legalSummary: '《醫療法》第 15 條第 1 項（登記事項變更應於事實發生日起 30 日內辦理）',
        conditions: [
          {
            id: 'hospital-change-1',
            label: '提具變更申請書，敘明原登記事項與擬變更項目及內容',
            legalBasis: '《醫療法》第 15 條第 1 項（事實發生之日起 30 日內辦理變更登記）',
            isFormCondition: true,
            targetPurpose: '登記事項變更',
          },
          {
            id: 'hospital-change-2',
            label: '檢附原領醫院開業執照正本、公會異動證明及新任負責人資格文件（若異動）',
            legalBasis: '《醫療法施行細則》第 8 條（變更登記應換發開業執照）',
          },
          {
            id: 'hospital-change-3',
            label: '涉及增設科別、擴充病床或變更院址者，檢附擴充許可函及新空間實地勘查自評表',
            legalBasis: '《醫療法》第 14 條、第 23 條第 4 項（遷移準用設立開業規定）',
          },
        ],
      },
      {
        id: 'hospital-close',
        title: '醫院歇業／停業備查、執照繳銷與病歷處理',
        applicationType: '歇業',
        checklistFormName: '醫療機構歇（停）業申請書',
        summary:
          '醫院結束營業或暫停營業時，應於 30 日內報請衛生局備查並妥善處置病歷與管制藥品。',
        reference: '南投縣政府衛生局醫療機構歇（停）業申辦流程',
        legalSummary: '《醫療法》第 23 條第 1 至 3 項、第 70 條（病歷保存與交接規定）',
        conditions: [
          {
            id: 'hospital-close-1',
            label: '於事實發生後 30 日內提具歇業／停業申請書報請備查',
            legalBasis: '《醫療法》第 23 條第 1、2 項（30 日內報備；停業以 1 年為限，逾 1 年應歇業）',
            isFormCondition: true,
            targetPurpose: '歇業申請',
          },
          {
            id: 'hospital-close-2',
            label:
              '繳回原領醫院開業執照正本（遺失附具結書）及所屬醫事人員離職／歇業執照辦理全員同步歇業',
            legalBasis: '《醫療法》第 23 條第 3 項（未依限辦理歇業得逕予註銷開業執照）',
          },
          {
            id: 'hospital-close-3',
            label:
              '拆除原址市招（拍照佐證）、至衛生局「藥政及毒品防制科」結清管制藥品（無者免附）、完成病歷交接保存與廢棄物清運結案',
            legalBasis: '《醫療法》第 70 條第 3 項（醫療機構歇業時病歷應依規定保存或移交）',
            note: '歇業前必做 3 件事：拆市招、結清管制藥品、全員同步歇業（手冊 p.11）。',
          },
        ],
      },
      {
        id: 'hospital-suspend-resume',
        title: '醫院停業／復業獨立申請（期限最長 1 年・免規費）',
        applicationType: '歇業',
        checklistFormName: '南投縣醫療（事）機構停業／復業申請書',
        summary:
          '暫停營業（停業）或原核准停業屆滿前恢復營業（復業）應分開申辦，停業／復業均免繳規費。',
        reference: '南投縣政府衛生局為民服務手冊 v4（p.11）',
        legalSummary: '《醫療法》第 23 條第 1、2 項（停業期間以 1 年為限，逾期應歇業）',
        conditions: [
          {
            id: 'hospital-sr-1',
            label: '停業申請：提具停業申請書（敘明停業起迄日期）、公會異動證明、負責醫師證書影本及代理人資格同意書（如有代理）',
            legalBasis: '《醫療法》第 23 條第 1、2 項（停業以 1 年為原則，逾期限未復業或展延應辦歇業）',
            note: '停業期間免費辦理；如由他人代理負責人，須檢附符合代理資格醫師同意書。',
            legalLinks: [LAW_LINKS.medicalCareAct, LAW_LINKS.serviceManualPdf],
          },
          {
            id: 'hospital-sr-2',
            label: '復業申請：於原核准停業期限屆滿前或復業前，提具復業申請書（勾選期滿或原因消滅）、公會異動證明及負責醫師證書影本',
            legalBasis: '《醫療法》第 23 條第 1 項（復業應報原發開業執照機關備查）',
            legalLinks: [LAW_LINKS.medicalCareAct, LAW_LINKS.serviceManualPdf],
          },
        ],
      },
    ],
  },
  {
    id: 'clinic',
    name: '診所',
    shortName: '診所',
    subTypes: ['西醫診所', '牙醫診所', '中醫診所'],
    description:
      '涵蓋西醫、牙醫及中醫診所之開業、變更及歇業申請，完整納入南投縣「診所設立（變更）申請自評表」及「醫療機構基本設施實地勘查表」逐項查核內容。',
    authority: '南投縣政府衛生局醫政科／各鄉鎮市衛生所',
    portalUrl: 'https://www.ntshb.gov.tw/',
    items: [
      {
        id: 'clinic-open-app',
        title: '診所開業申請書、基本資料卡與負責醫師資格',
        applicationType: '開業',
        checklistFormName: '南投縣醫療機構開業申請書・醫療機構基本資料卡',
        summary:
          '備妥南投縣診所開業申請書、基本資料卡、負責醫師訓練證明及公會會員證件。',
        reference: '南投縣政府衛生局（ntshb.gov.tw）診所開業應備表件',
        legalSummary: '《醫療法》第 15 條、第 18 條第 2 項（診所負責醫師資格年資）',
        conditions: [
          {
            id: 'clinic-open-1',
            label: '提具「南投縣政府衛生局受理醫療機構開業／醫事人員執業申請書」1 份',
            legalBasis: '《醫療法》第 15 條第 1 項（開業應向衛生局申請核准登記）',
            note: '須蓋妥診所機構印章及負責醫師私章（實地勘查當日亦須備私章及紅色印泥）。',
            isFormCondition: true,
            targetPurpose: '新設立開業登記',
          },
          {
            id: 'clinic-open-2',
            label: '填妥「醫療機構基本資料卡」及「診所設立（變更）申請自評表」',
            legalBasis: '《醫療機構設置標準》第 9 條（診所設置標準應符合附表七規定）',
            note: '請展開下方次級檢核逐一核對「診療科別、人員、基本設施、其他」各項自評標準（標示「＊」為自評表必填項目），次級檢核全數完成後本項即自動達成。',
            attachmentPdfUrl: '/assets/aistudio/1-05__________________11387a18.pdf',
            attachmentPdfLabel: '檢視「南投縣政府衛生局診所設立（變更）申請自評表」原表 PDF',
            subConditions: [
              {
                id: 'clinic-open-2-sub-0',
                section: '表頭與基本資料',
                requiredMark: true,
                label: '填妥「醫療機構基本資料卡」及自評表表頭（醫療機構名稱、地址、負責醫師姓名、聯絡人、電話）',
                note: '自評表內「＊」記號為必填項目，其餘依實際設置情況據實填寫；表尾須簽章並填寫日期。',
              },
              {
                id: 'clinic-open-2-sub-1',
                section: '一、診療科別',
                requiredMark: true,
                label: '填寫設置科別（西／中／牙醫一般科或專科）、診間間數、市招符合及是否為聯合診所（檢附共同契約書）',
                legalBasis: '依負責醫師所屬專科別核准，各診療科別應有專科醫師 1 人以上；聯合診所為二家以上醫療機構在同一地址設置，須送共同契約書。',
                legalLinks: [LAW_LINKS.medicalStandards, LAW_LINKS.medicalCareAct],
                note: '對應自評表「現況資料」＊1～＊5 並勾選自評合格／不合格。',
              },
              {
                id: 'clinic-open-2-sub-2',
                section: '二、人員（一）醫師',
                requiredMark: true,
                label: '填妥負責醫師（應經二年以上醫師訓練）及各科專科醫師姓名、專科證書字號與醫師配置',
                legalBasis: '一般／中／牙醫診所應有醫師 1 人以上；專科診所應有該科專科醫師 1 人以上；設血液透析床者，每 15 床（台）應有醫師 1 名。',
                legalLinks: [LAW_LINKS.medicalStandards, LAW_LINKS.physiciansAct],
                note: '對應自評表＊1 負責醫師姓名、＊2 專科醫師姓名／科別與證書字號。',
              },
              {
                id: 'clinic-open-2-sub-3',
                section: '二、人員（二）護理人員',
                requiredMark: true,
                label: '填報醫師與護理人員數並確認均已執業登記（門診每 2 診間應有 1 人；觀察病床／手術室／產房／供應室應有 1 人；產科或血液透析床每 4 床應有 1 人）',
                legalBasis: '未設護理人員者，護理工作之執行應符合護理人員專業法規；設有產科病房、嬰兒室者全天 24 小時應有護理人員提供服務。',
                legalLinks: [LAW_LINKS.medicalStandards, LAW_LINKS.nursingAct],
                note: '對應自評表＊1 醫師人數、＊2 護理人員數及＊上述人員均已執業登記（是／否）。',
              },
              {
                id: 'clinic-open-2-sub-4',
                section: '二、人員（三）其他人員',
                requiredMark: false,
                label: '依業務需要填報物理／職能／語言／醫檢／放射／藥事／聽力／中藥人員（藥事法第 103 條第 1 項）／齒模及牙體技術人員人數與執業登記',
                legalBasis: '診所視業務需要設置物理治療、職能治療、語言治療、檢驗、放射、調劑、聽覺評估、復健等設施，除由醫師親自執行者外，應各設置所屬項目專業人員 1 人。',
                legalLinks: [LAW_LINKS.medicalStandards, LAW_LINKS.continuingEduRules],
                note: '確認第 1～10 類專業人員人數及上列人員均已執業登記。',
              },
              {
                id: 'clinic-open-2-sub-5',
                section: '三、設施（一）基本設施－核心項目',
                requiredMark: true,
                label: '確認獨立診療室及候診場所（含適當隔音、入口門與檢查處置隔簾）、觀察病床（9 床以下）、病歷專人管理（電子病歷免）、洗手及急救設備藥品',
                legalBasis: '《醫療機構設置標準》第 9 條附表七（診療室及藥局應有手部衛生／洗手設備，並依業務內容備有急救設備及急救藥品）。',
                note: '對應自評表＊診療室／候診場所、＊觀察病床數、＊2 專人管理病歷、＊3 診間及藥局洗手設備、＊4 急救設備及藥品。',
              },
              {
                id: 'clinic-open-2-sub-6',
                section: '三、設施（一）基本設施－選設與外包',
                requiredMark: false,
                label: '依實際設立勾選藥局（獨立區隔 ≥6㎡、洗滌設備、專用冷藏冰箱置溫度計）、檢驗／放射（原委會防護合格與設備執照）、門診手術／產房／洗腎／復健設施（無障礙勘驗合格函）及外包業務',
                legalBasis: '復健治療設施：物理 ≥45㎡、職能 ≥30㎡、併設 ≥60㎡、語言或聽覺 ≥15㎡，須附縣府無障礙設施勘驗合格函；門診手術室與血液透析室須具備規定週邊與急救設備。',
                legalLinks: [LAW_LINKS.medicalStandards, LAW_LINKS.radiationAct],
                note: '對應自評表「三、設施」現況資料 1（選設勾選）、4～5 原委會紀錄與執照、7 復健無障礙函、8 是否有外包業務。',
              },
              {
                id: 'clinic-open-2-sub-7',
                section: '四、其他－建物構造、環境衛生與消防',
                requiredMark: true,
                label: '確認建築物符合規定（G3 使用執照／南投縣免辦理變更使用執照規則／60 年 12 月 22 日前舊建物證明）、環境寬敞通風採光、病媒防治、2 支滅火器消防設施及必要時緊急供電',
                legalBasis: '建築物構造符合建築法有關規定；設有門診手術室、產房、嬰兒室者，應有緊急供電設備。',
                legalLinks: [LAW_LINKS.medicalStandards, LAW_LINKS.serviceManualPdf],
                note: '對應自評表「四、其他」1、＊1、＊2、＊3 及（視需要）＊4 緊急供電設備。',
              },
              {
                id: 'clinic-open-2-sub-8',
                section: '四、其他－消毒、水質、廢棄物與填表簽章',
                requiredMark: true,
                label: '確認清潔消毒設備與醫療廢棄物委託處理合約（設 3 科別以上須提報環保局事業廢棄物清理計畫書）、牙醫漱口水質合格，並完成表尾填表人簽章與填表日期',
                legalBasis: '牙醫診所漱口用水應符合飲用水水質標準之規定；醫療廢棄物須妥善處理並備委託處理合約。',
                legalLinks: [LAW_LINKS.wasteAct, LAW_LINKS.medicalStandards],
                note: '對應自評表「四、其他」5、＊6 及頁尾「填表人簽章／填表日期」。',
              },
            ],
          },
          {
            id: 'clinic-open-3',
            label:
              '備齊負責醫師身分證影本、醫師證書正影本及首次任負責醫師且無專科證書者之 2 年訓練證明（西醫師須為教學醫院訓練滿 2 年）',
            legalBasis: '《醫療法》第 18 條第 2 項（擔任負責醫師須經中央主管機關指定醫院訓練 2 年以上）',
            note: '並備齊最近 3 個月內 1 吋及 2 吋正面脫帽半身相片各 1 張。',
            legalLinks: [LAW_LINKS.medicalCareAct],
          },
          {
            id: 'clinic-open-4',
            label:
              '取得南投縣醫師（牙／中醫師）公會會員證明正本、繼續教育學分證明（若有）及開業規費 1,000 元',
            legalBasis: '《醫師法》第 9 條；所聘護理師或藥師須同步辦妥執業登記（每位 300 元）',
            note: '申請健保特約者另備「全民健康保險特約診所基本資料表」；聯合診所另備共同合約書及共同責任具結書。',
            legalLinks: [LAW_LINKS.physiciansAct, LAW_LINKS.continuingEduRules],
          },
        ],
      },
      {
        id: 'clinic-open-self-eval',
        title: '診所設立自評表（市招、病歷隱私、防火避難與執照用途）',
        applicationType: '開業',
        checklistFormName: '南投縣政府衛生局診所設立（變更）申請自評表',
        summary:
          '依南投縣診所設立自評表與為民服務手冊，逐項確認建築物合法使用三擇一、租約轉租簽署、市招規範、病歷安全隱私及消防逃生。',
        reference: '南投縣政府衛生局・診所設立（變更）申請自評表／為民服務手冊 v4（p.8–9）',
        legalSummary:
          '《醫療法》第 17 條、第 70 條；《醫療機構設置標準》第 9 條附表七',
        conditions: [
          {
            id: 'clinic-open-se-1',
            label:
              '建物合法使用證明三擇一（G3 使用執照／非 G3 建設處核備之簡易免變更公文＋切結書／都市計畫前老舊建物土地使用分區、房屋稅籍、原始用水或用電證明）及房屋租約／無償同意書',
            legalBasis: '《醫療機構設置標準》附表七（獨立執業場所及建築物合法使用規範）',
            note: '租賃契約書須由「全部建物所有權人」與負責醫師共同簽署；如係轉租須另附所有權人轉租同意書（手冊 p.9）。',
            legalLinks: [LAW_LINKS.medicalStandards, LAW_LINKS.serviceManualPdf],
          },
          {
            id: 'clinic-open-se-2',
            label:
              '確認診所市招名稱與申請核准名稱完全一致，無誇大或不實醫療廣告及未核准科別；刊載學經歷須有佐證（國外學經歷須經法院公證）',
            legalBasis: '《醫療法》第 17 條、第 85 條（醫療機構名稱及市招廣告規範）',
            legalLinks: [LAW_LINKS.medicalCareAct],
          },
          {
            id: 'clinic-open-se-3',
            label: '建立紙本／電子病歷安全管理機制，病歷櫃具備上鎖、防潮、防火與防竊保護病人隱私',
            legalBasis: '《醫療法》第 67 條、第 70 條（病歷製作、保存年限及隱私安全義務）',
            legalLinks: [LAW_LINKS.medicalCareAct],
          },
          {
            id: 'clinic-open-se-4',
            label:
              '內部裝修未妨礙原建築物防火避難設施，備妥「未妨礙防火避難設施切結書」、有效期限內滅火器、逃生方向指示燈、緊急照明燈及（2 至 6 樓）避難緩降機',
            legalBasis: '《醫療機構設置標準》第 9 條及建築物公共安全消防規定',
            note: '注意：診所自評表 PDF 標註「2 支滅火器」，為民服務手冊 p.9 標註「每層樓至少 1 支有效期限內滅火器」，建議現場備齊 2 支以上以符兩表最高標準。',
            legalLinks: [LAW_LINKS.medicalStandards, LAW_LINKS.serviceManualPdf],
          },
        ],
      },
      {
        id: 'clinic-open-facility',
        title: '醫療機構基本設施實地勘查表（轄區衛生所現場查核）',
        applicationType: '開業',
        checklistFormName: '南投縣政府衛生局醫療機構基本設施實地勘查表',
        summary:
          '裝潢與市招懸掛完成後，請轄區衛生所實地核對空間面積（公尺／平方公尺）、固定隔牆、消毒滅菌、廢棄物及醫療器材許可證並簽章。',
        reference: '南投縣政府衛生局・醫療機構基本設施實地勘查表／為民服務手冊 v4（p.8–9）',
        legalSummary: '《醫療機構設置標準》第 9 條及附表七（診所設施、面積及人員配置標準）',
        conditions: [
          {
            id: 'clinic-open-fac-1',
            label:
              '繪製 A4 診所內部設置平面簡圖（各隔間長寬以「公尺」、總樓地板面積以「平方公尺」標示，無須換算坪數，空白處註明營業地址）及交通位置圖',
            legalBasis: '《醫療機構設置標準》附表七（設有調劑室者獨立面積需 ≥ 6 ㎡；觀察病床不得逾 9 床）',
            note: '增建、違建、花臺、陽臺、平臺、騎樓均不可計入營業面積；須以固定隔牆隔至天花板且具獨立出入口；相鄰兩戶不得私自打通。',
            legalLinks: [LAW_LINKS.medicalStandards, LAW_LINKS.serviceManualPdf],
          },
          {
            id: 'clinic-open-fac-2',
            label: '備齊診間乾濕洗手設施、腳踏或感應式加蓋感染性垃圾桶、器械消毒滅菌標示及急救藥箱效期紀錄',
            legalBasis: '《醫療機構設置標準》附表七及醫療機構感染管制查核項目',
            legalLinks: [LAW_LINKS.medicalStandards],
          },
          {
            id: 'clinic-open-fac-3',
            label: '備妥各項醫療器材衛福部許可證字號清冊及合法生物醫療廢棄物委託清除處理合約書',
            legalBasis: '《醫療器材管理法》及《廢棄物清理法》醫療廢棄物委託清除規定',
            legalLinks: [LAW_LINKS.medDevicesAct, LAW_LINKS.wasteAct],
          },
          {
            id: 'clinic-open-fac-4',
            label: '經轄區鄉鎮市衛生所實地勘查評定合格並完成簽章（聯合診所另附共同合約及共同責任具結書）',
            legalBasis: '《醫療法》第 15 條及南投縣衛生局分級實地勘查流程',
            legalLinks: [LAW_LINKS.medicalCareAct, LAW_LINKS.serviceManualPdf],
          },
        ],
      },
      {
        id: 'clinic-change',
        title: '診所登記事項變更與遷址（同鄉鎮市區採變更流程）',
        applicationType: '變更',
        checklistFormName: '診所變更申請自評表・基本設施實地勘查表（遷移或擴增）',
        summary:
          '診所遷移地址、更換負責醫師、增減診療科別或面積變更，須於事實發生起 30 日內申報。',
        reference: '南投縣政府衛生局（ntshb.gov.tw）診所變更登記須知／為民服務手冊 v4（p.10）',
        legalSummary: '《醫療法》第 15 條第 1 項、第 23 條第 4 項（遷移準用開業設立規定）',
        conditions: [
          {
            id: 'clinic-change-1',
            label: '於事實發生 30 日內提具診所變更登記申請書',
            legalBasis: '《醫療法》第 15 條第 1 項（逾期未辦理變更登記將依第 102 條裁罰）',
            isFormCondition: true,
            targetPurpose: '登記事項變更',
            legalLinks: [LAW_LINKS.medicalCareAct],
          },
          {
            id: 'clinic-change-2',
            label: '填妥「診所設立（變更）申請自評表」，繳交原開業執照正本、公會異動證明及換照規費（1,000 元）',
            legalBasis: '《醫療法施行細則》第 8 條（變更登記事項應換發開業執照）',
            legalLinks: [LAW_LINKS.medicalCareRules],
          },
          {
            id: 'clinic-change-3',
            label:
              '屬地址遷移者（同鄉鎮市區採變更流程），另附新址使用執照／平面圖／租約／衛生所勘查表、原址市招拆除證明、醫療廢棄物合約換約影本及負責醫師 2 吋照片 1 張',
            legalBasis: '《醫療法》第 23 條第 4 項（醫療機構遷移者，準用關於設立及開業之規定）',
            note: '原址市招必須拆除並留存照片證明（手冊 p.10）。',
            legalLinks: [LAW_LINKS.medicalCareAct, LAW_LINKS.serviceManualPdf],
          },
        ],
      },
      {
        id: 'clinic-close',
        title: '診所歇業申請、必做 3 件事與執照繳銷',
        applicationType: '歇業',
        checklistFormName: '醫療機構歇業申請書',
        summary:
          '診所結束執業時，須先完成拆市招、結清管制藥品、全員同步歇業，於 30 日內報備並繳銷執照（免費）。',
        reference: '南投縣政府衛生局為民服務手冊 v4（p.10–11）',
        legalSummary: '《醫療法》第 23 條第 1 至 3 項、第 70 條（病歷至少保存 7 年）',
        conditions: [
          {
            id: 'clinic-close-1',
            label: '於事實發生後 30 日內提具診所歇業申請書及負責醫師證書影本',
            legalBasis: '《醫療法》第 23 條第 1 項（歇業應於事實發生之日起 30 日內報請備查）',
            isFormCondition: true,
            targetPurpose: '歇業申請',
            legalLinks: [LAW_LINKS.medicalCareAct],
          },
          {
            id: 'clinic-close-2',
            label:
              '繳回原領診所開業執照正本及所屬醫師／醫事人員執業執照正本（遺失者另附具結書），全員同步辦理歇業登記',
            legalBasis: '《醫療法》第 23 條第 1 項及《醫師法》第 10 條（醫師歇業應於 30 日內報備）',
            legalLinks: [LAW_LINKS.medicalCareAct, LAW_LINKS.physiciansAct],
          },
          {
            id: 'clinic-close-3',
            label:
              '完成歇業前必做事項：拆除原址市招（拍照佐證）、至衛生局「藥政及毒品防制科」結清管制藥品（無者免附）、廢棄物清運及病歷保存安排',
            legalBasis: '《醫療法》第 70 條第 1、3 項（病歷至少保存 7 年，未成年者至成年後 7 年）',
            legalLinks: [LAW_LINKS.medicalCareAct, LAW_LINKS.serviceManualPdf],
          },
        ],
      },
      {
        id: 'clinic-suspend-resume',
        title: '診所停業／復業獨立申請（最長 1 年・免規費）',
        applicationType: '歇業',
        checklistFormName: '南投縣醫療（事）機構停業／復業申請書',
        summary:
          '診所暫停營業或停業期滿前恢復執業，須分開檢附停業或復業申請書與公會證明，免繳規費。',
        reference: '南投縣政府衛生局為民服務手冊 v4（p.11）',
        legalSummary: '《醫療法》第 23 條第 1、2 項（停業期間以 1 年為原則）',
        conditions: [
          {
            id: 'clinic-sr-1',
            label: '停業申請：提具停業申請書（敘明停業起迄日期）、公會異動證明、負責醫師證書影本；由他人代理負責人者另附代理資格醫師同意書',
            legalBasis: '《醫療法》第 23 條第 1、2 項（停業最長 1 年，逾期限未復業或展延應辦歇業）',
            legalLinks: [LAW_LINKS.medicalCareAct, LAW_LINKS.serviceManualPdf],
          },
          {
            id: 'clinic-sr-2',
            label: '復業申請：於原核准停業期限屆滿前或復業前，提具復業申請書（勾選停業期滿或原因消滅）、公會異動證明及負責醫師證書影本',
            legalBasis: '《醫療法》第 23 條第 1 項（復業應報原發開業執照機關備查）',
            legalLinks: [LAW_LINKS.medicalCareAct, LAW_LINKS.serviceManualPdf],
          },
        ],
      },
    ],
  },
  {
    id: 'allied',
    name: '醫事機構',
    shortName: '醫事機構',
    subTypes: [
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
    ],
    description:
      '完整涵蓋南投縣衛生局為民服務手冊所列 10 類醫事機構（醫檢、醫放、驗光、物治、職治、語言、聽力、牙技、鑲牙、居家呼吸照護所）之開業、變更、停復業及歇業檢核。',
    authority: '南投縣政府衛生局醫政科',
    portalUrl: 'https://www.ntshb.gov.tw/',
    items: [
      {
        id: 'allied-open-common',
        title: '醫事機構共通開業申請書與場所基本文件',
        applicationType: '開業',
        subType: '共通項目',
        checklistFormName: '南投縣醫事機構開業／人員執業申請書',
        summary:
          '十類醫事機構申請設立開業時共同適用之申請表、負責人經歷證明、公會入會與場所租賃／圖面文件。',
        reference: '南投縣政府衛生局（ntshb.gov.tw）便民服務・為民服務手冊 v4（p.5、p.8–9）',
        legalSummary:
          '各醫事人員法設立條文（《醫檢法》、《醫放法》、《驗光法》、《物治法》、《職治法》、《語治法》、《聽力法》、《牙技法》、《鑲牙生管理辦法》、《呼治法》）',
        conditions: [
          {
            id: 'allied-open-common-1',
            label: '提具「南投縣醫療（事）機構開業／人員執業申請書」並蓋機構章及負責人章',
            legalBasis: '依各醫事人員法規定，應向所在地衛生局申請核准登記發給開業執照始得營業',
            isFormCondition: true,
            targetPurpose: '新設立開業登記',
            legalLinks: [LAW_LINKS.serviceManualPdf, LAW_LINKS.ntshbPortal],
          },
          {
            id: 'allied-open-common-2',
            label: '備妥負責人身分證影本、專業證書正影本及各類法規所定執業經歷證明',
            legalBasis:
              '《驗光人員法》第 15 條第 2 項（驗光師 2 年／驗光生 5 年）；居家呼吸照護所須滿 5 年；其餘多數醫事機構滿 2 年以上',
            note: '負責人依各法規須負該機構業務督導責任（如《驗光人員法》第 16 條）。',
            legalLinks: [LAW_LINKS.optometristAct, LAW_LINKS.respiratoryAct],
          },
          {
            id: 'allied-open-common-3',
            label: '取得南投縣所屬專業公會會員證明、近 3 個月相片、繼續教育學分證明（若有）及開業執照規費 1,000 元',
            legalBasis: '各類醫事人員法執業應加入所在地公會之規定（執業執照每人規費 300 元）',
            legalLinks: [LAW_LINKS.continuingEduRules],
          },
          {
            id: 'allied-open-common-4',
            label:
              '備妥建築物合法使用證明（G3 或核備免變更）、全部所有權人簽署租約（轉租附同意書）、平面配置圖（長寬公尺、面積平方公尺）及醫療廢棄物合約（無廢棄物者免）',
            legalBasis: '各類醫事機構設置標準對於獨立出入、面積及執業紀錄保存設施之共通要求',
            note: '增建、違建、陽臺、騎樓不計入面積；每層樓至少 1 支有效滅火器、逃生指示燈與緊急照明（2–6 樓須避難緩降機）。',
            legalLinks: [LAW_LINKS.wasteAct, LAW_LINKS.serviceManualPdf],
          },
        ],
      },
      {
        id: 'allied-open-lab',
        title: '醫事檢驗所設置查核表與生物安全自評',
        applicationType: '開業',
        subType: '醫事檢驗所',
        checklistFormName: '南投縣醫事檢驗所設置查核表',
        summary:
          '依《醫事檢驗所設置標準》及醫事檢驗所設置查核表，核對作業空間區劃、手部衛生、儀器校正及廢棄物清運。',
        reference: '南投縣政府衛生局・醫事檢驗所設置查核表',
        legalSummary: '《醫事檢驗師法》第 19 條、第 20 條及《醫事檢驗所設置標準》',
        conditions: [
          {
            id: 'allied-open-lab-1',
            label: '設置查核表空間項目：具備獨立作業場所及出入口，明確區隔採血區、檢驗室、清洗消毒區及候檢區',
            legalBasis: '《醫事檢驗所設置標準》第 3 條、第 4 條（獨立作業場所、採血及檢驗室區劃規範）',
          },
          {
            id: 'allied-open-lab-2',
            label: '設備及證照自評：備妥檢驗儀器清冊、衛福部醫療器材許可證號、年度校正紀錄及負責人 2 年經歷（醫檢生 5 年）',
            legalBasis: '《醫事檢驗師法》第 19 條第 2 項及《醫事檢驗所設置標準》基本檢驗設施規定',
          },
          {
            id: 'allied-open-lab-3',
            label: '感控與生物安全自評：設手部衛生設備、專用試劑／檢體冷藏冷凍與每日測溫紀錄、腳踏／感應式感染垃圾桶及清運合約',
            legalBasis: '《醫事檢驗所設置標準》第 5 條（廢棄物暫存、執行業務紀錄保存及生物安全設備規定）',
          },
        ],
      },
      {
        id: 'allied-open-radiology',
        title: '醫事放射所設置查核表與游離輻射防護自評',
        applicationType: '開業',
        subType: '醫事放射所',
        checklistFormName: '南投縣醫事放射所設置查核表',
        summary:
          '依《醫事放射所設置標準》及放射所設置查核表，檢核輻射屏蔽、核安會許可、更衣室與防護裝備。',
        reference: '南投縣政府衛生局・醫事放射所設置查核表',
        legalSummary: '《醫事放射師法》第 19 條、第 20 條及《醫事放射所設置標準》',
        conditions: [
          {
            id: 'allied-open-rad-1',
            label: '人員與空間查核：確認負責放射師滿 2 年執業經歷，總樓地板面積及候檢區、更衣室、影像處理室符合標準',
            legalBasis: '《醫事放射師法》第 19 條及《醫事放射所設置標準》作業場所面積與設施規定',
          },
          {
            id: 'allied-open-rad-2',
            label: '設備許可查核：取得核能安全委員會核發之可發生游離輻射設備使用許可證或登記備查與醫材許可證',
            legalBasis: '《醫事放射所設置標準》及《游離輻射防護法》輻射設備管制規定',
          },
          {
            id: 'allied-open-rad-3',
            label: '輻射與衛生安全自評：完成 X 光室鉛當量屏蔽測試報告、人員劑量佩章、鉛衣防護具、門口輻射警示燈及手部衛生設備',
            legalBasis: '《醫事放射所設置標準》對照射室屏蔽防護、執行業務紀錄保存及手部衛生設備之規定',
          },
        ],
      },
      {
        id: 'allied-open-optometry',
        title: '南投縣驗光所設置查核表與空間設備自評',
        applicationType: '開業',
        subType: '驗光所',
        checklistFormName: '南投縣驗光所設置查核表',
        summary:
          '依據「南投縣驗光所設置查核表」及《驗光所設置標準》，區分「獨立驗光所」與「眼鏡商號附設驗光所」逐項檢核。',
        reference: '南投縣政府衛生局（ntshb.gov.tw）南投縣驗光所設置查核表',
        legalSummary: '《驗光人員法》第 15 條、第 16 條及《驗光所設置標準》第 3 條、第 4 條',
        conditions: [
          {
            id: 'allied-open-opt-1',
            label: '填寫「南投縣驗光所設置查核表」，確認驗光師滿 2 年（驗光生滿 5 年）經歷及市招名稱專屬性',
            legalBasis: '《驗光人員法》第 15 條第 1、2 項（設立年資與名稱專屬排他性）及第 16 條（負責人督導責任）',
          },
          {
            id: 'allied-open-opt-2',
            label: '面積與出入口查核：獨立驗光所總面積 ≥ 20 ㎡（獨立出入口）；眼鏡商號附設者 ≥ 5 ㎡（得共用出入口及等候區）',
            legalBasis: '《驗光所設置標準》第 3 條（一般獨立驗光所）及第 4 條（眼鏡商號內設置彈性規範）',
          },
          {
            id: 'allied-open-opt-3',
            label: '驗光室規格查核：驗光室為明顯區隔之獨立空間且面積 ≥ 5 ㎡，視力檢查直線距離 ≥ 5 公尺（鏡反射法 ≥ 2.5 公尺）',
            legalBasis: '《驗光所設置標準》第 3 條附表（驗光室距離規範）',
          },
          {
            id: 'allied-open-opt-4',
            label: '5 項必要設備與衛生紀錄查核：電腦驗光機/檢影鏡、角膜弧度/地圖儀、試片組/綜合驗度儀、鏡片驗度儀、視力表，並備手部衛生及紀錄保存櫃',
            legalBasis: '《驗光所設置標準》第 3 條附表及《驗光人員法》第 23 條（明顯處揭示證書及收費標準）',
          },
        ],
      },
      {
        id: 'allied-open-pt',
        title: '物理治療所設置查核表與復健空間設備自評',
        applicationType: '開業',
        subType: '物理治療所',
        checklistFormName: '南投縣物理治療所設置查核表',
        summary:
          '依《物理治療所設置標準》及設置查核表，核對治療區隱密性、無障礙防滑設施、儀器醫材證照及手部衛生。',
        reference: '南投縣政府衛生局醫政科・物理治療所設置查核表',
        legalSummary: '《物理治療師法》第 19 條、第 20 條及《物理治療所設置標準》',
        conditions: [
          {
            id: 'allied-open-pt-1',
            label: '資格與空間查核：負責物理治療師滿 2 年經歷，總樓地板面積及獨立出入口、等候空間、運動治療區符合規定',
            legalBasis: '《物理治療師法》第 19 條第 1、2 項及《物理治療所設置標準》第 3 條',
          },
          {
            id: 'allied-open-pt-2',
            label: '無障礙與隱私查核：治療空間具適當隔間或圍簾隱密性，出入口及衛浴具備無障礙斜坡、扶手及防滑地板',
            legalBasis: '《物理治療所設置標準》無障礙、防滑安全及手部衛生設備規定',
          },
          {
            id: 'allied-open-pt-3',
            label: '設備與紀錄查核：備妥牽引／電療／超音波等衛福部醫療器材許可證清冊、定期檢修紀錄及醫囑執行病歷保存櫃',
            legalBasis: '《物理治療師法》第 12 條（依醫師診斷、照會或醫囑執行業務）及第 16 條紀錄保存',
          },
        ],
      },
      {
        id: 'allied-open-ot',
        title: '職能治療所設置查核表與訓練設施安全自評',
        applicationType: '開業',
        subType: '職能治療所',
        checklistFormName: '南投縣職能治療所設置查核表',
        summary:
          '依《職能治療所設置標準》及設置查核表，檢核評估室與功能訓練區、防撞止滑設施、緊急求助與紀錄保存。',
        reference: '南投縣政府衛生局醫政科・職能治療所設置查核表',
        legalSummary: '《職能治療師法》第 19 條、第 20 條及《職能治療所設置標準》',
        conditions: [
          {
            id: 'allied-open-ot-1',
            label: '資格與空間查核：負責職能治療師滿 2 年經歷，總樓地板面積及獨立評估室、功能訓練區、等候空間符合標準',
            legalBasis: '《職能治療師法》第 19 條第 1、2 項及《職能治療所設置標準》第 3 條',
          },
          {
            id: 'allied-open-ot-2',
            label: '安全防護查核：感統或訓練器材周邊設有防撞軟墊與止滑設施，並配備無障礙動線、急救箱及手部衛生設備',
            legalBasis: '《職能治療所設置標準》安全衛生、無障礙及急救設備規範',
          },
          {
            id: 'allied-open-ot-3',
            label: '設備與紀錄查核：備妥職能評估工具及輔具訓練器材清冊，並設有上鎖之醫囑照會與業務紀錄保存設施',
            legalBasis: '《職能治療師法》第 12 條及《職能治療所設置標準》紀錄保存規定',
          },
        ],
      },
      {
        id: 'allied-change',
        title: '醫事機構登記事項變更與負責人代理備查',
        applicationType: '變更',
        subType: '共通項目',
        checklistFormName: '醫事機構變更申請書暨變更後設置查核表（遷移／擴增）',
        summary:
          '醫事機構名稱、地址遷移、負責人員異動、面積增減或負責人因故請假代理超過法定期限時辦理。',
        reference: '南投縣政府衛生局醫政科・醫事機構變更登記作業',
        legalSummary:
          '《驗光人員法》第 17、18 條；《醫檢法》§22；《醫放法》§22；《物治法》§22；《職治法》§22',
        conditions: [
          {
            id: 'allied-change-1',
            label: '於事實發生 30 日內提具醫事機構變更登記申請書',
            legalBasis: '《驗光人員法》第 18 條及各醫事人員法第 22 條（30 日內報請核准變更登記）',
            isFormCondition: true,
            targetPurpose: '登記事項變更',
          },
          {
            id: 'allied-change-2',
            label: '繳回原開業執照正本、公會會員異動證明及負責人代理報備書（若適用）',
            legalBasis: '《驗光人員法》第 17 條（代理超過 45 日應報備查，最長 1 年；其餘多數法規為逾 1 個月報備）',
          },
          {
            id: 'allied-change-3',
            label: '屬機構遷移或擴減面積者，檢附新址平面配置圖及對應「設置查核表」申請實地複查',
            legalBasis: '《驗光人員法》第 18 條第 3 項及各醫事人員法第 22 條（遷移準用設立之規定）',
          },
        ],
      },
      {
        id: 'allied-close',
        title: '醫事機構歇業／停業備查與執照繳回',
        applicationType: '歇業',
        subType: '共通項目',
        checklistFormName: '醫事機構歇（停）業申請書',
        summary:
          '醫事機構結束或暫停營業時，於 30 日內向南投縣政府衛生局申報歇業／停業並繳銷執照。',
        reference: '南投縣政府衛生局醫政科・醫事機構歇（停）業須知',
        legalSummary:
          '《驗光人員法》第 18 條；《醫檢法》§22；《醫放法》§22；《物治法》§22；《職治法》§22',
        conditions: [
          {
            id: 'allied-close-1',
            label: '於事實發生 30 日內提具醫事機構歇業／停業申請書',
            legalBasis: '《驗光人員法》第 18 條第 1 項（30 日內報備；停業最長 1 年，逾 1 年應歇業）',
            isFormCondition: true,
            targetPurpose: '歇業申請',
          },
          {
            id: 'allied-close-2',
            label:
              '繳回原領醫事機構開業執照正本（遺失附具結書）及所聘醫事人員執業執照辦理全員同步歇業',
            legalBasis: '各醫事人員法對執業人員停業、歇業應於 30 日內報備之規定',
            legalLinks: [LAW_LINKS.continuingEduRules, LAW_LINKS.serviceManualPdf],
          },
          {
            id: 'allied-close-3',
            label:
              '妥善保存法定年限之執行業務紀錄，並拆除原址市招（拍照佐證）、結清管制藥品（若有，洽藥政及毒品防制科）及辦理輻射／廢棄物結案',
            legalBasis: '《驗光人員法》第 25 條等業務紀錄保存規定（一般至少保存 3 至 7 年）',
          },
        ],
      },
      {
        id: 'allied-open-slp',
        title: '語言治療所設置標準與評估訓練空間自評',
        applicationType: '開業',
        subType: '語言治療所',
        checklistFormName: '南投縣語言治療所設置查核表',
        summary: '依《語言治療師法》及《語言治療所設置標準》，檢核負責人資格、獨立隔音空間與設備。',
        reference: '南投縣政府衛生局・為民服務手冊 v4（p.5）',
        legalSummary: '《語言治療師法》及《語言治療所設置標準》',
        conditions: [
          {
            id: 'allied-open-slp-1',
            label: '確認負責語言治療師符合法定執業年資資格，並具明顯區隔之獨立作業場所與出入口',
            legalBasis: '《語言治療師法》及《語言治療所設置標準》設立資格與空間區隔規定',
            legalLinks: [LAW_LINKS.slpAct, LAW_LINKS.slpStandards],
          },
          {
            id: 'allied-open-slp-2',
            label: '備妥評估治療室、等候空間、清潔消毒與手部衛生設備及執行業務紀錄保存設施',
            legalBasis: '《語言治療所設置標準》基本設施與紀錄保存規範',
            note: '合併設置聽力部門者，應符合相關面積與語言／聽力師雙重配置規定。',
            legalLinks: [LAW_LINKS.slpStandards],
          },
        ],
      },
      {
        id: 'allied-open-audiology',
        title: '聽力所設置標準與聽力檢查室噪音自評',
        applicationType: '開業',
        subType: '聽力所',
        checklistFormName: '南投縣聽力所設置查核表',
        summary: '依《聽力師法》及《聽力所設置標準》，核對總面積 ≥20㎡、30 分貝以下聽力室與醫材許可證。',
        reference: '南投縣政府衛生局・為民服務手冊 v4（p.5）',
        legalSummary: '《聽力師法》第 16 條及《聽力所設置標準》第 2 至 4 條',
        conditions: [
          {
            id: 'allied-open-aud-1',
            label: '空間面積查核：具獨立作業場所與出入口，總樓地板面積 ≥ 20 ㎡（併設語言治療部門 ≥ 30 ㎡）',
            legalBasis: '《聽力所設置標準》第 2 條、第 3 條（面積與併設語言治療部門規定）',
            legalLinks: [LAW_LINKS.audiologistAct, LAW_LINKS.audiologyStandards],
          },
          {
            id: 'allied-open-aud-2',
            label: '設備查核：聽力檢查室全頻噪音量 ≤ 30 dBA、聽力檢查儀領有衛福部醫療器材許可證（含氣導／骨導／遮蔽），並備等候區與紀錄保存設施',
            legalBasis: '《聽力所設置標準》第 4 條（聽力檢查室噪音及儀器必備功能）',
            legalLinks: [LAW_LINKS.audiologyStandards, LAW_LINKS.medDevicesAct],
          },
        ],
      },
      {
        id: 'allied-open-dentaltech',
        title: '牙體技術所設置標準與防塵通風自評',
        applicationType: '開業',
        subType: '牙體技術所',
        checklistFormName: '南投縣牙體技術所設置查核表',
        summary: '依《牙體技術師法》及《牙體技術所設置標準》，檢核總面積 ≥20㎡、獨立出入口及成品／研磨設備。',
        reference: '南投縣政府衛生局・為民服務手冊 v4（p.5、p.7）',
        legalSummary: '《牙體技術師法》第 18、19 條及《牙體技術所設置標準》第 3 條',
        conditions: [
          {
            id: 'allied-open-dt-1',
            label: '資格與空間查核：符合牙體技術師法第 18 條第 2 項資格，總樓地板面積 ≥ 20 ㎡，與其他醫事機構同址設立時各有獨立出入口',
            legalBasis: '《牙體技術所設置標準》第 3 條第 1 款、第 3 款',
            legalLinks: [LAW_LINKS.dentalTechAct, LAW_LINKS.dentalTechStandards],
          },
          {
            id: 'allied-open-dt-2',
            label: '設施查核：明顯劃分成品區，備清洗／污物處理／吸塵／金屬及石膏研磨機、通風防塵採光及執行業務紀錄保存設施',
            legalBasis: '《牙體技術所設置標準》第 3 條第 2 款（必備研磨與防塵設備）',
            legalLinks: [LAW_LINKS.dentalTechStandards],
          },
        ],
      },
      {
        id: 'allied-open-denturist',
        title: '鑲牙所設立與執業管理核對（鑲牙生管理辦法）',
        applicationType: '開業',
        subType: '鑲牙所',
        checklistFormName: '南投縣醫事機構開業／人員執業申請書',
        summary: '僅適用依《牙體技術師法》第 58 條前已領有鑲牙生證書者辦理執業、開業與異動登記。',
        reference: '南投縣政府衛生局・為民服務手冊 v4（p.5）',
        legalSummary: '《牙體技術師法》第 58 條及《鑲牙生管理辦法》第 4 至 7 條',
        conditions: [
          {
            id: 'allied-open-den-1',
            label: '繳驗原領鑲牙生證書、本人照片 3 張、執照費與公會會員證明辦理執業及開業登記',
            legalBasis: '《鑲牙生管理辦法》第 2 條、第 4 條（限施行前已領證書者）',
            legalLinks: [LAW_LINKS.denturistRules, LAW_LINKS.dentalTechAct],
          },
          {
            id: 'allied-open-den-2',
            label: '業務範圍僅限鑲、補牙（不得施行口腔外科手術及治療牙病），並備簿冊保存 10 年',
            legalBasis: '《鑲牙生管理辦法》第 6 條（簿冊保存 10 年）、第 7 條（業務範圍限制）；變更／停歇復業應於 10 日內報備（第 5 條）',
            legalLinks: [LAW_LINKS.denturistRules],
          },
        ],
      },
      {
        id: 'allied-open-homeresp',
        title: '居家呼吸照護所設置標準與合作醫院契約自評',
        applicationType: '開業',
        subType: '居家呼吸照護所',
        checklistFormName: '南投縣居家呼吸照護所設置查核表',
        summary: '依《呼吸治療師法》第二章之一及《居家呼吸照護所設置標準》，檢核 5 年經歷、合作醫院契約與服務計畫。',
        reference: '南投縣政府衛生局・為民服務手冊 v4（p.5）',
        legalSummary: '《呼吸治療師法》第 16 條之 1 及《居家呼吸照護所設置標準》',
        conditions: [
          {
            id: 'allied-open-hr-1',
            label: '確認申請呼吸治療師於指定醫療機構執行業務滿 5 年以上，並與鄰近評鑑合格醫院訂定合作關係契約',
            legalBasis: '《呼吸治療師法》第 16 條之 1（設立年資 5 年與合作醫院契約義務）',
            legalLinks: [LAW_LINKS.respiratoryAct, LAW_LINKS.homeRespStandards],
          },
          {
            id: 'allied-open-hr-2',
            label: '擬定服務計畫（對象、區域、轉介、品管與經費）、每 2 個月醫師再診察機制，並備呼吸治療醫材儲藏與紀錄保存設施',
            legalBasis: '《居家呼吸照護所設置標準》第 3、5、6、8 條（跨縣市服務須先報准）',
            legalLinks: [LAW_LINKS.homeRespStandards],
          },
        ],
      },
      {
        id: 'allied-suspend-resume',
        title: '醫事機構停業／復業獨立申請（最長 1 年・免規費）',
        applicationType: '歇業',
        subType: '共通項目',
        checklistFormName: '南投縣醫療（事）機構停業／復業申請書',
        summary: '醫事機構暫停營業或停業期滿前恢復執業，須檢附對應申請書與公會異動證明，免繳規費。',
        reference: '南投縣政府衛生局為民服務手冊 v4（p.11）',
        legalSummary: '各類醫事人員法停業與復業備查規定（鑲牙生為 10 日內報備）',
        conditions: [
          {
            id: 'allied-sr-1',
            label: '停業申請：提具停業申請書（敘明停業起迄日期）、公會異動證明、負責人證書影本及代理人同意書（如有代理）',
            legalBasis: '各醫事人員法停業規定（一般最長 1 年，逾期限未復業應辦歇業）',
            legalLinks: [LAW_LINKS.optometristAct, LAW_LINKS.serviceManualPdf],
          },
          {
            id: 'allied-sr-2',
            label: '復業申請：於原核准停業期限屆滿前或復業前，提具復業申請書、公會異動證明及負責人證書影本',
            legalBasis: '各醫事人員法復業規定（報原發開業執照衛生局備查）',
            legalLinks: [LAW_LINKS.serviceManualPdf],
          },
        ],
      },
    ],
  },
  {
    id: 'nursing',
    name: '護理之家（護理機構）',
    shortName: '護理之家',
    subTypes: ['一般護理之家', '產後護理之家', '居家護理所'],
    description:
      '涵蓋一般護理之家、產後護理之家及居家護理所之設立／擴充／遷移、變更、停復業與歇業。受理窗口：醫政科（專線 049-2227143、049-2231009）；精神護理之家／精神復健機構請洽心理健康科（專線 049-2220570）。',
    authority: '南投縣政府衛生局醫政科（049-2227143、049-2231009）',
    portalUrl: 'https://www.ntshb.gov.tw/',
    items: [
      {
        id: 'nursing-open-permit',
        title: '護理機構設立許可、長照法第 16 條轉軌與負責人年資',
        applicationType: '開業',
        checklistFormName: '護理機構設立、擴充或變更申請書・營運計畫書',
        summary:
          '依《護理機構設置或擴充許可辦法》第 16 條確認適用法規：現行「設置與開業同一階段申請（7 工作天）」僅適用產後護理之家及居家護理所；一般護理之家（私立）擴充遷移或新設機構住宿式長照須改依《長期照顧服務法》。',
        reference: '南投縣政府衛生局為民服務手冊 v4（p.8、p.15–16）',
        legalSummary:
          '《護理人員法》第 16–18 條；《護理機構設置或擴充許可辦法》第 16 條；《長期照顧服務法》',
        conditions: [
          {
            id: 'nursing-open-1',
            label:
              '確認法規適用與申請書件：產後護理之家與居家護理所採「設置與開業同一階段申請」（7 工作天），備妥設立計畫書與開業申請書；一般／精神護理之家擴充遷移應先確認《長照法》轉軌規定',
            legalBasis:
              '《護理機構設置或擴充許可辦法》第 16 條（106 年 6 月 3 日長期照顧服務法施行後，機構住宿式長照機構、私立一般／精神護理之家申請擴充總樓地板面積或遷移應依《長期照顧服務法》辦理；公立機構仍依《護理人員法》辦理）',
            note: '受理窗口：一般／產後護理之家與居家護理所洽醫政科（049-2227143、049-2231009）；精神護理之家／精神復健機構洽心理健康科（049-2220570）。',
            isFormCondition: true,
            targetPurpose: '新設立開業登記',
            legalLinks: [
              LAW_LINKS.nursingPermitRules,
              LAW_LINKS.ltcAct,
              LAW_LINKS.mentalHealthAct,
              LAW_LINKS.nursingAct,
            ],
          },
          {
            id: 'nursing-open-2',
            label:
              '檢附負責資深護理人員身分證影本、護理師證書及臨床年資證明（臨床護理工作年資 7 年以上，或以護理師資格登記執業從事臨床護理工作年資 4 年以上）',
            legalBasis: '《護理人員法》第 18 條及《護理機構分類設置標準》負責人年資資格',
            note: '並備近 3 個月內 1 吋及 2 吋正面脫帽半身相片各 1 張。',
            legalLinks: [
              LAW_LINKS.nursingAct,
              LAW_LINKS.nursingStandards,
              LAW_LINKS.serviceManualPdf,
            ],
          },
          {
            id: 'nursing-open-3',
            label: '備妥南投縣護理師護士公會會員證明、相片及開業執照規費（1,000 元）',
            legalBasis: '《護理人員法》第 11 條（執業應加入所在地護理人員公會）',
            legalLinks: [LAW_LINKS.nursingAct],
          },
        ],
      },
      {
        id: 'nursing-open-safety',
        title: '護理機構跨局處審查、建築消防、合約醫療院所與人力編制',
        applicationType: '開業',
        checklistFormName: '護理機構建築消防及人力審查表',
        summary:
          '檢核建物用途類組（居家護理所 G2／護理機構≥500㎡ F1／<500㎡ H1）、消防與跨局處審查及合約醫療院所契約（擴充／遷移處理期限約 1–2 個月）。',
        reference: '南投縣政府聯合會勘審查・為民服務手冊 v4（p.4、p.8、p.15–16）',
        legalSummary: '《護理機構分類設置標準》第 3 條至第 6 條及各類附表',
        conditions: [
          {
            id: 'nursing-open-safe-1',
            label:
              '備齊建物使用執照（居家護理所 G2／護理機構≥500㎡ F1／<500㎡ H1）、室內裝修合格證明、消防查驗合格函及平面圖（公尺／平方公尺標示）',
            legalBasis: '《護理機構分類設置標準》附表（護理站、污物室、走廊寬度及防火避難規定）',
            note: '一般／產後護理之家擴充或遷移須經跨局處書面審查（建設處、消防局、地政處、工務處、環保局）及醫事審議委員會審查（依規模由衛生局或衛福部審查）。',
            legalLinks: [LAW_LINKS.nursingStandards, LAW_LINKS.serviceManualPdf],
          },
          {
            id: 'nursing-open-safe-2',
            label: '檢附與評鑑合格醫院訂定之「合約醫療院所合約文件」（急救、急診轉診及定期巡診支援契約）及生物醫療廢棄物委託清除合約',
            legalBasis: '《護理機構分類設置標準》對急診及醫療支援契約之強制規定',
            note: '住宿型機構另須附飲用水樣品檢測報告；居家護理所開業同階段申辦亦須附合約醫療院所合約文件（手冊 p.16）。',
            legalLinks: [LAW_LINKS.nursingStandards, LAW_LINKS.wasteAct],
          },
          {
            id: 'nursing-open-safe-3',
            label: '備妥護理人員、照服員配置名冊與 24 小時排班表及全體執業登記文件（每位 300 元）',
            legalBasis: '《護理機構分類設置標準》各時段最低護病比及照護人力配置基準',
            legalLinks: [LAW_LINKS.nursingStandards, LAW_LINKS.continuingEduRules],
          },
        ],
      },
      {
        id: 'nursing-open-inspection',
        title: '護理機構開業查核表暨感控、急救、無障礙自評',
        applicationType: '開業',
        checklistFormName: '護理機構開業實地查核表（感控／急救／無障礙）',
        summary:
          '依實地勘查查核表逐項檢核感染管制隔離區、急救藥材效期盤點、無障礙衛浴緊急求助鈴及防疫物資存量。',
        reference: '衛生福利部護理之家感染管制查核基準・開業實地勘查表',
        legalSummary:
          '《護理機構分類設置標準》各類設施基準；《長期照顧服務相關感染管制規定》',
        conditions: [
          {
            id: 'nursing-open-insp-1',
            label: '感控自評：各出入口及護理站設乾／濕洗手與洗手海報；感染性垃圾桶採腳踏／感應加蓋（禁用搖擺蓋）；器械消毒滅菌標示效期及規劃獨立隔離照護區',
            legalBasis: '《護理機構分類設置標準》感染管制設施及防範群聚感染規範',
            note: '現場須備有至少一週安全存量之口罩、防護衣及手套等 PPE 防疫物資。',
            legalLinks: [LAW_LINKS.nursingStandards],
          },
          {
            id: 'nursing-open-insp-2',
            label: '急救自評：氧氣供應設備、鼻管面罩、甦醒袋（Ambu）、抽吸設備（抽痰機）及急救藥品箱齊全，具定期效期盤點簽名表及人員 BLS 訓練證明',
            legalBasis: '《護理機構分類設置標準》附表（護理機構必備急救裝備與藥品規定）',
            legalLinks: [LAW_LINKS.nursingStandards],
          },
          {
            id: 'nursing-open-insp-3',
            label: '無障礙自評：走廊寬度可供輪椅與病床雙向通行、門檻無高低差（或設斜角斜坡）、無障礙電梯可容納擔架床、浴廁防滑地磚與水平／垂直扶手齊備',
            legalBasis: '《建築物無障礙設施設計規範》及《護理機構分類設置標準》住民安全動線規範',
            legalLinks: [LAW_LINKS.nursingStandards],
          },
          {
            id: 'nursing-open-insp-4',
            label: '緊急求助與權益文件查核：床邊及浴廁低位緊急求助鈴測試正常；現場裝冊備妥定型化契約、收費標準揭示及全部 SOP 紀錄表單',
            legalBasis: '《護理人員法》第 21 條（收費標準核定及揭示）及現場實地勘查備查規定',
            legalLinks: [LAW_LINKS.nursingAct],
          },
        ],
      },
      {
        id: 'nursing-change',
        title: '護理機構登記事項變更、擴充遷移與負責人概括承受',
        applicationType: '變更',
        checklistFormName: '護理機構設立、擴充或變更申請書',
        summary:
          '護理機構名稱變更、部分設施調整、負責人異動、擴充床數或遷移地址時辦理（換發開業執照規費 1,000 元）。',
        reference: '南投縣政府衛生局（ntshb.gov.tw）為民服務手冊 v4（p.10、p.15–16）',
        legalSummary:
          '《護理人員法》第 16、22 條；《護理機構設置或擴充許可辦法》第 16 條',
        conditions: [
          {
            id: 'nursing-change-1',
            label: '於事實發生 30 日內提具護理機構設立、擴充或變更申請書（換發開業執照規費 1,000 元）',
            legalBasis: '《護理人員法》第 22 條第 1 項（登記事項變更應於事實發生日起 30 日內報備查）',
            isFormCondition: true,
            targetPurpose: '登記事項變更',
            legalLinks: [LAW_LINKS.nursingAct, LAW_LINKS.serviceManualPdf],
          },
          {
            id: 'nursing-change-2',
            label:
              '屬擴充床數或地址遷移者，檢附擴充計畫書（經跨局處與醫事審議委員會審查）、新址消防建管證明、原址市招拆除證明及廢棄物合約換約影本',
            legalBasis:
              '《護理人員法》第 16 條及第 22 條第 2 項；私立一般／精神護理之家擴充遷移依《長期照顧服務法》辦理',
            note: '遷址另需負責護理師近 3 個月內 2 吋照片 1 張及規費 1,000 元（機構開業執照）＋300 元（執業執照／每人）。',
            legalLinks: [
              LAW_LINKS.nursingAct,
              LAW_LINKS.nursingPermitRules,
              LAW_LINKS.ltcAct,
            ],
          },
          {
            id: 'nursing-change-3',
            label:
              '負責人異動須附「新舊負責人簽訂概括承受全部權利義務契約」，並繳回原開業執照正本、公會異動證明及最新人力排班表',
            legalBasis: '《護理機構分類設置標準》人力與收費標準核定規定（手冊 p.10）',
            legalLinks: [LAW_LINKS.nursingStandards, LAW_LINKS.serviceManualPdf],
          },
        ],
      },
      {
        id: 'nursing-close',
        title: '護理機構歇業申請、住民轉介安置與執照繳銷',
        applicationType: '歇業',
        checklistFormName: '護理機構歇業申請書',
        summary:
          '護理機構結束營業時，須預先妥善安置住民／服務對象、完成拆市招與結清管制藥品，於 30 日內報備並繳銷執照（免費）。',
        reference: '南投縣政府衛生局為民服務手冊 v4（p.10–11）',
        legalSummary: '《護理人員法》第 22 條、第 23 條、第 25 條（紀錄保存與移交）',
        conditions: [
          {
            id: 'nursing-close-1',
            label: '於事實發生 30 日內提具護理機構歇業申請書及負責護理人員證書影本',
            legalBasis: '《護理人員法》第 22 條（歇業應於事實發生日起 30 日內報請備查）',
            isFormCondition: true,
            targetPurpose: '歇業申請',
            legalLinks: [LAW_LINKS.nursingAct],
          },
          {
            id: 'nursing-close-2',
            label: '檢附住民／個案轉介安置完成清冊、照護紀錄保存計畫及原開業執照正本（遺失附具結書）',
            legalBasis: '《護理人員法》第 25 條（護理紀錄保存年限及歇業移交義務）',
            legalLinks: [LAW_LINKS.nursingAct],
          },
          {
            id: 'nursing-close-3',
            label:
              '拆除原址市招（拍照佐證）、結清管制藥品（若有，洽藥政及毒品防制科）、辦理全員同步歇業與廢棄物／醫院契約解約備查',
            legalBasis: '《護理人員法》第 11 條（護理人員歇業或離職應於 30 日內報備）',
            legalLinks: [LAW_LINKS.nursingAct, LAW_LINKS.serviceManualPdf],
          },
        ],
      },
      {
        id: 'nursing-suspend-resume',
        title: '護理機構停業／復業獨立申請（最長 1 年・免規費）',
        applicationType: '歇業',
        checklistFormName: '南投縣護理機構停業／復業申請書',
        summary: '護理機構暫停營業或停業期滿前恢復營業，須檢附對應申請書與公會異動證明，免繳規費。',
        reference: '南投縣政府衛生局為民服務手冊 v4（p.11）',
        legalSummary: '《護理人員法》第 22 條（停業／復業 30 日內報備，停業最長 1 年）',
        conditions: [
          {
            id: 'nursing-sr-1',
            label: '停業申請：提具停業申請書（敘明停業起迄日期）、公會異動證明、負責護理人員證書影本與住民安置／暫停照護說明',
            legalBasis: '《護理人員法》第 22 條（停業期間以 1 年為原則，逾期未復業或展延應辦歇業）',
            legalLinks: [LAW_LINKS.nursingAct, LAW_LINKS.serviceManualPdf],
          },
          {
            id: 'nursing-sr-2',
            label: '復業申請：於原核准停業期限屆滿前或復業前，提具復業申請書、公會異動證明及負責護理人員證書影本',
            legalBasis: '《護理人員法》第 22 條（復業應報原發開業執照衛生局備查）',
            legalLinks: [LAW_LINKS.nursingAct, LAW_LINKS.serviceManualPdf],
          },
        ],
      },
    ],
  },
];

// 依據法規說明文字自動對應全國法規資料庫超連結，確保每條條件都能直接查閱官方條文
export function resolveLegalLinks(
  legalBasis?: string,
  explicitLinks?: LegalLink[],
): LegalLink[] {
  const seen = new Set<string>();
  const result: LegalLink[] = [];
  const pushUnique = (link: LegalLink) => {
    if (!seen.has(link.url)) {
      seen.add(link.url);
      result.push(link);
    }
  };

  if (explicitLinks) {
    for (const link of explicitLinks) pushUnique(link);
  }

  if (legalBasis) {
    const keywordMap: Array<[string, LegalLink]> = [
      ['醫療機構設置標準', LAW_LINKS.medicalStandards],
      ['醫療法施行細則', LAW_LINKS.medicalCareRules],
      ['醫療法', LAW_LINKS.medicalCareAct],
      ['醫師法', LAW_LINKS.physiciansAct],
      ['護理機構設置或擴充許可辦法', LAW_LINKS.nursingPermitRules],
      ['護理機構分類設置標準', LAW_LINKS.nursingStandards],
      ['護理人員法', LAW_LINKS.nursingAct],
      ['長期照顧服務法', LAW_LINKS.ltcAct],
      ['精神衛生法', LAW_LINKS.mentalHealthAct],
      ['驗光所設置標準', LAW_LINKS.optometryStandards],
      ['驗光人員法', LAW_LINKS.optometristAct],
      ['醫事檢驗所設置標準', LAW_LINKS.medTechStandards],
      ['醫事檢驗師法', LAW_LINKS.medTechAct],
      ['醫事放射所設置標準', LAW_LINKS.radiologyStandards],
      ['醫事放射師法', LAW_LINKS.radiologyAct],
      ['物理治療所設置標準', LAW_LINKS.ptStandards],
      ['物理治療師法', LAW_LINKS.ptAct],
      ['職能治療所設置標準', LAW_LINKS.otStandards],
      ['職能治療師法', LAW_LINKS.otAct],
      ['語言治療所設置標準', LAW_LINKS.slpStandards],
      ['語言治療師法', LAW_LINKS.slpAct],
      ['聽力所設置標準', LAW_LINKS.audiologyStandards],
      ['聽力師法', LAW_LINKS.audiologistAct],
      ['牙體技術所設置標準', LAW_LINKS.dentalTechStandards],
      ['牙體技術師法', LAW_LINKS.dentalTechAct],
      ['鑲牙生管理辦法', LAW_LINKS.denturistRules],
      ['居家呼吸照護所設置標準', LAW_LINKS.homeRespStandards],
      ['呼吸治療師法', LAW_LINKS.respiratoryAct],
      ['醫療器材管理法', LAW_LINKS.medDevicesAct],
      ['廢棄物清理法', LAW_LINKS.wasteAct],
      ['游離輻射防護法', LAW_LINKS.radiationAct],
      ['繼續教育', LAW_LINKS.continuingEduRules],
      ['為民服務手冊', LAW_LINKS.serviceManualPdf],
    ];
    for (const [kw, link] of keywordMap) {
      if (legalBasis.includes(kw)) {
        pushUnique(link);
      }
    }
  }

  return result;
}
