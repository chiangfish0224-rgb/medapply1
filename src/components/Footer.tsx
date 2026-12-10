import { useState } from 'react';
import { RotateCcw } from 'lucide-react';

interface FooterProps {
  hasAnyProgress: boolean;
  onResetAll: () => void;
}

export function Footer({ hasAnyProgress, onResetAll }: FooterProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  return (
    <footer className="no-print mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="max-w-3xl space-y-2 text-base leading-relaxed text-slate-600">
          <p className="font-medium text-slate-800">
            資料參考自
            <a
              href="https://www.ntshb.gov.tw/"
              target="_blank"
              rel="noopener noreferrer"
              className="mx-1 underline decoration-slate-400 underline-offset-4 hover:text-teal-800"
            >
              南投縣政府衛生局（ntshb.gov.tw）
            </a>
            、衛生福利部《醫療機構設置標準》及相關醫事人員法規整理，僅供準備檢核與申請表列印參考，實際應備文件請以南投縣政府衛生局最新公告為準。
          </p>
          <p className="text-slate-500">
            隱私聲明：本系統不提供正式線上送件，亦不會將任何個人或機構資料上傳至外部伺服器；您的檢核進度與申請表草稿僅保存於目前瀏覽器本機中。
          </p>
        </div>

        <div className="shrink-0">
          {!confirmingReset ? (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              disabled={!hasAnyProgress}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-base font-medium text-slate-700 transition-colors duration-150 hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              重設全部示範進度
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-base font-medium text-slate-800">
                確定清除全部紀錄？
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmingReset(false);
                }}
                className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-lg bg-red-600 px-4 py-2 text-base font-semibold text-white transition-colors hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
              >
                確認重設
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-base font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                取消
              </button>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
