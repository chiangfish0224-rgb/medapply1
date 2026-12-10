import { ApplicationItem, InstitutionCategory } from '../data/nantouChecklistData';

export type CheckedStateMap = Record<string, boolean>;

export const STORAGE_KEY = 'nantou-medical-checklist-progress-v1';
export const FORM_STORAGE_KEY = 'nantou-medical-application-form-v1';

export interface ProgressStats {
  completed: number;
  total: number;
  percentage: number;
  isComplete: boolean;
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
    const sanitized: CheckedStateMap = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (value === true) {
        sanitized[key] = true;
      }
    }
    return sanitized;
  } catch {
    return {};
  }
}

export function saveCheckedState(checkedMap: CheckedStateMap): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedMap));
  } catch {
    // Ignore storage errors
  }
}
