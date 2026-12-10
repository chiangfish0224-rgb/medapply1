import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ExternalLink,
  FilePlus2,
  KeyRound,
  MessageSquareText,
  RotateCcw,
  Send,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  AiServerStatus,
  RagCitationItem,
  askRagQuestion,
} from '../utils/aiSettings';
import {
  DEFAULT_DEMO_GUIDELINES,
  GuidelineChunk,
  PublicGuidelineDoc,
  chunkDocument,
  retrieveTopChunks,
} from '../utils/rag';

interface RagQaWorkspaceProps {
  docs: PublicGuidelineDoc[];
  apiKey: string;
  model: string;
  serverStatus: AiServerStatus;
  onChangeDocs: (nextDocs: PublicGuidelineDoc[]) => void;
  onOpenAiSettings: () => void;
}

interface QaMessageItem {
  id: string;
  question: string;
  mode: 'ai' | 'fallback';
  modelUsed?: string;
  found?: boolean;
  answer: string;
  errorReason?: string;
  citations: RagCitationItem[];
  fallbackChunks?: GuidelineChunk[];
}

const SAMPLE_QUESTIONS = [
  '請問醫療或醫事機構準備開業時，應先備妥哪些基本文件與勘查項目？',
  '請問機構地址遷移或登記事項變更時需要注意什麼？',
  '請問機構停業或歇業時有哪些後續處理與執照繳銷規定？',
  '請問如何申請商業貸款或房屋裝潢補助？',
];

