import { jsPDF } from 'jspdf';
import { CheckedStateMap, FORM_STORAGE_KEY } from './progress';

export type CategoryCode = 'hospital' | 'clinic' | 'allied' | 'nursing';

export interface ApplicationFormData {
  category: CategoryCode;
  subType: string;
  applicationPurpose: '新設立開業登記' | '登記事項變更' | '停業申請' | '復業申請' | '歇業申請';
  hospitalBedTier?: 'under100' | 'over100';
  institutionName: string;
  township: string;
  streetAddress: string;
  phone: string;
  plannedOpenDate: string;
  departmentsOrScope: string;
  directorName: string;
  directorIdNumber: string;
  directorBirthDate: string;
  certificateNumber: string;
  associationName: string;
  associationMemberNo: string;
  practitionerCount: number;
  ownershipType: '自有' | '租賃' | '無償借用';
  buildingPermitNo: string;
  floorAreaSqm: string;
  wasteContractor: string;
  healthStationName: string;
  inspectionDate: string;
  attachments: Record<string, boolean>;
  notes: string;
}

export const ATTACHMENT_OPTIONS = [
  { id: 'att-form', label: '開業／變更／歇業登記申請書（蓋機構章及負責人章）' },
  { id: 'att-self-eval', label: '機構設立（變更）申請自評表／各類設置查核表' },
  { id: 'att-inspection', label: '轄區衛生所實地核章之基本設施勘查表（含感控／急救／無障礙）' },
  { id: 'att-cert', label: '負責人身分證影本、專業證書正影本及經歷證明' },
  { id: 'att-assoc', label: '南投縣所屬醫事公會會員證明文件正本' },
  { id: 'att-photo', label: '負責人最近 3 個月內 1 吋及 2 吋半身相片' },
  { id: 'att-building', label: '建築物使用執照影本、室內裝修合格證明及防火切結' },
  { id: 'att-floorplan', label: '機構內部平面簡圖（標註長寬面積）及交通位置圖' },
  { id: 'att-lease', label: '房屋租賃契約書影本或屋主無償使用同意書' },
  { id: 'att-waste', label: '醫療／感染性廢棄物委託清除處理合約書影本' },
] as const;

export const DEFAULT_FORM_DATA: ApplicationFormData = {
  category: 'clinic',
  subType: '西醫診所',
  applicationPurpose: '新設立開業登記',
  hospitalBedTier: 'under100',
  institutionName: '',
  township: '南投市',
  streetAddress: '',
  phone: '',
  plannedOpenDate: '',
  departmentsOrScope: '',
  directorName: '',
  directorIdNumber: '',
  directorBirthDate: '',
  certificateNumber: '',
  associationName: '南投縣醫師公會',
  associationMemberNo: '',
  practitionerCount: 1,
  ownershipType: '租賃',
  buildingPermitNo: '',
  floorAreaSqm: '',
  wasteContractor: '',
  healthStationName: '南投市衛生所',
  inspectionDate: '',
  attachments: {
    'att-form': true,
  },
  notes: '',
};

export const CATEGORY_LABELS: Record<CategoryCode, string> = {
  hospital: '醫院',
  clinic: '診所',
  allied: '醫事機構',
  nursing: '護理之家（護理機構）',
};

export const DEFAULT_ASSOCIATION_BY_SUBTYPE: Record<string, string> = {
  綜合醫院: '南投縣醫師公會',
  專科醫院: '南投縣醫師公會',
  精神科醫院: '南投縣醫師公會',
  西醫診所: '南投縣醫師公會',
  牙醫診所: '南投縣牙醫師公會',
  中醫診所: '南投縣中醫師公會',
  醫事檢驗所: '南投縣醫事檢驗師公會',
  醫事放射所: '南投縣醫事放射師公會',
  驗光所: '南投縣驗光師公會',
  物理治療所: '南投縣物理治療師公會',
  職能治療所: '南投縣職能治療師公會',
  語言治療所: '所在地語言治療師公會',
  聽力所: '所在地聽力師公會',
  牙體技術所: '南投縣牙體技術師公會',
  鑲牙所: '所在地鑲牙生公會',
  居家呼吸照護所: '所在地呼吸治療師公會',
  一般護理之家: '南投縣護理師護士公會',
  產後護理之家: '南投縣護理師護士公會',
  居家護理所: '南投縣護理師護士公會',
};

