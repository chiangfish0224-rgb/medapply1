import {
  ApplicationItem,
  ApplicationType,
  InstitutionCategory,
} from '../data/nantouChecklistData';

export type CheckedStateMap = Record<string, boolean>;

export const STORAGE_KEY = 'nantou-medical-checklist-progress-v1';
export const FORM_STORAGE_KEY = 'nantou-medical-application-form-v1';
export const DRAFT_META_KEY = 'nantou-medical-draft-meta-v1';

export interface ProgressStats {
  completed: number;
  total: number;
  percentage: number;
  isComplete: boolean;
}

export interface DraftMeta {
  savedAt: string;
  lastCategoryId?: InstitutionCategory['id'];
  lastAppType?: 'all' | ApplicationType;
}

export interface ProgressDraftSnapshot {
  version: 1;
  savedAt: string;
  lastCategoryId?: InstitutionCategory['id'];
  lastAppType?: 'all' | ApplicationType;
  checkedMap: CheckedStateMap;
  formData?: Record<string, unknown>;
}

export function calculatePercentage(completed: number, total: number): number {
  if (total <= 0 || !Number.isFinite(total) || !Number.isFinite(completed)) {
    return 0;
  }
  const clamped = Math.max(0, Math.min(completed, total));
  return Math.round((clamped / total) * 100);
}

export function getItemProgress(
  item: ApplicationItem,
  checkedMap: CheckedStateMap,
): ProgressStats {
  const total = item.conditions.length;
  const completed = item.conditions.reduce(
    (sum, condition) => sum + (checkedMap[condition.id] ? 1 : 0),
    0,
  );
  const percentage = calculatePercentage(completed, total);
  return {
    completed,
    total,
    percentage,
    isComplete: total > 0 && completed === total,
  };
}

export function getCategoryProgress(
  category: InstitutionCategory,
  checkedMap: CheckedStateMap,
): ProgressStats {
  const total = category.items.reduce(
    (sum, item) => sum + item.conditions.length,
    0,
  );
  const completed = category.items.reduce(
    (sum, item) =>
      sum +
      item.conditions.reduce(
        (condSum, condition) => condSum + (checkedMap[condition.id] ? 1 : 0),
        0,
      ),
    0,
  );
  const percentage = calculatePercentage(completed, total);
  return {
    completed,
    total,
    percentage,
    isComplete: total > 0 && completed === total,
  };
}

export function getOverallProgress(
  categories: InstitutionCategory[],
  checkedMap: CheckedStateMap,
): ProgressStats & { completedItems: number; totalItems: number } {
  let total = 0;
  let completed = 0;
  let totalItems = 0;
  let completedItems = 0;

  for (const category of categories) {
    for (const item of category.items) {
      totalItems += 1;
      const stats = getItemProgress(item, checkedMap);
      total += stats.total;
      completed += stats.completed;
      if (stats.isComplete) {
        completedItems += 1;
      }
    }
  }

  return {
    completed,
    total,
    percentage: calculatePercentage(completed, total),
    isComplete: total > 0 && completed === total,
    completedItems,
    totalItems,
  };
}

export function loadCheckedState(): CheckedStateMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    return sanitizeCheckedMap(parsed);
  } catch {
    return {};
  }
}

export function sanitizeCheckedMap(raw: unknown): CheckedStateMap {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const sanitized: CheckedStateMap = {};
  for (const [key, value] of Object.entries(raw)) {
    if (value === true) {
      sanitized[key] = true;
    }
  }
  return sanitized;
}

export function saveCheckedState(checkedMap: CheckedStateMap): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedMap));
  } catch {
    // Ignore storage errors
  }
}

export function loadDraftMeta(): DraftMeta | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_META_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DraftMeta>;
    if (!parsed || typeof parsed.savedAt !== 'string') return null;
    return {
      savedAt: parsed.savedAt,
      lastCategoryId: parsed.lastCategoryId,
      lastAppType: parsed.lastAppType,
    };
  } catch {
    return null;
  }
}

export function saveDraftMeta(meta: DraftMeta): void {
  try {
    window.localStorage.setItem(DRAFT_META_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage errors
  }
}

export function clearDraftMeta(): void {
  try {
    window.localStorage.removeItem(DRAFT_META_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function formatSavedTimestamp(isoString: string | null | undefined): string {
  if (!isoString) return '尚未手動暫存';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '尚未手動暫存';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function exportDraftSnapshotFile(snapshot: ProgressDraftSnapshot): void {
  const json = JSON.stringify(snapshot, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const datePart = snapshot.savedAt.slice(0, 10) || 'draft';
  const link = document.createElement('a');
  link.href = url;
  link.download = `智慧醫療機構申辦檢核暫存_${datePart}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const VALID_CATEGORIES = new Set<InstitutionCategory['id']>([
  'hospital',
  'clinic',
  'allied',
  'nursing',
]);
const VALID_APP_TYPES = new Set<'all' | ApplicationType>([
  'all',
  '開業',
  '變更',
  '歇業',
]);

export function parseDraftSnapshotJson(
  rawText: string,
): ProgressDraftSnapshot | null {
  try {
    const parsed = JSON.parse(rawText) as Partial<ProgressDraftSnapshot>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (!parsed.checkedMap || typeof parsed.checkedMap !== 'object') {
      return null;
    }

    const lastCategoryId =
      parsed.lastCategoryId && VALID_CATEGORIES.has(parsed.lastCategoryId)
        ? parsed.lastCategoryId
        : undefined;
    const lastAppType =
      parsed.lastAppType && VALID_APP_TYPES.has(parsed.lastAppType)
        ? parsed.lastAppType
        : undefined;

    return {
      version: 1,
      savedAt:
        typeof parsed.savedAt === 'string'
          ? parsed.savedAt
          : new Date().toISOString(),
      lastCategoryId,
      lastAppType,
      checkedMap: sanitizeCheckedMap(parsed.checkedMap),
      formData:
        parsed.formData && typeof parsed.formData === 'object'
          ? (parsed.formData as Record<string, unknown>)
          : undefined,
    };
  } catch {
    return null;
  }
}
