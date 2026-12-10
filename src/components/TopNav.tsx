export type ActiveView = 'home' | 'checklist' | 'form';

interface TopNavProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
}

export function TopNav({ activeView, onNavigate }: TopNavProps) {
  const navItems: { key: ActiveView; label: string }[] = [
    { key: 'home', label: '首頁進度總覽' },
    { key: 'checklist', label: '申辦項目檢核' },
    { key: 'form', label: '申請表填寫與匯出' },
  ];

  return (
    <header className="no-print border-b border-slate-200 bg-white/95 backdrop-blur-sm sm:sticky sm:top-0 sm:z-30">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="min-h-[44px] shrink-0 whitespace-nowrap text-left text-lg font-bold tracking-tight text-slate-900 transition-colors hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:text-xl"
        >
          智慧醫療機構申辦回復系統
        </button>

        <nav
          aria-label="主導覽列"
          className="flex flex-wrap items-center gap-1 sm:gap-5"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative min-h-[44px] shrink-0 whitespace-nowrap px-3 py-2 text-base font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                  isActive
                    ? 'text-teal-800'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 bottom-0 h-0.5 bg-teal-700"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