// 依南投縣政府衛生局為民服務手冊 v4：停／復／歇業免規費；醫院一般病床 100 床以下 1,500 元、100 床以上 2,000 元；其餘機構 1,000 元；執業執照每人 300 元
export function calculateLicenseFees(
  practitionerCount: number,
  purpose?: ApplicationFormData['applicationPurpose'],
  category?: CategoryCode,
  hospitalBedTier?: ApplicationFormData['hospitalBedTier'],
): {
  institutionFee: number;
  practitionerFeeTotal: number;
  totalFee: number;
} {
  if (
    purpose === '歇業申請' ||
    purpose === '停業申請' ||
    purpose === '復業申請'
  ) {
    return {
      institutionFee: 0,
      practitionerFeeTotal: 0,
      totalFee: 0,
    };
  }
  const safeCount = Math.max(0, Math.floor(practitionerCount || 0));
  const institutionFee =
    category === 'hospital'
      ? hospitalBedTier === 'over100'
        ? 2000
        : 1500
      : 1000;
  const practitionerFeeTotal = safeCount * 300;
  return {
    institutionFee,
    practitionerFeeTotal,
    totalFee: institutionFee + practitionerFeeTotal,
  };
}

export function loadFormData(): ApplicationFormData {
  try {
    const raw = window.localStorage.getItem(FORM_STORAGE_KEY);
    if (!raw) return DEFAULT_FORM_DATA;
    const parsed = JSON.parse(raw) as Partial<ApplicationFormData>;
    return {
      ...DEFAULT_FORM_DATA,
      ...parsed,
      attachments: {
        ...DEFAULT_FORM_DATA.attachments,
        ...(parsed.attachments ?? {}),
      },
    };
  } catch {
    return DEFAULT_FORM_DATA;
  }
}

export function saveFormData(data: ApplicationFormData): void {
  try {
    window.localStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage errors
  }
}

export function deriveAttachmentsFromChecklist(
  checkedMap: CheckedStateMap,
): Record<string, boolean> {
  const anyChecked = (ids: string[]) => ids.some((id) => Boolean(checkedMap[id]));
  return {
    'att-form': anyChecked([
      'hospital-open-2',
      'hospital-change-1',
      'hospital-close-1',
      'clinic-open-1',
      'clinic-change-1',
      'clinic-close-1',
      'allied-open-common-1',
      'allied-change-1',
      'allied-close-1',
      'nursing-open-1',
      'nursing-change-1',
      'nursing-close-1',
    ]),
    'att-self-eval': anyChecked([
      'clinic-open-2',
      'clinic-open-se-1',
      'clinic-change-2',
      'allied-open-lab-1',
      'allied-open-rad-1',
      'allied-open-opt-1',
      'allied-open-pt-1',
      'allied-open-ot-1',
    ]),
    'att-inspection': anyChecked([
      'hospital-open-insp-1',
      'clinic-open-fac-4',
      'nursing-open-insp-1',
    ]),
    'att-cert': anyChecked([
      'hospital-open-3',
      'clinic-open-3',
      'allied-open-common-2',
      'nursing-open-2',
    ]),
    'att-assoc': anyChecked([
      'hospital-open-4',
      'clinic-open-4',
      'allied-open-common-3',
      'nursing-open-3',
    ]),
    'att-photo': anyChecked([
      'hospital-open-3',
      'clinic-open-3',
      'allied-open-common-3',
    ]),
    'att-building': anyChecked([
      'hospital-open-fac-1',
      'clinic-open-se-1',
      'clinic-open-se-4',
      'allied-open-common-4',
      'nursing-open-safe-1',
    ]),
    'att-floorplan': anyChecked([
      'hospital-open-fac-2',
      'clinic-open-fac-1',
      'allied-open-common-4',
      'nursing-open-safe-1',
    ]),
    'att-lease': anyChecked([
      'hospital-open-fac-1',
      'clinic-open-se-1',
      'allied-open-common-4',
    ]),
    'att-waste': anyChecked([
      'hospital-open-fac-3',
      'clinic-open-fac-3',
      'allied-open-lab-3',
      'nursing-open-safe-2',
    ]),
  };
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  if (!text) return [''];
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    let current = '';
    for (const ch of para) {
      const next = current + ch;
      if (ctx.measureText(next).width > maxWidth && current.length > 0) {
        lines.push(current);
        current = ch;
      } else {
        current = next;
      }
    }
    lines.push(current);
  }
  return lines;
}

