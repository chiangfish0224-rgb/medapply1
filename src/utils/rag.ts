// RAG 公開文件切段、本機關鍵字檢索與示範資料工具

import { RagRetrievedChunkPayload } from './aiSettings';

export const RAG_DOCS_STORAGE_KEY = 'nantou-medical-rag-docs-v1';

export interface PublicGuidelineDoc {
  id: string;
  title: string;
  source: string;
  updatedAt: string;
  rawContent: string;
  isDemo: boolean;
}

export interface GuidelineChunk extends RagRetrievedChunkPayload {
  docId: string;
  score?: number;
}

/**
 * 未匯入正式文件前使用之【示範】公開申辦須知範例
 * （明確標註【示範】，不編造未經提供之法規條號、天數或金額）
 */
export const DEFAULT_DEMO_GUIDELINES: PublicGuidelineDoc[] = [
  {
    id: 'demo-doc-open',
    title: '【示範】南投縣醫療／醫事機構開業申辦須知範例',
    source: '示範資料（待匯入南投縣政府衛生局正式公告文件）',
    updatedAt: '2026-12-10（示範）',
    isDemo: true,
    rawContent: `【示範】一、開業申請基本流程與受理窗口範例
擬於南投縣設立醫院、診所、醫事機構（含醫事檢驗所、醫事放射所、驗光所、物理治療所、職能治療所）或護理之家（護理機構）時，應先備妥開業登記申請書、機構平面圖、負責人員資格證書及所屬地方公會證明文件，並依流程辦理場所實地勘查與送件審核。實際應備表件與受理窗口資訊，請以南投縣政府衛生局官網（ntshb.gov.tw）最新公告為準。

【示範】二、負責人員資格與執業登記範例
申請開業時，機構須指定符合資格之負責醫師、負責護理人員或負責醫事人員，並檢附身分證明、專業證書與經歷證明文件及近期半身相片。所聘任之相關醫事人員亦須依規定加入所在地專業公會並辦理執業登記。

【示範】三、執業場所實地勘查與安全衛生自評範例
執業場所裝修與市招懸掛完成後，須檢視空間區劃、手部衛生乾濕洗手設備、感染性廢棄物委託清除處理合約、急救設備與藥品效期盤點、無障礙動線、防火避難切結及病歷／業務紀錄安全保存櫃等項目；部分案件須先經轄區鄉鎮市衛生所實地初勘核章。`,
  },
  {
    id: 'demo-doc-change-close',
    title: '【示範】南投縣機構登記事項變更、停業與歇業須知範例',
    source: '示範資料（待匯入南投縣政府衛生局正式公告文件）',
    updatedAt: '2026-12-10（示範）',
    isDemo: true,
    rawContent: `【示範】一、登記事項變更申請範例
醫療、醫事或護理機構之名稱、負責人員、執業地址遷移、診療科別或設置床數／樓地板面積發生變更時，應於法定期限內提具變更登記申請書、原領開業執照正本及異動證明文件向衛生局申辦變更；若涉及地址遷移或擴增面積，須重新提出場所使用證明與平面圖並辦理實地勘查。

【示範】二、停業與歇業備查範例
機構因故暫停營業（停業）或結束營業（歇業）時，應於法定期限內填具停業或歇業申請書向南投縣政府衛生局報請備查，並繳回原領開業執照正本及所屬人員執業執照辦理註銷或異動。

【示範】三、歇業後續紀錄保存與結案範例
辦理歇業時，應妥善完成未滿法定保存年限之病歷、照護紀錄或執行業務紀錄之保存與交接計畫，住宿型護理之家須先完成住民轉介安置清冊；同時應拆除市招並辦理醫療廢棄物清運及管制藥品（若有）結案。`,
  },
];

/**
 * 載入瀏覽器本機保存的文件清單；若無則回傳示範文件
 */
export function loadGuidelineDocs(): PublicGuidelineDoc[] {
  try {
    const raw = window.localStorage.getItem(RAG_DOCS_STORAGE_KEY);
    if (!raw) return DEFAULT_DEMO_GUIDELINES;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_DEMO_GUIDELINES;
    }
    const sanitized = parsed.filter(
      (doc): doc is PublicGuidelineDoc =>
        Boolean(doc) &&
        typeof doc === 'object' &&
        typeof (doc as PublicGuidelineDoc).id === 'string' &&
        typeof (doc as PublicGuidelineDoc).title === 'string' &&
        typeof (doc as PublicGuidelineDoc).rawContent === 'string',
    );
    return sanitized.length > 0 ? sanitized : DEFAULT_DEMO_GUIDELINES;
  } catch {
    return DEFAULT_DEMO_GUIDELINES;
  }
}

/**
 * 將使用者匯入的文件清單保存至本機 localStorage
 */
