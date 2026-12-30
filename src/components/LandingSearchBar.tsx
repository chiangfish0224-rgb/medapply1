import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Mic,
  MicOff,
  Search,
  X,
} from 'lucide-react';
import {
  ApplicationType,
  InstitutionCategory,
} from '../data/nantouChecklistData';

interface SearchTarget {
  id: string;
  label: string;
  categoryId: InstitutionCategory['id'];
  categoryLabel: string;
  subType?: string;
  description: string;
  keywords: string[];
}

export interface SearchNavigationPayload {
  categoryId: InstitutionCategory['id'];
  subType?: string;
  applicationType?: 'all' | ApplicationType;
}

interface LandingSearchBarProps {
  onSelectResult: (payload: SearchNavigationPayload) => void;
}

// 瀏覽器原生 Web Speech API 型別精簡宣告（避免額外相依套件）
interface SpeechRecognitionResultItem {
  transcript: string;
}

interface SpeechRecognitionResultListLike {
  [index: number]: {
    [index: number]: SpeechRecognitionResultItem;
  };
}

interface SpeechRecognitionEventLike {
  results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

const SEARCH_TARGETS: SearchTarget[] = [
  {
    id: 'cat-hospital',
    label: '醫院',
    categoryId: 'hospital',
    categoryLabel: '醫院',
    description: '綜合醫院、專科醫院、精神科醫院',
    keywords: ['醫院', '綜合醫院', '專科醫院', '精神科醫院', '病床', '住院', '醫療法人'],
  },
  {
    id: 'cat-clinic',
    label: '診所（西醫／牙醫／中醫）',
    categoryId: 'clinic',
    categoryLabel: '診所',
    description: '西醫診所、牙醫診所、中醫診所與聯合診所',
    keywords: [
      '診所',
      '西醫',
      '西醫診所',
      '聯合診所',
      '家醫',
      '內科',
      '外科',
      '兒科',
      '婦產科',
      '眼科',
      '皮膚科',
      '耳鼻喉',
      '復健科',
      '醫美',
    ],
  },
  {
    id: 'sub-dental-clinic',
    label: '牙醫診所',
    categoryId: 'clinic',
    categoryLabel: '診所',
    subType: '牙醫診所',
    description: '牙科門診與診所設立（變更）自評檢核',
    keywords: ['牙醫', '牙醫診所', '牙科', '植牙', '矯正', '洗牙'],
  },
  {
    id: 'sub-tcm-clinic',
    label: '中醫診所',
    categoryId: 'clinic',
    categoryLabel: '診所',
    subType: '中醫診所',
    description: '中醫門診、傷科、針灸與中藥人員檢核',
    keywords: ['中醫', '中醫診所', '針灸', '傷科', '中藥'],
  },
  {
    id: 'allied-lab',
    label: '醫事檢驗所',
    categoryId: 'allied',
    categoryLabel: '醫事機構',
    subType: '醫事檢驗所',
    description: '醫事檢驗所專屬標準與共通申請項目',
    keywords: ['醫事檢驗所', '醫檢所', '醫檢', '檢驗所', '檢驗', '抽血', '採血'],
  },
  {
    id: 'allied-rad',
    label: '醫事放射所',
    categoryId: 'allied',
    categoryLabel: '醫事機構',
    subType: '醫事放射所',
    description: '醫事放射所游離輻射防護與共通申請項目',
    keywords: ['醫事放射所', '醫放所', '醫放', '放射所', '放射', 'x光', 'X光', '輻射'],
  },
  {
    id: 'allied-opt',
    label: '驗光所',
    categoryId: 'allied',
    categoryLabel: '醫事機構',
    subType: '驗光所',
    description: '獨立／附設驗光所查核表與共通申請項目',
    keywords: ['驗光所', '驗光', '眼鏡', '眼鏡行', '配鏡', '視力'],
  },
  {
    id: 'allied-pt',
    label: '物理治療所',
    categoryId: 'allied',
    categoryLabel: '醫事機構',
    subType: '物理治療所',
    description: '物理治療所復健空間設備與共通申請項目',
    keywords: ['物理治療所', '物理治療', '物治所', '物治', '物理', '電療', '牽引'],
  },
  {
    id: 'allied-ot',
    label: '職能治療所',
    categoryId: 'allied',
    categoryLabel: '醫事機構',
    subType: '職能治療所',
    description: '職能治療所評估訓練空間與共通申請項目',
    keywords: ['職能治療所', '職能治療', '職治所', '職治', '職能', '感統'],
  },
  {
    id: 'allied-slp',
    label: '語言治療所',
    categoryId: 'allied',
    categoryLabel: '醫事機構',
    subType: '語言治療所',
    description: '語言治療所評估治療空間與共通申請項目',
    keywords: ['語言治療所', '語言治療', '語治所', '語言', '吞嚥', '發音'],
  },
  {
    id: 'allied-aud',
    label: '聽力所',
    categoryId: 'allied',
    categoryLabel: '醫事機構',
    subType: '聽力所',
    description: '聽力所噪音標準、儀器與共通申請項目',
    keywords: ['聽力所', '聽力', '聽覺', '助聽器', '聽力檢查'],
  },
  {
    id: 'allied-dt',
    label: '牙體技術所',
    categoryId: 'allied',
    categoryLabel: '醫事機構',
    subType: '牙體技術所',
    description: '牙體技術所研磨防塵設備與共通申請項目',
    keywords: ['牙體技術所', '牙體技術', '牙技所', '牙技', '假牙', '齒模'],
  },
  {
    id: 'allied-den',
    label: '鑲牙所',
    categoryId: 'allied',
    categoryLabel: '醫事機構',
    subType: '鑲牙所',
    description: '鑲牙生管理辦法規範與共通申請項目',
    keywords: ['鑲牙所', '鑲牙', '鑲牙生', '補牙'],
  },
  {
    id: 'allied-hr',
    label: '居家呼吸照護所',
    categoryId: 'allied',
    categoryLabel: '醫事機構',
    subType: '居家呼吸照護所',
    description: '呼吸照護所 5 年年資、合作醫院與共通項目',
    keywords: ['居家呼吸照護所', '呼吸照護所', '居家呼吸', '呼吸治療', '呼吸'],
  },
  {
    id: 'cat-allied',
    label: '醫事機構（10 類）',
    categoryId: 'allied',
    categoryLabel: '醫事機構',
    description: '醫檢、放射、驗光、物治、職治、語言、聽力、牙技、鑲牙、居家呼吸照護所',
    keywords: ['醫事機構', '醫事'],
  },
  {
    id: 'cat-nursing',
    label: '護理之家（一般／產後／居家）',
    categoryId: 'nursing',
    categoryLabel: '護理之家',
    description: '一般護理之家、產後護理之家、居家護理所',
    keywords: [
      '護理之家',
      '護理機構',
      '一般護理之家',
      '產後護理之家',
      '產後護理',
      '坐月子',
      '月子中心',
      '居家護理所',
      '居家護理',
      '護理',
      '長照',
      '精神護理',
    ],
  },
];

const QUICK_SEARCH_TERMS = ['診所', '驗光所', '物理治療所', '護理之家', '醫院'];

function detectApplicationType(query: string): 'all' | ApplicationType {
  if (/歇業|停業|復業|關門|暫停營業/.test(query)) return '歇業';
  if (/變更|遷址|搬家|更名|換地址/.test(query)) return '變更';
  if (/開業|設立|新開|開立|開設/.test(query)) return '開業';
  return 'all';
}

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function matchSearchTargets(rawQuery: string): Array<SearchTarget & { score: number }> {
  const cleaned = rawQuery
    .trim()
    .toLowerCase()
    .replace(/[。，、！？!?,.\s]+/g, '');
  if (!cleaned) return [];

  const results: Array<SearchTarget & { score: number }> = [];

  for (const target of SEARCH_TARGETS) {
    let score = 0;
    const labelNorm = target.label.toLowerCase().replace(/[（()）／/\s]+/g, '');
    const catNorm = target.categoryLabel.toLowerCase();

    if (labelNorm === cleaned || target.subType?.toLowerCase() === cleaned) {
      score = 120;
    } else if (
      target.keywords.some((kw) => kw.toLowerCase() === cleaned)
    ) {
      score = 110;
    } else {
      for (const kw of target.keywords) {
        const kwLower = kw.toLowerCase();
        if (cleaned.includes(kwLower)) {
          score = Math.max(score, 60 + Math.min(kwLower.length * 8, 40));
        } else if (kwLower.includes(cleaned) && cleaned.length >= 1) {
          score = Math.max(score, 45 + Math.min(cleaned.length * 6, 30));
        }
      }
      if (score === 0 && (labelNorm.includes(cleaned) || catNorm.includes(cleaned))) {
        score = 35;
      }
    }

    if (score > 0) {
      results.push({ ...target, score });
    }
  }

  return results.sort((a, b) => b.score - a.score).slice(0, 6);
}

export function LandingSearchBar({ onSelectResult }: LandingSearchBarProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'info' | 'error';
    text: string;
  } | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  const matches = useMemo(() => matchSearchTargets(query), [query]);
  const detectedStage = useMemo(() => detectApplicationType(query), [query]);