function drawCell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  options?: { fill?: string; stroke?: string; lineWidth?: number },
) {
  if (options?.fill) {
    ctx.fillStyle = options.fill;
    ctx.fillRect(x, y, w, h);
  }
  ctx.strokeStyle = options?.stroke ?? '#334155';
  ctx.lineWidth = options?.lineWidth ?? 1.5;
  ctx.strokeRect(x, y, w, h);
}

function drawLabelValueRow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  labelW: number,
  valueW: number,
  h: number,
  label: string,
  value: string,
  fontFamily: string,
) {
  drawCell(ctx, x, y, labelW, h, { fill: '#f1f5f9' });
  drawCell(ctx, x + labelW, y, valueW, h, { fill: '#ffffff' });

  ctx.fillStyle = '#0f172a';
  ctx.font = `600 22px ${fontFamily}`;
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 14, y + h / 2);

  ctx.fillStyle = '#1e293b';
  ctx.font = `400 22px ${fontFamily}`;
  const maxTextWidth = valueW - 28;
  const lines = wrapTextLines(ctx, value || '（留白，列印後親筆填寫）', maxTextWidth);
  if (lines.length === 1) {
    ctx.fillText(lines[0], x + labelW + 14, y + h / 2);
  } else {
    const startY = y + 24;
    lines.slice(0, 3).forEach((line, idx) => {
      ctx.fillText(line, x + labelW + 14, startY + idx * 28);
    });
  }
}