export function saveGuidelineDocs(docs: PublicGuidelineDoc[]): void {
  try {
    window.localStorage.setItem(RAG_DOCS_STORAGE_KEY, JSON.stringify(docs));
  } catch {
    // 忽略儲存空間限制錯誤
  }
}

/**
 * 將單份公開文件切分為適合 RAG 檢索的段落（每段保留來源、標題與更新日期）
 */
export function chunkDocument(doc: PublicGuidelineDoc): GuidelineChunk[] {
  const normalized = doc.rawContent.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const rawParagraphs = normalized
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks: GuidelineChunk[] = [];
  let buffer = '';

  const flushBuffer = () => {
    const text = buffer.trim();
    if (!text) return;
    const index = chunks.length + 1;
    chunks.push({
      chunkId: `${doc.id}#p${index}`,
      docId: doc.id,
      docTitle: doc.title,
      source: doc.source || '南投縣政府衛生局公開文件',
      updatedAt: doc.updatedAt || '未標註',
      content: text,
      isDemo: doc.isDemo,
    });
    buffer = '';
  };

  for (const para of rawParagraphs) {
    // 若段落超過 500 字，先按單行再切細，避免單段過長
    if (para.length > 500) {
      flushBuffer();
      const lines = para
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      for (const line of lines) {
        if ((buffer + '\n' + line).length > 420 && buffer.length > 0) {
          flushBuffer();
        }
        buffer = buffer ? `${buffer}\n${line}` : line;
      }
      flushBuffer();
    } else {
      if ((buffer + '\n\n' + para).length > 420 && buffer.length > 0) {
        flushBuffer();
      }
      buffer = buffer ? `${buffer}\n\n${para}` : para;
    }
  }
  flushBuffer();

  return chunks;
}

/**
 * 建立中英文混合檢索詞元（含中文雙字詞、單字及英文／數字詞）
 */
function extractQueryTerms(text: string): {
  phrases: string[];
  bigrams: string[];
  unigrams: string[];
} {
  const clean = text.toLowerCase().replace(/[^\u4e00-\u9fff\w]+/g, ' ').trim();
  const stopChars = new Set([
    '的',
    '了',
    '嗎',
    '呢',
    '啊',
    '要',
    '有',
    '是',
    '在',
    '和',
    '與',
    '及',
    '或',
    '請',
    '問',
    '請',
    '該',
    '如',
    '何',
    '什',
    '麼',
    '哪',
    '些',
    '須',
    '需',
    '應',
    '會',
    '可',
    '以',
  ]);

  const segments = clean.split(/\s+/).filter(Boolean);
  const phrases: string[] = [];
  const bigrams = new Set<string>();
  const unigrams = new Set<string>();

  for (const seg of segments) {
    // 移除常見疑問句尾字再作為詞彙比對
    const stripped = seg
      .replace(/^(請問|我想問|想請問|關於)/g, '')
      .replace(/(嗎|呢|嗎請問|怎麼辦|如何辦理)$/g, '');
    if (stripped.length >= 2) {
      phrases.push(stripped);
    }

    if (/^[a-z0-9_-]+$/.test(seg)) {
      if (seg.length >= 2) phrases.push(seg);
      continue;
    }

    const chars = Array.from(seg).filter((ch) => !stopChars.has(ch));
    for (let i = 0; i < chars.length; i += 1) {
      unigrams.add(chars[i]);
      if (i + 1 < chars.length) {
        bigrams.add(chars[i] + chars[i + 1]);
      }
    }
  }

  return {
    phrases,
    bigrams: Array.from(bigrams),
    unigrams: Array.from(unigrams),
  };
}

/**
 * 在前端本機段落庫中檢索與問題最相關的前 K 個段落
 */
export function retrieveTopChunks(
  query: string,
  docs: PublicGuidelineDoc[],
  topK = 5,
): GuidelineChunk[] {
  const allChunks = docs.flatMap((doc) => chunkDocument(doc));
  if (allChunks.length === 0) return [];

  const { phrases, bigrams, unigrams } = extractQueryTerms(query);
  if (phrases.length === 0 && bigrams.length === 0 && unigrams.length === 0) {
    return [];
  }

  const scored = allChunks
    .map((chunk) => {
      const target = `${chunk.docTitle}\n${chunk.content}`.toLowerCase();
      let score = 0;

      for (const p of phrases) {
        if (target.includes(p)) {
          score += 6;
        }
      }
      for (const bg of bigrams) {
        if (target.includes(bg)) {
          score += 3;
        }
      }
      for (const ug of unigrams) {
        if (target.includes(ug)) {
          score += 1;
        }
      }

      return { ...chunk, score };
    })
    .filter((item) => item.score >= 3)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));

  return scored.slice(0, topK);
}
