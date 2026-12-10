// 使用者 Gemini API 金鑰與模型設定之本機儲存工具（僅存於瀏覽器 localStorage）

export const AI_KEY_STORAGE_KEY = 'nantou-medical-user-gemini-key-v1';
export const AI_MODEL_STORAGE_KEY = 'nantou-medical-ai-model-v1';
export const DEFAULT_AI_MODEL = 'gemini-3.5-flash-lite';

export interface AiSettingsState {
  apiKey: string;
  model: string;
}

export interface AiServerStatus {
  hasServerKey: boolean;
  defaultModel: string;
}

export interface AiTestResponse {
  ok: boolean;
  model?: string;
  keySource?: 'user' | 'server';
  code?: string;
  message: string;
}

export interface RagRetrievedChunkPayload {
  chunkId: string;
  docTitle: string;
  source: string;
  updatedAt: string;
  content: string;
  isDemo?: boolean;
}

export interface RagCitationItem {
  chunkId: string;
  docTitle: string;
  source: string;
  updatedAt: string;
  excerpt: string;
  isDemo?: boolean;
}

export interface RagQaApiResponse {
  ok: boolean;
  model?: string;
  found?: boolean;
  answer?: string;
  citations?: RagCitationItem[];
  code?: string;
  message?: string;
}

/**
 * 讀取瀏覽器端保存的使用者金鑰與模型設定
 */
export function loadAiSettings(): AiSettingsState {
  try {
    const apiKey = window.localStorage.getItem(AI_KEY_STORAGE_KEY) ?? '';
    const model =
      window.localStorage.getItem(AI_MODEL_STORAGE_KEY)?.trim() ||
      DEFAULT_AI_MODEL;
    return { apiKey, model };
  } catch {
    return { apiKey: '', model: DEFAULT_AI_MODEL };
  }
}

/**
 * 將使用者輸入之金鑰儲存於瀏覽器 localStorage（不傳給不相關模組，不納入匯出檔）
 */
export function saveUserApiKey(apiKey: string): void {
  try {
    const trimmed = apiKey.trim();
    if (trimmed) {
      window.localStorage.setItem(AI_KEY_STORAGE_KEY, trimmed);
    } else {
      window.localStorage.removeItem(AI_KEY_STORAGE_KEY);
    }
  } catch {
    // 忽略瀏覽器儲存限制錯誤
  }
}

/**
 * 清除瀏覽器中的使用者金鑰
 */
export function clearUserApiKey(): void {
  try {
    window.localStorage.removeItem(AI_KEY_STORAGE_KEY);
  } catch {
    // 忽略瀏覽器儲存限制錯誤
  }
}

/**
 * 儲存使用者自訂之 Gemini 模型名稱
 */
export function saveAiModel(model: string): void {
  try {
    const trimmed = model.trim() || DEFAULT_AI_MODEL;
    window.localStorage.setItem(AI_MODEL_STORAGE_KEY, trimmed);
  } catch {
    // 忽略瀏覽器儲存限制錯誤
  }
}

/**
 * 組合呼叫自己後端 API 的標頭（若有使用者金鑰則放入 X-User-Gemini-Key）
 */
function buildBackendHeaders(apiKey: string): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const trimmed = apiKey.trim();
  if (trimmed) {
    headers['X-User-Gemini-Key'] = trimmed;
  }
  return headers;
}

/**
 * 查詢後端是否已配置環境變數金鑰
 */
export async function fetchAiServerStatus(): Promise<AiServerStatus> {
  try {
    const res = await fetch('/api/ai/status');
    if (!res.ok) {
      return { hasServerKey: false, defaultModel: DEFAULT_AI_MODEL };
    }
    const data = (await res.json()) as Partial<AiServerStatus>;
    return {
      hasServerKey: Boolean(data.hasServerKey),
      defaultModel: data.defaultModel || DEFAULT_AI_MODEL,
    };
  } catch {
    return { hasServerKey: false, defaultModel: DEFAULT_AI_MODEL };
  }
}

/**
 * 呼叫後端 /api/ai/test 進行真實的模型連線測試
 */
export async function testAiConnection(
  apiKey: string,
  model: string,
): Promise<AiTestResponse> {
  try {
    const res = await fetch('/api/ai/test', {
      method: 'POST',
      headers: buildBackendHeaders(apiKey),
      body: JSON.stringify({ model: model.trim() || DEFAULT_AI_MODEL }),
    });
    const data = (await res.json()) as Partial<AiTestResponse>;
    return {
      ok: Boolean(res.ok && data.ok),
      model: data.model,
      keySource: data.keySource,
      code: data.code,
      message:
        data.message ||
        (res.ok ? '連線測試成功。' : '無法連線至 AI 服務，請檢查設定。'),
    };
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      message: '無法連接後端伺服器，請確認伺服器運作正常後再試。',
    };
  }
}

/**
 * 呼叫後端 /api/ai/qa 執行 RAG 申辦問答（僅傳送問題與檢索出的段落）
 */
export async function askRagQuestion(params: {
  apiKey: string;
  model: string;
  question: string;
  retrievedChunks: RagRetrievedChunkPayload[];
}): Promise<RagQaApiResponse> {
  try {
    const res = await fetch('/api/ai/qa', {
      method: 'POST',
      headers: buildBackendHeaders(params.apiKey),
      body: JSON.stringify({
        model: params.model.trim() || DEFAULT_AI_MODEL,
        question: params.question,
        retrievedChunks: params.retrievedChunks,
      }),
    });
    const data = (await res.json()) as Partial<RagQaApiResponse>;
    return {
      ok: Boolean(res.ok && data.ok),
      model: data.model,
      found: data.found,
      answer: data.answer,
      citations: data.citations ?? [],
      code: data.code,
      message: data.message,
    };
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      message: '無法連接後端問答服務，已退回本機關鍵字檢索。',
    };
  }
}

export type ApplicabilityStatus = '適用' | '不適用' | '不確定';

export interface SituationConditionPayload {
  conditionId: string;
  itemTitle: string;
  applicationType: string;
  subType?: string;
  label: string;
  legalBasis?: string;
}

export interface SituationAssessmentItem {
  conditionId: string;
  status: ApplicabilityStatus;
  reason: string;
}

export interface SituationAssessResponse {
  ok: boolean;
  model?: string;
  summary?: string;
  assessments?: SituationAssessmentItem[];
  code?: string;
  message?: string;
}

/**
 * 呼叫後端 /api/ai/assess 進行情況判斷（描述僅於當次請求使用，不保存）
 */
export async function assessSituationConditions(params: {
  apiKey: string;
  model: string;
  categoryName: string;
  situationDescription: string;
  conditions: SituationConditionPayload[];
}): Promise<SituationAssessResponse> {
  try {
    const res = await fetch('/api/ai/assess', {
      method: 'POST',
      headers: buildBackendHeaders(params.apiKey),
      body: JSON.stringify({
        model: params.model.trim() || DEFAULT_AI_MODEL,
        categoryName: params.categoryName,
        situationDescription: params.situationDescription,
        conditions: params.conditions,
      }),
    });
    const data = (await res.json()) as Partial<SituationAssessResponse>;
    return {
      ok: Boolean(res.ok && data.ok),
      model: data.model,
      summary: data.summary,
      assessments: data.assessments ?? [],
      code: data.code,
      message: data.message,
    };
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      message: '無法連接後端情況判斷服務，請稍後再試或改用手動逐項檢核。',
    };
  }
}