export function generateNantouApplicationPdf(form: ApplicationFormData): void {
  // High-resolution A4 canvas (200 DPI: 1654 x 2339 px)
  const width = 1654;
  const height = 2339;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('無法建立 PDF 畫布內容');
  }

  const fontFamily =
    '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", "Heiti TC", sans-serif';

  // Background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  const marginX = 88;
  const contentW = width - marginX * 2; // 1478 px
  let y = 76;

  // Header Title
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.font = `700 36px ${fontFamily}`;
  ctx.fillText(
    '南投縣政府衛生局受理醫療（事）／護理機構開業登記申請書',
    width / 2,
    y,
  );
  y += 52;

  ctx.fillStyle = '#475569';
  ctx.font = `400 20px ${fontFamily}`;
  ctx.fillText(
    '（依南投縣政府衛生局網站 https://www.ntshb.gov.tw/ 公開申辦須知製作・供準備送件及列印使用）',
    width / 2,
    y,
  );
  y += 42;

  // Top Metadata & Official Stamp Box
  ctx.textAlign = 'left';
  drawCell(ctx, marginX, y, contentW, 66, { fill: '#f8fafc' });
  ctx.fillStyle = '#0f172a';
  ctx.font = `600 21px ${fontFamily}`;
  ctx.textBaseline = 'middle';
  ctx.fillText(
    `申請事由：${form.applicationPurpose}　　機構類別：${CATEGORY_LABELS[form.category]}（${form.subType || '一般'}）`,
    marginX + 18,
    y + 33,
  );
  ctx.textAlign = 'right';
  ctx.font = `400 20px ${fontFamily}`;
  ctx.fillStyle = '#475569';
  ctx.fillText(
    '衛生局收件編號：________________　日期：____ 年 __ 月 __ 日',
    marginX + contentW - 18,
    y + 33,
  );
  ctx.textAlign = 'left';
  y += 84;

  // Section 1: Institution Info
  ctx.fillStyle = '#0f172a';
  ctx.font = `700 25px ${fontFamily}`;
  ctx.textBaseline = 'top';
  ctx.fillText('壹、機構基本資料', marginX, y);
  y += 38;

  const colLabelW = 240;
  const colValW = contentW / 2 - colLabelW;
  const rowH = 66;

  // Row 1: Name & Phone
  drawLabelValueRow(
    ctx,
    marginX,
    y,
    colLabelW,
    colValW,
    rowH,
    '機構名稱',
    form.institutionName,
    fontFamily,
  );
  drawLabelValueRow(
    ctx,
    marginX + contentW / 2,
    y,
    colLabelW,
    colValW,
    rowH,
    '機構聯絡電話',
    form.phone,
    fontFamily,
  );
  y += rowH;

  // Row 2: Address (full width)
  const fullAddress = `南投縣${form.township}${form.streetAddress}`;
  drawLabelValueRow(
    ctx,
    marginX,
    y,
    colLabelW,
    contentW - colLabelW,
    rowH,
    '開業地址',
    form.streetAddress ? fullAddress : `南投縣${form.township}（門牌地址待填）`,
    fontFamily,
  );
  y += rowH;

  // Row 3: Planned Date & Scope
  drawLabelValueRow(
    ctx,
    marginX,
    y,
    colLabelW,
    colValW,
    rowH,
    '預計開業日期',
    form.plannedOpenDate,
    fontFamily,
  );
  drawLabelValueRow(
    ctx,
    marginX + contentW / 2,
    y,
    colLabelW,
    colValW,
    rowH,
    '診療科別／業務',
    form.departmentsOrScope,
    fontFamily,
  );
  y += rowH + 30;

  // Section 2: Director & Staffing
  ctx.fillStyle = '#0f172a';
  ctx.font = `700 25px ${fontFamily}`;
  ctx.textBaseline = 'top';
  ctx.fillText('貳、負責人與執業醫事人員資訊', marginX, y);
  y += 40;

  drawLabelValueRow(
    ctx,
    marginX,
    y,
    colLabelW,
    colValW,
    rowH,
    '負責人姓名',
    form.directorName,
    fontFamily,
  );
  drawLabelValueRow(
    ctx,
    marginX + contentW / 2,
    y,
    colLabelW,
    colValW,
    rowH,
    '身分證統一編號',
    form.directorIdNumber,
    fontFamily,
  );
  y += rowH;

  drawLabelValueRow(
    ctx,
    marginX,
    y,
    colLabelW,
    colValW,
    rowH,
    '出生年月日',
    form.directorBirthDate,
    fontFamily,
  );
  drawLabelValueRow(
    ctx,
    marginX + contentW / 2,
    y,
    colLabelW,
    colValW,
    rowH,
    '專業證書字號',
    form.certificateNumber,
    fontFamily,
  );
  y += rowH;

  drawLabelValueRow(
    ctx,
    marginX,
    y,
    colLabelW,
    colValW,
    rowH,
    '所屬地方公會',
    form.associationName,
    fontFamily,
  );
  drawLabelValueRow(
    ctx,
    marginX + contentW / 2,
    y,
    colLabelW,
    colValW,
    rowH,
    '公會會員證號',
    form.associationMemberNo,
    fontFamily,
  );
  y += rowH;

  const isFeeExemptPurpose =
    form.applicationPurpose === '歇業申請' ||
    form.applicationPurpose === '停業申請' ||
    form.applicationPurpose === '復業申請';
  const fees = calculateLicenseFees(
    form.practitionerCount,
    form.applicationPurpose,
    form.category,
    form.hospitalBedTier,
  );
  drawLabelValueRow(
    ctx,
    marginX,
    y,
    colLabelW,
    contentW - colLabelW,
    rowH,
    '執業人數與規費',
    isFeeExemptPurpose
      ? `${form.applicationPurpose}免收規費（${form.applicationPurpose === '歇業申請' ? `須繳回原開業執照及所屬 ${form.practitionerCount} 名人員執業執照正本` : `停／復業應附公會異動證明，涉及人員共 ${form.practitionerCount} 名`}）`
      : `執業醫事人員共 ${form.practitionerCount} 名（開業執照 NT$${fees.institutionFee.toLocaleString()} ＋ 執業執照 NT$${fees.practitionerFeeTotal.toLocaleString()} ＝ 合計 NT$${fees.totalFee.toLocaleString()}）`,
    fontFamily,
  );
  y += rowH + 30;

  // Section 3: Facility & Safety
  ctx.fillStyle = '#0f172a';
  ctx.font = `700 25px ${fontFamily}`;
  ctx.textBaseline = 'top';
  ctx.fillText('參、執業場所、轄區衛生所初勘與廢棄物管理', marginX, y);
  y += 40;

  drawLabelValueRow(
    ctx,
    marginX,
    y,
    colLabelW,
    colValW,
    rowH,
    '場所建物權屬',
    form.ownershipType,
    fontFamily,
  );
  drawLabelValueRow(
    ctx,
    marginX + contentW / 2,
    y,
    colLabelW,
    colValW,
    rowH,
    '使用執照／類組',
    form.buildingPermitNo,
    fontFamily,
  );
  y += rowH;

  drawLabelValueRow(
    ctx,
    marginX,
    y,
    colLabelW,
    colValW,
    rowH,
    '樓地板面積(㎡)',
    form.floorAreaSqm ? `${form.floorAreaSqm} 平方公尺` : '',
    fontFamily,
  );
  drawLabelValueRow(
    ctx,
    marginX + contentW / 2,
    y,
    colLabelW,
    colValW,
    rowH,
    '廢棄物清運合約',
    form.wasteContractor,
    fontFamily,
  );
  y += rowH;

  drawLabelValueRow(
    ctx,
    marginX,
    y,
    colLabelW,
    colValW,
    rowH,
    '轄區初勘衛生所',
    form.healthStationName,
    fontFamily,
  );
  drawLabelValueRow(
    ctx,
    marginX + contentW / 2,
    y,
    colLabelW,
    colValW,
    rowH,
    '預計／實地初勘日',
    form.inspectionDate,
    fontFamily,
  );
  y += rowH + 30;

  // Section 4: Attachments Checklist
  ctx.fillStyle = '#0f172a';
  ctx.font = `700 25px ${fontFamily}`;
  ctx.textBaseline = 'top';
  ctx.fillText('肆、應檢附文件自主檢核清單（送件前核對）', marginX, y);
  y += 40;

  const attRowH = 52;
  const attCols = 2;
  const attCellW = contentW / attCols;
  const attRows = Math.ceil(ATTACHMENT_OPTIONS.length / attCols);
  drawCell(ctx, marginX, y, contentW, attRows * attRowH, { fill: '#ffffff' });

  ATTACHMENT_OPTIONS.forEach((opt, idx) => {
    const col = idx % attCols;
    const row = Math.floor(idx / attCols);
    const cx = marginX + col * attCellW;
    const cy = y + row * attRowH;
    const checked = Boolean(form.attachments[opt.id]);

    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx, cy, attCellW, attRowH);

    // Draw checkbox square
    const boxX = cx + 16;
    const boxY = cy + 15;
    ctx.strokeStyle = checked ? '#0f766e' : '#475569';
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, 22, 22);
    if (checked) {
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(boxX + 3, boxY + 3, 16, 16);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(boxX + 5, boxY + 11);
      ctx.lineTo(boxX + 10, boxY + 16);
      ctx.lineTo(boxX + 17, boxY + 7);
      ctx.stroke();
    }

    ctx.fillStyle = '#0f172a';
    ctx.font = `400 19px ${fontFamily}`;
    ctx.textBaseline = 'middle';
    ctx.fillText(opt.label, boxX + 32, cy + attRowH / 2);
  });

  y += attRows * attRowH + 28;

  // Notes if provided
  if (form.notes.trim()) {
    drawLabelValueRow(
      ctx,
      marginX,
      y,
      colLabelW,
      contentW - colLabelW,
      92,
      '申請補充說明',
      form.notes.trim(),
      fontFamily,
    );
    y += 116;
  }

  // Section 5: Signatures & Official Stamps
  ctx.fillStyle = '#0f172a';
  ctx.font = `700 25px ${fontFamily}`;
  ctx.textBaseline = 'top';
  ctx.fillText('伍、申請人具結簽章及機關審核欄', marginX, y);
  y += 40;

  const boxW = contentW / 3;
  const stampBoxH = 240;
  const titles = [
    '申請機構印信及負責人簽章',
    '轄區衛生所實地勘查意見及核章',
    '南投縣政府衛生局醫政科複審核章',
  ];

  titles.forEach((title, idx) => {
    const bx = marginX + idx * boxW;
    drawCell(ctx, bx, y, boxW, 48, { fill: '#f1f5f9' });
    drawCell(ctx, bx, y + 48, boxW, stampBoxH, { fill: '#ffffff' });

    ctx.fillStyle = '#0f172a';
    ctx.font = `600 20px ${fontFamily}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText(title, bx + boxW / 2, y + 24);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    ctx.font = `400 18px ${fontFamily}`;
    ctx.textBaseline = 'top';
    if (idx === 0) {
      ctx.fillText('茲切結所填報資料及檢附文件均屬實，', bx + 18, y + 72);
      ctx.fillText('如有不實願負法律責任。', bx + 18, y + 100);
      ctx.fillText('機構印信：　　　　負責人章：', bx + 18, y + 235);
    } else if (idx === 1) {
      ctx.fillText('□ 實地勘查符合設置標準', bx + 18, y + 72);
      ctx.fillText('□ 尚有待補正事項（詳勘查表）', bx + 18, y + 104);
      ctx.fillText('承辦人：　　　　　主任核章：', bx + 18, y + 235);
    } else {
      ctx.fillText('□ 准予核發開業及執業執照', bx + 18, y + 72);
      ctx.fillText('□ 通知限期補正', bx + 18, y + 104);
      ctx.fillText('承辦人：　　　　　科長核章：', bx + 18, y + 235);
    }
  });

  // Footer disclaimer inside PDF
  ctx.fillStyle = '#64748b';
  ctx.font = `400 17px ${fontFamily}`;
  ctx.textBaseline = 'bottom';
  ctx.textAlign = 'center';
  ctx.fillText(
    '參考來源：南投縣政府衛生局官方網站 https://www.ntshb.gov.tw/（便民服務＞下載專區＞醫政業務）｜本 PDF 僅供準備送件與列印參考',
    width / 2,
    height - 54,
  );

  // Export to A4 PDF
  const imgData = canvas.toDataURL('image/png', 1.0);
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });
  doc.addImage(imgData, 'PNG', 0, 0, 210, 297, undefined, 'FAST');

  const safeName = (form.institutionName || CATEGORY_LABELS[form.category]).replace(
    /[\\/:*?"<>|]/g,
    '',
  );
  doc.save(`南投縣衛生局_開業申請書_${safeName}.pdf`);
}
