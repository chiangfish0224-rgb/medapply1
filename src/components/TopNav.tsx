import { KeyRound } from 'lucide-react';

export type ActiveView = 'landing' | 'overview' | 'checklist' | 'qa' | 'form';

interface TopNavProps {
  activeView: ActiveView;
  hasUserApiKey: boolean;
  onNavigate: (view: ActiveView) => void;
  onOpenAiSettings: () => void;
}

export function TopNav({
  activeView,
  hasUserApiKey,
  onNavigate,
  onOpenAiSettings,
}: TopNavProps) {
  const navItems: { key: ActiveView; label: string }[] = [
    { key: 'landing', label: '首頁' },
    { key: 'overview', label: '進度總覽' },
    { key: 'checklist', label: '申辦項目檢核' },
    { key: 'qa', label: '申辦問答' },
    { key: 'form', label: '申請表填寫與匯出' },
  ];

  return (
    <header className="no-print border-b border-slate-200 bg-white/95 backdrop-blur-sm sm:sticky sm:top-0 sm:z-30">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="min-h-[44px] shrink-0 whitespace-nowrap text-left text-lg font-bold tracking-tight text-slate-900 transition-colors hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:text-xl"
        >
          智慧醫療機構申辦準備檢核系統
        </button>

        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
          <nav
            aria-label="主導覽列"
            className="flex flex-wrap items-center gap-1 sm:gap-3"
          >
            {navItems.map((item) => {
              const isActive = activeView === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onNavigate(item.key)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative min-h-[44px] shrink-0 whitespace-nowrap px-2.5 py-2 text-base font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                    isActive
                      ? 'text-teal-800'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-2.5 bottom-0 h-0.5 bg-teal-700"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* 右側 AI 設定按鈕 */}
          <button
            type="button"
            onClick={onOpenAiSettings}
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
              hasUserApiKey
                ? 'border-teal-700 bg-teal-50 text-teal-900 hover:bg-teal-100'
                : 'border-slate-300 bg-white text-slate-800 hover:border-teal-700 hover:bg-slate-50'
            }`}
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            <span>AI 設定</span>
          </button>
        </div>
      </div>
    </header>
  );
}