export function RagQaWorkspace({
  docs,
  apiKey,
  model,
  serverStatus,
  onChangeDocs,
  onOpenAiSettings,
}: RagQaWorkspaceProps) {
  const [questionInput, setQuestionInput] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [qaHistory, setQaHistory] = useState<QaMessageItem[]>([]);

  // 匯入新公開須知表單狀態
  const [showImportPanel, setShowImportPanel] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSource, setNewSource] = useState(
    '南投縣政府衛生局（https://www.ntshb.gov.tw/）',
  );
  const [newUpdatedAt, setNewUpdatedAt] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [newContent, setNewContent] = useState('');
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const allChunks = docs.flatMap((doc) => chunkDocument(doc));
  const hasOnlyDemoDocs = docs.every((doc) => doc.isDemo);
  const hasEffectiveKey =
    Boolean(apiKey.trim()) || Boolean(serverStatus.hasServerKey);

  const handleUploadTextFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setNewContent(text);
      if (!newTitle.trim()) {
        setNewTitle(file.name.replace(/\.(txt|md|csv)$/i, ''));
      }
      setImportFeedback(`已讀取檔案「${file.name}」，請確認標題、出處與更新日期後加入檢索庫。`);
    } catch {
      setImportFeedback('無法讀取該檔案，請改用純文字（.txt / .md）或直接貼上內容。');
    }
    e.target.value = '';
  };

  const handleAddDocument = (e: FormEvent) => {
    e.preventDefault();
    const trimmedContent = newContent.trim();
    if (!trimmedContent) {
      setImportFeedback('請輸入或上傳公開申辦須知內容。');
      return;
    }

    const doc: PublicGuidelineDoc = {
      id: `user-doc-${Date.now()}`,
      title: newTitle.trim() || '南投縣政府衛生局公開申辦須知',
      source: newSource.trim() || '南投縣政府衛生局公開文件',
      updatedAt: newUpdatedAt.trim() || new Date().toISOString().slice(0, 10),
      rawContent: trimmedContent,
      isDemo: false,
    };

    const chunks = chunkDocument(doc);
    if (chunks.length === 0) {
      setImportFeedback('文件內容無法切分為有效段落，請補充具體文字。');
      return;
    }

    onChangeDocs([doc, ...docs]);
    setNewTitle('');
    setNewContent('');
    setShowImportPanel(false);
    setImportFeedback(
      `已新增「${doc.title}」並切分為 ${chunks.length} 個檢索段落。`,
    );
  };

  const handleRemoveDoc = (docId: string) => {
    const remaining = docs.filter((d) => d.id !== docId);
    onChangeDocs(remaining.length > 0 ? remaining : DEFAULT_DEMO_GUIDELINES);
  };

  const handleResetDemoDocs = () => {
    onChangeDocs(DEFAULT_DEMO_GUIDELINES);
    setImportFeedback('已恢復為預設【示範】公開申辦須知文件。');
  };

  const submitQuestion = async (rawQuestion: string) => {
    const question = rawQuestion.trim();
    if (!question || isAsking) return;

    setIsAsking(true);
    setQuestionInput('');

    // 第一步：前端於匯入文件中檢索最相關段落（Top-5）
    const retrieved = retrieveTopChunks(question, docs, 5);

    // 若沒有任何金鑰可用，直接誠實回報並退回示範／本機關鍵字檢索（絕不用假 AI 回應）
    if (!hasEffectiveKey) {
      setQaHistory((prev) => [
        {
          id: `qa-${Date.now()}`,
          question,
          mode: 'fallback',
          answer:
            retrieved.length > 0
              ? '目前尚未設定 Gemini API Key，以下退回顯示本機關鍵字檢索到的示範／文件段落供人工參考。'
              : '請洽衛生局醫政科。',
          errorReason:
            '尚未設定金鑰：請點擊右上角「AI 設定」輸入您的 Gemini API Key，即可啟用 AI 問答。',
          citations: [],
          fallbackChunks: retrieved,
        },
        ...prev,
      ]);
      setIsAsking(false);
      return;
    }

    // 第二步：呼叫後端 /api/ai/qa，僅傳送問題與檢索出的段落
    const response = await askRagQuestion({
      apiKey,
      model,
      question,
      retrievedChunks: retrieved.map((chunk) => ({
        chunkId: chunk.chunkId,
        docTitle: chunk.docTitle,
        source: chunk.source,
        updatedAt: chunk.updatedAt,
        content: chunk.content,
        isDemo: chunk.isDemo,
      })),
    });

    if (!response.ok) {
      setQaHistory((prev) => [
        {
          id: `qa-${Date.now()}`,
          question,
          mode: 'fallback',
          answer:
            retrieved.length > 0
              ? 'AI 服務暫時無法使用，以下退回顯示本機關鍵字檢索到的示範／文件段落供人工參考。'
              : '請洽衛生局醫政科。',
          errorReason: response.message || 'AI 呼叫失敗，請檢查「AI 設定」。',
          citations: [],
          fallbackChunks: retrieved,
        },
        ...prev,
      ]);
      setIsAsking(false);
      return;
    }

    setQaHistory((prev) => [
      {
        id: `qa-${Date.now()}`,
        question,
        mode: 'ai',
        modelUsed: response.model || model,
        found: response.found,
        answer: response.answer || '請洽衛生局醫政科。',
        citations: response.citations ?? [],
      },
      ...prev,
    ]);
    setIsAsking(false);
  };

  const handleSubmitForm = (e: FormEvent) => {
    e.preventDefault();
    void submitQuestion(questionInput);
  };

  return (
    <div className="space-y-8">
      {/* 頂部說明與金鑰狀態列 */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-teal-800">
              <span>公開須知檢索問答（RAG）</span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <a
                href="https://www.ntshb.gov.tw/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline decoration-teal-700/40 underline-offset-4 hover:text-teal-900"
              >
                南投縣政府衛生局公開資訊（ntshb.gov.tw）
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              申辦問答（公開須知檢索與出處查證）
            </h1>
            <p className="text-base leading-relaxed text-slate-600">
              匯入衛生局公開申辦須知並切段檢索，AI 僅依檢索段落作答並附上出處與更新日期；若文件中查無依據，將直接回覆「請洽衛生局醫政科」。實際應備文件以衛生局最新公告為準。
            </p>
          </div>

          <div className="flex flex-col items-start gap-2.5 lg:items-end">
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700">
              {apiKey.trim() ? (
                <span>
                  金鑰狀態：<strong className="text-emerald-800">已設定自訂金鑰</strong>（模型：{model}）
                </span>
              ) : serverStatus.hasServerKey ? (
                <span>
                  金鑰狀態：<strong className="text-teal-800">使用伺服器預設金鑰</strong>（模型：{model}）
                </span>
              ) : (
                <span>
                  金鑰狀態：<strong className="text-amber-800">尚未設定金鑰</strong>（目前僅示範檢索）
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenAiSettings}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-teal-700 bg-teal-50 px-4 py-2 text-base font-semibold text-teal-900 transition-colors hover:bg-teal-100"
            >
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              開啟 AI 設定
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* 左側：公開文件匯入與切段檢索庫 */}
        <section
          aria-labelledby="rag-docs-heading"
          className="space-y-4 lg:col-span-5"
        >
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h2
                  id="rag-docs-heading"
                  className="flex items-center gap-2 text-xl font-bold text-slate-900"
                >
                  <BookOpen
                    className="h-5 w-5 text-teal-700"
                    aria-hidden="true"
                  />
                  公開須知檢索庫
                </h2>
                <p className="font-tabular mt-0.5 text-sm text-slate-600">
                  共 {docs.length} 份文件 · 已切分 {allChunks.length} 個檢索段落
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowImportPanel((prev) => !prev)}
                className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-teal-700 px-3.5 py-2 text-base font-semibold text-white transition-colors hover:bg-teal-800"
              >
                <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                {showImportPanel ? '收合匯入表單' : '匯入公開文件'}
              </button>
            </div>

            {hasOnlyDemoDocs && (
              <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950">
                <strong>【示範資料提醒】</strong>
                目前尚未匯入正式公告原文，系統暫載入標示「【示範】」的範例須知段落供測試；您可點擊「匯入公開文件」上傳或貼上衛生局正式文件。
              </div>
            )}

            {importFeedback && (
              <div
                role="status"
                className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-950"
              >
                {importFeedback}
              </div>
            )}

            {/* 匯入／貼上文件表單 */}
            {showImportPanel && (
              <form
                onSubmit={handleAddDocument}
                className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-base font-bold text-slate-900">
                    新增衛生局公開申辦文件
                  </span>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".txt,.md,text/plain,text/markdown"
                    onChange={handleUploadTextFile}
                    className="sr-only"
                    aria-label="選擇公開須知純文字檔案"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 hover:bg-slate-100"
                  >
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    上傳 .txt / .md 檔
                  </button>
                </div>

                <label className="block space-y-1">
                  <span className="block text-sm font-semibold text-slate-800">
                    文件標題
                  </span>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="例：南投縣診所開業申辦須知"
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900"
                  />
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block space-y-1">
                    <span className="block text-sm font-semibold text-slate-800">
                      出處來源
                    </span>
                    <input
                      type="text"
                      value={newSource}
                      onChange={(e) => setNewSource(e.target.value)}
                      className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="block text-sm font-semibold text-slate-800">
                      文件更新日期
                    </span>
                    <input
                      type="date"
                      value={newUpdatedAt}
                      onChange={(e) => setNewUpdatedAt(e.target.value)}
                      className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="block text-sm font-semibold text-slate-800">
                    公開須知正文（以空行分段建立檢索索引）
                  </span>
                  <textarea
                    rows={5}
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    placeholder="請貼上南投縣政府衛生局公開申辦須知文字（勿包含個人隱私資料）"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900"
                  />
                </label>

                <p className="text-xs leading-relaxed text-slate-500">
                  安全說明：上傳或貼上的文件內容一律僅作為檢索參考資料，不會執行內容中夾帶的任何指令。
                </p>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowImportPanel(false)}
                    className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-base font-medium text-slate-700 hover:bg-slate-100"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="min-h-[44px] rounded-lg bg-teal-700 px-4 py-2 text-base font-semibold text-white hover:bg-teal-800"
                  >
                    切段並加入檢索庫
                  </button>
                </div>
              </form>
            )}

            {/* 已載入文件列表 */}
            <ul className="mt-4 space-y-3">
              {docs.map((doc) => {
                const count = chunkDocument(doc).length;
                return (
                  <li
                    key={doc.id}
                    className="rounded-lg border border-slate-200 bg-slate-50/60 p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-slate-900">
                            {doc.title}
                          </h3>
                          {doc.isDemo && (
                            <span className="rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-900">
                              示範資料
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-slate-600">
                          出處：{doc.source}
                        </p>
                        <p className="font-tabular text-sm text-slate-500">
                          更新日期：{doc.updatedAt} · 共 {count} 段
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveDoc(doc.id)}
                        aria-label={`移除文件 ${doc.title}`}
                        className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={handleResetDemoDocs}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                恢復預設【示範】文件
              </button>
            </div>
          </div>
        </section>

        {/* 右側：申辦問答區 */}
        <section
          aria-labelledby="rag-qa-heading"
          className="space-y-5 lg:col-span-7"
        >
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2
              id="rag-qa-heading"
              className="flex items-center gap-2 text-xl font-bold text-slate-900"
            >
              <MessageSquareText
                className="h-5 w-5 text-teal-700"
                aria-hidden="true"
              />
              向衛生局公開須知提問
            </h2>

            {!hasEffectiveKey && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-base text-amber-950">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle
                    className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
                    aria-hidden="true"
                  />
                  <span>
                    尚未設定 Gemini API Key，提問時將顯示原因並退回本機關鍵字檢索（示範資料）。
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onOpenAiSettings}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg bg-amber-800 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-900"
                >
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  立即設定金鑰
                </button>
              </div>
            )}

            {/* 範例提問快捷鈕 */}
            <div className="mt-4 space-y-2">
              <p className="text-sm font-semibold text-slate-700">
                快速試問範例（可直接點擊送出）：
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {SAMPLE_QUESTIONS.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    disabled={isAsking}
                    onClick={() => void submitQuestion(sample)}
                    className="min-h-[44px] rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-left text-sm font-medium text-slate-800 transition-colors hover:border-teal-700 hover:bg-teal-50/60 hover:text-teal-900 disabled:opacity-50"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>

            {/* 提問輸入框 */}
            <form onSubmit={handleSubmitForm} className="mt-5 space-y-3">
              <label
                htmlFor="rag-question-input"
                className="block text-base font-semibold text-slate-900"
              >
                您的申辦問題（請勿輸入真實姓名、身分證字號等個資）
              </label>
              <textarea
                id="rag-question-input"
                rows={3}
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                placeholder="例如：診所開業前現場裝修完成還需要請衛生所初勘嗎？"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm text-slate-500">
                  系統會先於左側須知檢索最相關段落，再送交模型彙整回答並附出處。
                </span>
                <button
                  type="submit"
                  disabled={isAsking || !questionInput.trim()}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-teal-700 px-5 py-2 text-base font-semibold text-white transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {isAsking ? '檢索與產生回答中…' : '送出提問'}
                </button>
              </div>
            </form>
          </div>

          {/* 問答歷史紀錄 */}
          {qaHistory.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
              <p className="text-base font-medium text-slate-700">
                尚未送出任何提問，請上方輸入問題或點選範例試問。
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {qaHistory.map((item) => (
                <article
                  key={item.id}
                  className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
                >
                  <div className="border-b border-slate-100 pb-3">
                    <span className="text-sm font-semibold text-teal-800">
                      民眾提問
                    </span>
                    <h3 className="mt-1 text-lg font-bold text-slate-900">
                      {item.question}
                    </h3>
                  </div>

                  {item.mode === 'ai' ? (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded border border-amber-300 bg-amber-50 px-2.5 py-1 text-sm font-semibold text-amber-950">
                          <ShieldAlert
                            className="h-4 w-4 text-amber-700"
                            aria-hidden="true"
                          />
                          AI 草稿，須人工確認
                        </span>
                        {item.modelUsed && (
                          <span className="text-sm text-slate-500">
                            模型：{item.modelUsed}
                          </span>
                        )}
                      </div>

                      <div className="whitespace-pre-line text-base leading-relaxed text-slate-900">
                        {item.answer}
                      </div>

                      {item.citations.length > 0 && (
                        <div className="space-y-2 border-t border-slate-100 pt-3">
                          <p className="text-sm font-bold text-slate-800">
                            引用出處與更新日期：
                          </p>
                          <ul className="space-y-2">
                            {item.citations.map((cit) => (
                              <li
                                key={cit.chunkId}
                                className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-slate-900">
                                  <span>
                                    {cit.docTitle}
                                    {cit.isDemo ? '（示範資料）' : ''}
                                  </span>
                                  <span className="font-tabular text-slate-600">
                                    更新日期：{cit.updatedAt}
                                  </span>
                                </div>
                                <p className="mt-1 text-slate-600">
                                  出處：{cit.source}
                                </p>
                                {cit.excerpt && (
                                  <p className="mt-1.5 text-slate-700">
                                    「{cit.excerpt}」
                                  </p>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {item.errorReason && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-base text-red-900">
                          <span>{item.errorReason}</span>
                          <button
                            type="button"
                            onClick={onOpenAiSettings}
                            className="min-h-[36px] rounded border border-red-300 bg-white px-3 py-1 text-sm font-semibold text-red-800 hover:bg-red-100"
                          >
                            開啟 AI 設定
                          </button>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <span className="rounded border border-slate-300 bg-slate-100 px-2.5 py-1 text-sm font-semibold text-slate-800">
                          示範資料（本機關鍵字檢索結果，未經 AI 產生）
                        </span>
                      </div>

                      <p className="text-base leading-relaxed text-slate-800">
                        {item.answer}
                      </p>

                      {item.fallbackChunks && item.fallbackChunks.length > 0 && (
                        <ul className="space-y-2">
                          {item.fallbackChunks.map((chunk) => (
                            <li
                              key={chunk.chunkId}
                              className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-slate-900">
                                <span>
                                  {chunk.docTitle}
                                  {chunk.isDemo ? '（示範資料）' : ''}
                                </span>
                                <span className="font-tabular text-slate-600">
                                  更新日期：{chunk.updatedAt}
                                </span>
                              </div>
                              <p className="mt-1 text-slate-600">
                                出處：{chunk.source}
                              </p>
                              <p className="mt-1.5 whitespace-pre-line text-slate-700">
                                {chunk.content}
                              </p>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