  // 點擊搜尋框外部時收合建議清單
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 元件卸載時中止進行中的語音辨識
  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  const navigateToTarget = (target: SearchTarget, rawText: string) => {
    setIsOpen(false);
    setStatusMessage(null);
    const appType = detectApplicationType(rawText);
    onSelectResult({
      categoryId: target.categoryId,
      subType: target.categoryId === 'allied' ? target.subType : undefined,
      applicationType: appType,
    });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!query.trim()) {
      setStatusMessage({
        type: 'info',
        text: '請輸入或點擊麥克風說出欲申辦的機構類別（例如：診所、驗光所、物理治療所、護理之家）。',
      });
      inputRef.current?.focus();
      return;
    }

    if (matches.length === 0) {
      setIsOpen(true);
      setStatusMessage({
        type: 'error',
        text: `找不到符合「${query.trim()}」的機構類別，請嘗試輸入：醫院、診所、驗光所、物理治療所或護理之家。`,
      });
      return;
    }

    navigateToTarget(matches[0], query);
  };

  const handleToggleVoice = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const RecognitionCtor = getSpeechRecognitionCtor();
    if (!RecognitionCtor) {
      setStatusMessage({
        type: 'error',
        text: '目前瀏覽器不支援語音輸入功能，建議改用 Chrome 或 Edge 瀏覽器，或直接打字搜尋。',
      });
      return;
    }

    try {
      const recognition = new RecognitionCtor();
      recognition.lang = 'zh-TW';
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setStatusMessage({
          type: 'info',
          text: '正在聆聽中，請說出欲申辦的機構類別（例：「我要開驗光所」、「牙醫診所」）…',
        });
      };

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim() ?? '';
        if (!transcript) return;
        setQuery(transcript);
        setIsOpen(true);

        const spokenMatches = matchSearchTargets(transcript);
        if (spokenMatches.length === 0) {
          setStatusMessage({
            type: 'error',
            text: `已辨識「${transcript}」，但找不到對應機構類別，請再說一次或改用打字搜尋。`,
          });
          return;
        }

        // 辨識結果明確符合單一類別或高信心關鍵字時，直接跳轉至對應檢核頁
        const top = spokenMatches[0];
        if (spokenMatches.length === 1 || top.score >= 95) {
          navigateToTarget(top, transcript);
        } else {
          setStatusMessage({
            type: 'info',
            text: `已辨識「${transcript}」，請點選下方相符的機構類別前往檢核。`,
          });
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setStatusMessage({
            type: 'error',
            text: '無法取得麥克風權限，請於瀏覽器允許麥克風存取後再試，或直接打字搜尋。',
          });
        } else if (event.error === 'no-speech') {
          setStatusMessage({
            type: 'info',
            text: '未偵測到語音內容，請再按一次麥克風按鈕並說出機構類別。',
          });
        } else if (event.error !== 'aborted') {
          setStatusMessage({
            type: 'error',
            text: '語音辨識發生錯誤，請再試一次或直接打字搜尋。',
          });
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setStatusMessage({
        type: 'error',
        text: '無法啟動語音輸入，請確認麥克風裝置正常或直接打字搜尋。',
      });
    }
  };

  return (
    <div ref={containerRef} className="mx-auto mt-6 max-w-2xl">
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="搜尋欲申辦的醫療或醫事機構類別"
        className="relative"
      >
        <div
          className={`flex min-h-[54px] items-center gap-2 rounded-full border bg-white pl-4 pr-2 shadow-sm transition-all ${
            isListening
              ? 'border-red-500 ring-2 ring-red-200'
              : 'border-slate-300 hover:border-slate-400 focus-within:border-teal-700 focus-within:ring-2 focus-within:ring-teal-700/15'
          }`}
        >
          <Search
            className="h-5 w-5 shrink-0 text-slate-400"
            aria-hidden="true"
          />

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
              if (statusMessage) setStatusMessage(null);
            }}
            onFocus={() => {
              if (query.trim()) setIsOpen(true);
            }}
            placeholder="輸入或語音搜尋機構類別（例：診所、驗光所、護理之家…）"
            aria-label="輸入欲申辦的機構類別"
            aria-expanded={isOpen && query.trim().length > 0}
            aria-controls="landing-search-suggestions"
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />

          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setIsOpen(false);
                setStatusMessage(null);
                inputRef.current?.focus();
              }}
              aria-label="清除搜尋文字"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={handleToggleVoice}
            aria-label={isListening ? '停止語音搜尋' : '使用語音搜尋機構類別'}
            aria-pressed={isListening}
            title={isListening ? '點擊停止聆聽' : '語音搜尋（繁體中文）'}
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
              isListening
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'text-teal-700 hover:bg-teal-50'
            }`}
          >
            {isListening ? (
              <MicOff className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Mic className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          <button
            type="submit"
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-teal-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            前往
          </button>
        </div>

        {/* 即時搜尋建議下拉選單 */}
        {isOpen && query.trim().length > 0 && (
          <div
            id="landing-search-suggestions"
            role="listbox"
            aria-label="機構類別搜尋建議"
            className="absolute left-0 right-0 z-20 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg"
          >
            {matches.length === 0 ? (
              <div className="px-4 py-4 text-left text-sm text-slate-600">
                找不到相符的機構類別，請改輸入「醫院」、「診所」、「醫事檢驗所」、「驗光所」、「物理治療所」或「護理之家」。
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {matches.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => navigateToTarget(item, query)}
                      className="flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-teal-50 focus-visible:bg-teal-50 focus-visible:outline-none"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-bold text-slate-900">
                            {item.label}
                          </span>
                          <span className="text-xs font-medium text-teal-800">
                            {item.categoryLabel}
                            {detectedStage !== 'all'
                              ? ` · ${detectedStage === '歇業' ? '停／復／歇業' : `${detectedStage}申請`}`
                              : ''}
                          </span>
                        </div>
                        <p className="truncate text-sm text-slate-500">
                          {item.description}
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-teal-700">
                        前往
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </form>

      {/* 語音狀態或查無結果提示 */}
      {statusMessage && (
        <p
          role="status"
          className={`mt-2.5 rounded-lg border px-3.5 py-2 text-left text-sm font-medium ${
            statusMessage.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-900'
              : 'border-teal-200 bg-teal-50 text-teal-900'
          }`}
        >
          {statusMessage.text}
        </p>
      )}

      {/* 常見搜尋快捷鍵 */}
      <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-slate-500">
        <span>常見搜尋：</span>
        {QUICK_SEARCH_TERMS.map((term) => (
          <button
            key={term}
            type="button"
            onClick={() => {
              const found = matchSearchTargets(term);
              if (found.length > 0) {
                navigateToTarget(found[0], term);
              }
            }}
            className="underline decoration-slate-300 underline-offset-4 transition-colors hover:text-teal-800 hover:decoration-teal-700"
          >
            {term}
          </button>
        ))}
      </div>
    </div>
  );
}
