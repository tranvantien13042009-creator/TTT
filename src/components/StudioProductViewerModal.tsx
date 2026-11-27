import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import html2canvas from 'html2canvas';
import {
  X, Headphones, Presentation, Video, Network, BookOpen, HelpCircle,
  Sparkles, Table, Play, Pause, Volume2, Download, Copy, Check,
  ChevronLeft, ChevronRight, RotateCw, Eye, EyeOff, CheckCircle2,
  XCircle, Award, Search, ArrowUpDown, ZoomIn, ZoomOut, Loader2,
  Clock, Lightbulb, AlertTriangle, ExternalLink, Layers
} from 'lucide-react';

export type StudioProductType =
  | 'audio'
  | 'slide'
  | 'video'
  | 'mindmap'
  | 'flashcards'
  | 'quiz'
  | 'infographic'
  | 'datatable';

export interface StudioAudioData {
  title: string;
  durationEstimate?: string;
  summary: string;
  highlights?: string[];
  dialogue: Array<{ speaker: string; text: string }>;
}

export interface StudioSlideData {
  title: string;
  subtitle?: string;
  slides: Array<{
    slideNumber: number;
    title: string;
    subtitle?: string;
    bullets: string[];
    highlightBox?: string;
    speakerNotes?: string;
  }>;
}

export interface StudioVideoData {
  title: string;
  totalDuration?: string;
  hook?: string;
  learningObjectives?: string[];
  scenes: Array<{
    sceneNumber: number;
    timestamp: string;
    title: string;
    visualDirection: string;
    narration: string;
    keyTakeaway?: string;
  }>;
}

export interface StudioMindMapData {
  rootTitle: string;
  rootSummary?: string;
  branches: Array<{
    id: string;
    title: string;
    color?: string;
    summary?: string;
    children: Array<{
      id: string;
      title: string;
      detail: string;
      examples?: string[];
    }>;
  }>;
}

export interface StudioFlashcardsData {
  title: string;
  subject?: string;
  cards: Array<{
    front: string;
    back: string;
    hint?: string;
  }>;
}

export interface StudioQuizData {
  title: string;
  questions: Array<{
    id?: number;
    questionText: string;
    options: string[];
    correctOption: number;
    explanation?: string;
    sourceCitation?: string;
  }>;
}

export interface StudioInfographicData {
  headline: string;
  subtitle?: string;
  stats: Array<{ value: string; label: string; note?: string }>;
  pillars: Array<{ title: string; summary: string; tag?: string }>;
  steps: Array<{ step: number; title: string; detail: string }>;
  pitfalls: string[];
  takeaway: string;
}

export interface StudioDataTableData {
  title: string;
  description?: string;
  columns: string[];
  rows: string[][];
  insights?: string[];
}

export interface StudioArtifact {
  id: string;
  type: StudioProductType;
  title: string;
  createdAt: string;
  sourceCount: number;
  data: any;
  audioUrl?: string;
}

interface StudioProductViewerModalProps {
  artifact: StudioArtifact | null;
  onClose: () => void;
  onUpdateArtifact: (id: string, patch: Partial<StudioArtifact>) => void;
  onOpenQuizInTab?: (questions: StudioQuizData['questions'], title: string) => void;
  onToast?: (msg: string) => void;
}

export const STUDIO_META: Record<
  StudioProductType,
  { label: string; subtitle: string; icon: React.ComponentType<{ className?: string }>; accentClass: string }
> = {
  audio: {
    label: 'Audio Overview',
    subtitle: 'Podcast tóm tắt đối thoại 2 giọng đọc AI',
    icon: Headphones,
    accentClass: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50'
  },
  slide: {
    label: 'Slide Deck',
    subtitle: 'Bộ bài giảng trình chiếu cấu trúc hóa',
    icon: Presentation,
    accentClass: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50'
  },
  video: {
    label: 'Video Overview',
    subtitle: 'Kịch bản phân cảnh & thuyết minh theo mốc thời gian',
    icon: Video,
    accentClass: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50'
  },
  mindmap: {
    label: 'Mind Map',
    subtitle: 'Sơ đồ tư duy phân nhánh tương tác',
    icon: Network,
    accentClass: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/50'
  },
  flashcards: {
    label: 'Flashcards',
    subtitle: 'Thẻ ghi nhớ lật 3D (Đã lưu vào thư viện)',
    icon: BookOpen,
    accentClass: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50'
  },
  quiz: {
    label: 'Quiz',
    subtitle: 'Trắc nghiệm kiểm tra kiến thức bám sát nguồn',
    icon: HelpCircle,
    accentClass: 'text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/50'
  },
  infographic: {
    label: 'Infographic',
    subtitle: 'Poster tổng hợp trực quan dễ ghi nhớ',
    icon: Sparkles,
    accentClass: 'text-pink-600 dark:text-pink-400 bg-pink-50 dark:bg-pink-950/50'
  },
  datatable: {
    label: 'Data Table',
    subtitle: 'Bảng dữ liệu so sánh có sắp xếp & xuất CSV',
    icon: Table,
    accentClass: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50'
  }
};

const BRANCH_COLORS: Record<string, { border: string; bg: string; dot: string; text: string }> = {
  blue: {
    border: 'border-blue-200 dark:border-blue-800/70',
    bg: 'bg-blue-50/70 dark:bg-blue-950/30',
    dot: 'bg-blue-600',
    text: 'text-blue-700 dark:text-blue-300'
  },
  emerald: {
    border: 'border-emerald-200 dark:border-emerald-800/70',
    bg: 'bg-emerald-50/70 dark:bg-emerald-950/30',
    dot: 'bg-emerald-600',
    text: 'text-emerald-700 dark:text-emerald-300'
  },
  amber: {
    border: 'border-amber-200 dark:border-amber-800/70',
    bg: 'bg-amber-50/70 dark:bg-amber-950/30',
    dot: 'bg-amber-600',
    text: 'text-amber-700 dark:text-amber-300'
  },
  violet: {
    border: 'border-violet-200 dark:border-violet-800/70',
    bg: 'bg-violet-50/70 dark:bg-violet-950/30',
    dot: 'bg-violet-600',
    text: 'text-violet-700 dark:text-violet-300'
  },
  rose: {
    border: 'border-rose-200 dark:border-rose-800/70',
    bg: 'bg-rose-50/70 dark:bg-rose-950/30',
    dot: 'bg-rose-600',
    text: 'text-rose-700 dark:text-rose-300'
  },
  cyan: {
    border: 'border-cyan-200 dark:border-cyan-800/70',
    bg: 'bg-cyan-50/70 dark:bg-cyan-950/30',
    dot: 'bg-cyan-600',
    text: 'text-cyan-700 dark:text-cyan-300'
  }
};

export const StudioProductViewerModal: React.FC<StudioProductViewerModalProps> = ({
  artifact,
  onClose,
  onUpdateArtifact,
  onOpenQuizInTab,
  onToast
}) => {
  const [copied, setCopied] = useState(false);

  // Audio Overview state
  const [ttsLoading, setTtsLoading] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isBrowserSpeaking, setIsBrowserSpeaking] = useState(false);
  const [activeTurnIdx, setActiveTurnIdx] = useState<number>(-1);
  const [playbackRate, setPlaybackRate] = useState(1);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speechQueueAbortRef = useRef(false);

  // Slide Deck state
  const [slideIdx, setSlideIdx] = useState(0);
  const [showSpeakerNotes, setShowSpeakerNotes] = useState(true);

  // Video Overview state
  const [sceneIdx, setSceneIdx] = useState(0);

  // Mind Map state
  const [mindZoom, setMindZoom] = useState(1);
  const [collapsedBranches, setCollapsedBranches] = useState<Record<string, boolean>>({});
  const [selectedNode, setSelectedNode] = useState<{
    branchTitle: string;
    title: string;
    detail: string;
    examples?: string[];
  } | null>(null);

  // Flashcards state
  const [cardIdx, setCardIdx] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [cardMarks, setCardMarks] = useState<Record<number, 'known' | 'review'>>({});

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizInstantMode, setQuizInstantMode] = useState(true);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Infographic export ref
  const infographicRef = useRef<HTMLDivElement | null>(null);
  const [exportingImage, setExportingImage] = useState(false);

  // Data Table state
  const [tableSearch, setTableSearch] = useState('');
  const [sortCol, setSortCol] = useState<number | null>(null);
  const [sortAsc, setSortAsc] = useState(true);

  // Reset sub-states when switching artifacts
  useEffect(() => {
    setSlideIdx(0);
    setSceneIdx(0);
    setCardIdx(0);
    setCardFlipped(false);
    setShowHint(false);
    setCardMarks({});
    setQuizAnswers({});
    setQuizSubmitted(false);
    setTableSearch('');
    setSortCol(null);
    setMindZoom(1);
    setCollapsedBranches({});
    setSelectedNode(null);
    setActiveTurnIdx(-1);
    setIsPlayingAudio(false);
    setIsBrowserSpeaking(false);
    speechQueueAbortRef.current = true;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (audioRef.current) {
      audioRef.current.pause();
    }
  }, [artifact?.id]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      speechQueueAbortRef.current = true;
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  // Keyboard navigation for Slide Deck & Flashcards
  useEffect(() => {
    if (!artifact) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (artifact.type === 'slide') {
        const total = artifact.data?.slides?.length || 0;
        if (e.key === 'ArrowRight' && slideIdx < total - 1) setSlideIdx(s => s + 1);
        if (e.key === 'ArrowLeft' && slideIdx > 0) setSlideIdx(s => s - 1);
      } else if (artifact.type === 'flashcards') {
        const total = artifact.data?.cards?.length || 0;
        if (e.key === 'ArrowRight' && cardIdx < total - 1) {
          setCardIdx(c => c + 1);
          setCardFlipped(false);
          setShowHint(false);
        }
        if (e.key === 'ArrowLeft' && cardIdx > 0) {
          setCardIdx(c => c - 1);
          setCardFlipped(false);
          setShowHint(false);
        }
        if (e.key === ' ' && (e.target as HTMLElement)?.tagName !== 'BUTTON') {
          e.preventDefault();
          setCardFlipped(f => !f);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [artifact, slideIdx, cardIdx, onClose]);

  if (!artifact) return null;

  const meta = STUDIO_META[artifact.type];
  const Icon = meta.icon;

  const handleCopyText = async (text: string, msg = 'Đã sao chép nội dung!') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      onToast?.(msg);
    } catch {
      onToast?.('Trình duyệt không cho phép sao chép tự động.');
    }
  };

  const stopBrowserSpeech = () => {
    speechQueueAbortRef.current = true;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsBrowserSpeaking(false);
    setActiveTurnIdx(-1);
  };

  const speakBrowserDialogue = (dialogue: Array<{ speaker: string; text: string }>, startIndex = 0) => {
    if (!('speechSynthesis' in window)) {
      onToast?.('Trình duyệt không hỗ trợ đọc giọng nói.');
      return;
    }
    if (audioRef.current) audioRef.current.pause();
    setIsPlayingAudio(false);

    window.speechSynthesis.cancel();
    speechQueueAbortRef.current = false;
    setIsBrowserSpeaking(true);

    const speakTurn = (idx: number) => {
      if (speechQueueAbortRef.current || idx >= dialogue.length) {
        setIsBrowserSpeaking(false);
        setActiveTurnIdx(-1);
        return;
      }
      setActiveTurnIdx(idx);
      const item = dialogue[idx];
      const utt = new SpeechSynthesisUtterance(item.text);
      utt.lang = 'vi-VN';
      utt.rate = playbackRate;
      utt.pitch = item.speaker.includes('Minh') ? 1.08 : 0.94;
      utt.onend = () => {
        if (!speechQueueAbortRef.current) speakTurn(idx + 1);
      };
      utt.onerror = () => {
        setIsBrowserSpeaking(false);
        setActiveTurnIdx(-1);
      };
      window.speechSynthesis.speak(utt);
    };
    speakTurn(startIndex);
  };

  const speakSingleText = (text: string) => {
    if (!('speechSynthesis' in window)) {
      onToast?.('Trình duyệt không hỗ trợ đọc giọng nói.');
      return;
    }
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = 'vi-VN';
    utt.rate = 1.0;
    window.speechSynthesis.speak(utt);
    onToast?.('Đang đọc lời thuyết minh...');
  };

  const handleGenerateGeminiAudio = async () => {
    const data = artifact.data as StudioAudioData;
    if (artifact.audioUrl) {
      if (audioRef.current) {
        if (isPlayingAudio) {
          audioRef.current.pause();
          setIsPlayingAudio(false);
        } else {
          stopBrowserSpeech();
          audioRef.current.playbackRate = playbackRate;
          await audioRef.current.play();
          setIsPlayingAudio(true);
        }
      }
      return;
    }

    setTtsLoading(true);
    try {
      const res = await fetch('/api/ai/studio-tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dialogue: data.dialogue || [] })
      });
      const json = await res.json();
      if (!res.ok || !json.audioBase64) {
        throw new Error(json.error || 'Không thể tạo file âm thanh AI.');
      }
      const dataUrl = `data:${json.mimeType || 'audio/wav'};base64,${json.audioBase64}`;
      onUpdateArtifact(artifact.id, { audioUrl: dataUrl });
      onToast?.('Đã tạo xong Audio Podcast AI (2 giọng đọc)! Bấm Phát để nghe.');
    } catch (err: any) {
      onToast?.(err?.message || 'Lỗi tạo giọng nói Gemini TTS. Bạn có thể dùng nút Nghe nhanh qua trình duyệt.');
    } finally {
      setTtsLoading(false);
    }
  };

  const serializeArtifactForCopy = (): string => {
    const d = artifact.data;
    switch (artifact.type) {
      case 'audio': {
        const a = d as StudioAudioData;
        return `# ${a.title}\n\n${a.summary}\n\n${(a.dialogue || []).map(t => `**${t.speaker}:** ${t.text}`).join('\n\n')}`;
      }
      case 'slide': {
        const s = d as StudioSlideData;
        return (s.slides || []).map(sl =>
          `## Slide ${sl.slideNumber}: ${sl.title}\n${sl.subtitle ? `_${sl.subtitle}_\n` : ''}${(sl.bullets || []).map(b => `- ${b}`).join('\n')}${sl.highlightBox ? `\n> Trọng tâm: ${sl.highlightBox}` : ''}${sl.speakerNotes ? `\nGhi chú: ${sl.speakerNotes}` : ''}`
        ).join('\n\n');
      }
      case 'video': {
        const v = d as StudioVideoData;
        return `# ${v.title}\n\n${(v.scenes || []).map(sc =>
          `### [${sc.timestamp}] ${sc.title}\n- Hình ảnh: ${sc.visualDirection}\n- Thuyết minh: ${sc.narration}`
        ).join('\n\n')}`;
      }
      case 'mindmap': {
        const m = d as StudioMindMapData;
        return `# ${m.rootTitle}\n${(m.branches || []).map(b =>
          `- **${b.title}**\n${(b.children || []).map(c => `  - ${c.title}: ${c.detail}`).join('\n')}`
        ).join('\n')}`;
      }
      case 'flashcards': {
        const f = d as StudioFlashcardsData;
        return (f.cards || []).map((c, i) => `${i + 1}. Q: ${c.front}\n   A: ${c.back}`).join('\n\n');
      }
      case 'quiz': {
        const q = d as StudioQuizData;
        return (q.questions || []).map((item, i) =>
          `${i + 1}. ${item.questionText}\n${item.options.map((o, j) => `   ${String.fromCharCode(65 + j)}. ${o}`).join('\n')}\n   Đáp án: ${String.fromCharCode(65 + item.correctOption)}`
        ).join('\n\n');
      }
      case 'infographic': {
        const inf = d as StudioInfographicData;
        return `# ${inf.headline}\n${inf.subtitle || ''}\n\n## Chỉ số nổi bật\n${(inf.stats || []).map(s => `- ${s.value} (${s.label}): ${s.note || ''}`).join('\n')}\n\n## Các bước\n${(inf.steps || []).map(s => `${s.step}. ${s.title}: ${s.detail}`).join('\n')}\n\n## Thông điệp\n${inf.takeaway}`;
      }
      case 'datatable': {
        const dt = d as StudioDataTableData;
        const header = `| ${(dt.columns || []).join(' | ')} |`;
        const sep = `| ${(dt.columns || []).map(() => '---').join(' | ')} |`;
        const body = (dt.rows || []).map(r => `| ${r.join(' | ')} |`).join('\n');
        return `### ${dt.title}\n\n${header}\n${sep}\n${body}`;
      }
      default:
        return JSON.stringify(d, null, 2);
    }
  };

  const handleExportCsv = (dt: StudioDataTableData) => {
    const esc = (cell: string) => `"${String(cell ?? '').replace(/"/g, '""')}"`;
    const csvRows = [
      (dt.columns || []).map(esc).join(','),
      ...(dt.rows || []).map(r => r.map(esc).join(','))
    ];
    const blob = new Blob(['\uFEFF' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(dt.title || 'data-table').replace(/\s+/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onToast?.('Đã tải xuống file CSV!');
  };

  const handleDownloadInfographic = async () => {
    if (!infographicRef.current) return;
    setExportingImage(true);
    try {
      const canvas = await html2canvas(infographicRef.current, { scale: 2, backgroundColor: '#ffffff' });
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `infographic-${Date.now()}.png`;
      a.click();
      onToast?.('Đã xuất ảnh Infographic PNG!');
    } catch {
      onToast?.('Không thể xuất ảnh PNG trên trình duyệt này.');
    } finally {
      setExportingImage(false);
    }
  };

  // RENDERERS BY TYPE
  const renderAudioOverview = () => {
    const d = artifact.data as StudioAudioData;
    const dialogue = Array.isArray(d.dialogue) ? d.dialogue : [];
    return (
      <div className="space-y-5">
        {/* Player Card */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>Podcast 2 Host</span>
                <span aria-hidden="true">·</span>
                <span>Minh Anh &amp; Gia Bảo</span>
                {d.durationEstimate && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{d.durationEstimate}</span>
                  </>
                )}
              </div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white leading-snug">
                {d.title || artifact.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {d.summary}
              </p>
            </div>
          </div>

          {/* Audio Controls */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-200/80 dark:border-slate-700/80">
            <button
              onClick={handleGenerateGeminiAudio}
              disabled={ttsLoading}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-2 transition active:scale-95 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ttsLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isPlayingAudio ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
              <span>
                {ttsLoading
                  ? 'Đang tạo giọng AI Studio...'
                  : artifact.audioUrl
                    ? isPlayingAudio
                      ? 'Tạm dừng Audio AI'
                      : 'Phát Audio AI (WAV)'
                    : 'Tạo giọng đọc AI Studio'}
              </span>
            </button>

            <button
              onClick={() => {
                if (isBrowserSpeaking) stopBrowserSpeech();
                else speakBrowserDialogue(dialogue, 0);
              }}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center gap-2 transition active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isBrowserSpeaking ? <Pause className="w-4 h-4 text-rose-500" /> : <Play className="w-4 h-4 text-emerald-600" />}
              <span>{isBrowserSpeaking ? 'Dừng đọc nhanh' : 'Nghe nhanh (Trình duyệt)'}</span>
            </button>

            <div className="flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-1 ml-auto">
              {[0.8, 1, 1.25, 1.5].map((rate) => (
                <button
                  key={rate}
                  onClick={() => {
                    setPlaybackRate(rate);
                    if (audioRef.current) audioRef.current.playbackRate = rate;
                  }}
                  className={`px-2 py-1 rounded-lg text-[11px] font-mono tabular-nums font-bold transition ${
                    playbackRate === rate
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>

            {artifact.audioUrl && (
              <a
                href={artifact.audioUrl}
                download={`audio-overview-${Date.now()}.wav`}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Tải WAV</span>
              </a>
            )}
          </div>

          {artifact.audioUrl && (
            <audio
              ref={audioRef}
              src={artifact.audioUrl}
              controls
              onPlay={() => {
                stopBrowserSpeech();
                setIsPlayingAudio(true);
              }}
              onPause={() => setIsPlayingAudio(false)}
              onEnded={() => setIsPlayingAudio(false)}
              className="w-full h-10 mt-2"
            />
          )}
        </div>

        {/* Highlights */}
        {Array.isArray(d.highlights) && d.highlights.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Điểm nhấn chính từ nguồn
            </h4>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {d.highlights.map((h, i) => (
                <li
                  key={i}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-200 leading-relaxed"
                >
                  <span className="font-mono font-bold text-blue-600 dark:text-blue-400 mr-1.5">0{i + 1}.</span>
                  {h}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Dialogue Transcript */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Kịch bản đối thoại ({dialogue.length} lượt — bấm vào câu để nghe từ đoạn đó)
          </h4>
          <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1 custom-scrollbar">
            {dialogue.map((turn, idx) => {
              const isHostA = turn.speaker.includes('Minh');
              const isActive = activeTurnIdx === idx;
              return (
                <div
                  key={idx}
                  onClick={() => speakBrowserDialogue(dialogue, idx)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition ${
                    isActive
                      ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/40'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-xs font-bold ${
                        isHostA ? 'text-blue-700 dark:text-blue-300' : 'text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      {turn.speaker}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                      #{idx + 1}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {turn.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderSlideDeck = () => {
    const d = artifact.data as StudioSlideData;
    const slides = Array.isArray(d.slides) ? d.slides : [];
    const current = slides[slideIdx] || slides[0];
    if (!current) return <p className="text-sm text-slate-500">Chưa có dữ liệu slide.</p>;

    return (
      <div className="space-y-4">
        {/* Slide Canvas (16:9 feel) */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-gradient-to-br from-slate-900 via-[#0d1c3a] to-[#081226] text-white p-6 sm:p-10 min-h-[340px] flex flex-col justify-between shadow-lg">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-cyan-300/90 font-mono tabular-nums">
              <span>{d.title}</span>
              <span>
                SLIDE {slideIdx + 1} / {slides.length}
              </span>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xl sm:text-2xl font-black text-white leading-snug">
                {current.title}
              </h3>
              {current.subtitle && (
                <p className="text-xs sm:text-sm text-slate-300">{current.subtitle}</p>
              )}
            </div>

            <ul className="space-y-2.5 pt-2">
              {(current.bullets || []).map((b, i) => (
                <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-100 leading-relaxed">
                  <span className="w-5 h-5 rounded-md bg-cyan-500/20 text-cyan-300 font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {i + 1}
                  </span>
                  <div className="flex-1">
                    <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                      {b}
                    </ReactMarkdown>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {current.highlightBox && (
            <div className="mt-6 p-3.5 rounded-xl bg-white/10 border border-cyan-400/30 text-xs sm:text-sm text-cyan-100">
              <span className="font-bold text-cyan-300 mr-1.5">Trọng tâm:</span>
              {current.highlightBox}
            </div>
          )}
        </div>

        {/* Navigation Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSlideIdx(s => Math.max(0, s - 1))}
              disabled={slideIdx === 0}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-700 transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Slide trước</span>
            </button>
            <button
              onClick={() => setSlideIdx(s => Math.min(slides.length - 1, s + 1))}
              disabled={slideIdx >= slides.length - 1}
              className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-40 transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Slide tiếp</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => setShowSpeakerNotes(v => !v)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {showSpeakerNotes ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showSpeakerNotes ? 'Ẩn ghi chú thuyết trình' : 'Hiện ghi chú thuyết trình'}</span>
          </button>
        </div>

        {/* Slide Thumbnails Strip */}
        <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
          {slides.map((sl, i) => (
            <button
              key={i}
              onClick={() => setSlideIdx(i)}
              className={`min-w-[150px] max-w-[180px] p-2.5 rounded-xl border text-left transition shrink-0 cursor-pointer ${
                i === slideIdx
                  ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
              }`}
            >
              <span className="text-[10px] font-mono font-bold text-slate-400 tabular-nums">
                Slide {i + 1}
              </span>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate mt-0.5">
                {sl.title}
              </p>
            </button>
          ))}
        </div>

        {/* Speaker Notes */}
        {showSpeakerNotes && current.speakerNotes && (
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Ghi chú cho người thuyết trình
            </span>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {current.speakerNotes}
            </p>
          </div>
        )}
      </div>
    );
  };

  const renderVideoOverview = () => {
    const d = artifact.data as StudioVideoData;
    const scenes = Array.isArray(d.scenes) ? d.scenes : [];
    const activeScene = scenes[sceneIdx] || scenes[0];

    return (
      <div className="space-y-5">
        {/* Header Metadata & Hook */}
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1 font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-bold">
              <Clock className="w-3.5 h-3.5" />
              {d.totalDuration || `${scenes.length} phân cảnh`}
            </span>
            <span aria-hidden="true">·</span>
            <span>{scenes.length} phân cảnh chi tiết</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">{d.title}</h3>
          {d.hook && (
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              <strong className="text-slate-800 dark:text-white">Mở đầu thu hút:</strong> {d.hook}
            </p>
          )}
        </div>

        {/* Two-column Storyboard: Timeline Left + Active Scene Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-4 space-y-2 max-h-[380px] overflow-y-auto pr-1 custom-scrollbar">
            {scenes.map((sc, i) => (
              <button
                key={i}
                onClick={() => setSceneIdx(i)}
                className={`w-full p-3 rounded-xl border text-left transition cursor-pointer ${
                  i === sceneIdx
                    ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-emerald-700 dark:text-emerald-400 font-bold">
                  <span>{sc.timestamp}</span>
                  <span>Cảnh {sc.sceneNumber || i + 1}</span>
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-100 mt-1 line-clamp-2">
                  {sc.title}
                </p>
              </button>
            ))}
          </div>

          {activeScene && (
            <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {activeScene.timestamp}
                  </span>
                  <h4 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                    {activeScene.title}
                  </h4>
                </div>
                <button
                  onClick={() => speakSingleText(activeScene.narration)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Nghe thuyết minh</span>
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Gợi ý hình ảnh &amp; đồ họa hiển thị
                </span>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activeScene.visualDirection}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Lời thuyết minh (Voiceover)
                </span>
                <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                  {activeScene.narration}
                </p>
              </div>

              {activeScene.keyTakeaway && (
                <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/50 text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2">
                  <Lightbulb className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{activeScene.keyTakeaway}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderMindMap = () => {
    const d = artifact.data as StudioMindMapData;
    const branches = Array.isArray(d.branches) ? d.branches : [];

    return (
      <div className="space-y-4">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Bấm vào từng nhánh để thu gọn/mở rộng, hoặc bấm vào nút ý con để xem giải thích chi tiết.
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setMindZoom(z => Math.max(0.75, +(z - 0.1).toFixed(2)))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
              title="Thu nhỏ"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 w-12 text-center">
              {Math.round(mindZoom * 100)}%
            </span>
            <button
              onClick={() => setMindZoom(z => Math.min(1.25, +(z + 0.1).toFixed(2)))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
              title="Phóng to"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Visual Mind Map Canvas */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-5 overflow-auto max-h-[430px] custom-scrollbar">
          <div
            style={{ transform: `scale(${mindZoom})`, transformOrigin: 'top center' }}
            className="transition-transform space-y-6"
          >
            {/* Central Root Node */}
            <div className="flex flex-col items-center text-center">
              <div className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md max-w-md">
                <h3 className="text-sm sm:text-base font-black">{d.rootTitle || artifact.title}</h3>
                {d.rootSummary && (
                  <p className="text-[11px] text-purple-100 mt-1 leading-snug">{d.rootSummary}</p>
                )}
              </div>
              <div className="w-0.5 h-5 bg-slate-300 dark:bg-slate-700" />
            </div>

            {/* Branches Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {branches.map((branch, bIdx) => {
                const style = BRANCH_COLORS[branch.color || 'blue'] || BRANCH_COLORS.blue;
                const isCollapsed = !!collapsedBranches[branch.id || String(bIdx)];
                return (
                  <div
                    key={branch.id || bIdx}
                    className={`rounded-2xl border p-4 space-y-3 ${style.border} ${style.bg}`}
                  >
                    <button
                      onClick={() =>
                        setCollapsedBranches(prev => ({
                          ...prev,
                          [branch.id || String(bIdx)]: !prev[branch.id || String(bIdx)]
                        }))
                      }
                      className="w-full text-left flex items-start justify-between gap-2 cursor-pointer"
                    >
                      <div className="flex items-start gap-2 min-w-0">
                        <span className={`w-2.5 h-2.5 rounded-full ${style.dot} shrink-0 mt-1.5`} />
                        <div>
                          <h4 className={`text-xs sm:text-sm font-black ${style.text}`}>
                            {branch.title}
                          </h4>
                          {branch.summary && (
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                              {branch.summary}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="text-[11px] font-mono text-slate-400 shrink-0">
                        {isCollapsed ? `+${branch.children?.length || 0}` : '−'}
                      </span>
                    </button>

                    {!isCollapsed && (
                      <div className="space-y-2 pl-3 border-l border-slate-300/70 dark:border-slate-700">
                        {(branch.children || []).map((child, cIdx) => {
                          const active = selectedNode?.title === child.title && selectedNode?.branchTitle === branch.title;
                          return (
                            <button
                              key={child.id || cIdx}
                              onClick={() =>
                                setSelectedNode({
                                  branchTitle: branch.title,
                                  title: child.title,
                                  detail: child.detail,
                                  examples: child.examples
                                })
                              }
                              className={`w-full text-left p-2.5 rounded-xl border transition cursor-pointer ${
                                active
                                  ? 'border-purple-500 bg-white dark:bg-slate-900 shadow-xs'
                                  : 'border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/80 hover:border-slate-300'
                              }`}
                            >
                              <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                                {child.title}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                                {child.detail}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Selected Node Detail Inspector */}
        {selectedNode && (
          <div className="p-4 rounded-2xl border border-purple-200 dark:border-purple-800/70 bg-purple-50/50 dark:bg-purple-950/20 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-purple-600 dark:text-purple-400">
                {selectedNode.branchTitle}
              </span>
              <button
                onClick={() => setSelectedNode(null)}
                className="text-xs text-slate-400 hover:text-slate-600"
              >
                Đóng chi tiết
              </button>
            </div>
            <h4 className="text-sm font-black text-slate-900 dark:text-white">{selectedNode.title}</h4>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {selectedNode.detail}
            </p>
            {Array.isArray(selectedNode.examples) && selectedNode.examples.length > 0 && (
              <div className="pt-1 space-y-1">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Ví dụ / Công thức:</span>
                <ul className="list-disc pl-5 text-xs text-slate-700 dark:text-slate-300 space-y-0.5">
                  {selectedNode.examples.map((ex, i) => (
                    <li key={i}>{ex}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderFlashcards = () => {
    const d = artifact.data as StudioFlashcardsData;
    const cards = Array.isArray(d.cards) ? d.cards : [];
    const current = cards[cardIdx];
    if (!current) return <p className="text-sm text-slate-500">Chưa có thẻ ghi nhớ.</p>;

    const knownCount = Object.values(cardMarks).filter(v => v === 'known').length;

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-slate-800 dark:text-slate-200 tabular-nums">
              Thẻ {cardIdx + 1} / {cards.length}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold tabular-nums">
              Đã thuộc: {knownCount}/{cards.length}
            </span>
          </div>
          <span>Bấm vào thẻ hoặc nhấn Space để lật · Đã tự động lưu vào tab Flashcards</span>
        </div>

        {/* 3D Flip Card */}
        <div className="perspective-1000 max-w-xl mx-auto">
          <div
            onClick={() => setCardFlipped(f => !f)}
            className={`relative min-h-[250px] w-full cursor-pointer transform-style-3d flip-card-transition ${
              cardFlipped ? 'rotate-y-180' : ''
            }`}
          >
            {/* Front */}
            <div className="absolute inset-0 backface-hidden flashcard-surface-front rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs text-indigo-600 dark:text-cyan-300 font-bold">
                <span>MẶT TRƯỚC (CÂU HỎI / KHÁI NIỆM)</span>
                <RotateCw className="w-4 h-4" />
              </div>
              <div className="my-auto text-center text-base sm:text-xl font-black text-slate-900 dark:text-white leading-snug">
                <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                  {current.front}
                </ReactMarkdown>
              </div>
              <div className="text-center text-[11px] text-slate-400">
                Bấm để xem đáp án mặt sau
              </div>
            </div>

            {/* Back */}
            <div className="absolute inset-0 backface-hidden rotate-y-180 flashcard-surface-back rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs text-amber-700 dark:text-fuchsia-300 font-bold">
                <span>MẶT SAU (ĐÁP ÁN / GIẢI THÍCH)</span>
                <RotateCw className="w-4 h-4" />
              </div>
              <div className="my-auto text-center text-sm sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                  {current.back}
                </ReactMarkdown>
              </div>
              <div className="text-center text-[11px] text-slate-500 dark:text-slate-300">
                Bấm để lật lại
              </div>
            </div>
          </div>
        </div>

        {/* Hint */}
        {current.hint && (
          <div className="max-w-xl mx-auto text-center">
            {showHint ? (
              <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-xl px-4 py-2">
                Gợi ý: {current.hint}
              </p>
            ) : (
              <button
                onClick={() => setShowHint(true)}
                className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
              >
                Hiện gợi ý nhớ nhanh
              </button>
            )}
          </div>
        )}

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            onClick={() => {
              setCardIdx(c => Math.max(0, c - 1));
              setCardFlipped(false);
              setShowHint(false);
            }}
            disabled={cardIdx === 0}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Trước</span>
          </button>

          <button
            onClick={() => {
              setCardMarks(prev => ({ ...prev, [cardIdx]: 'review' }));
              if (cardIdx < cards.length - 1) {
                setCardIdx(c => c + 1);
                setCardFlipped(false);
                setShowHint(false);
              }
            }}
            className="px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-bold cursor-pointer"
          >
            Cần ôn lại
          </button>

          <button
            onClick={() => {
              setCardMarks(prev => ({ ...prev, [cardIdx]: 'known' }));
              if (cardIdx < cards.length - 1) {
                setCardIdx(c => c + 1);
                setCardFlipped(false);
                setShowHint(false);
              }
            }}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
          >
            Đã thuộc thẻ này
          </button>

          <button
            onClick={() => {
              setCardIdx(c => Math.min(cards.length - 1, c + 1));
              setCardFlipped(false);
              setShowHint(false);
            }}
            disabled={cardIdx >= cards.length - 1}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1 disabled:opacity-40 cursor-pointer"
          >
            <span>Tiếp</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  const renderQuiz = () => {
    const d = artifact.data as StudioQuizData;
    const questions = Array.isArray(d.questions) ? d.questions : [];
    const correctCount = questions.filter((q, i) => quizAnswers[i] === q.correctOption).length;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span className="font-bold tabular-nums">{questions.length} câu hỏi</span>
            <span aria-hidden="true">·</span>
            <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
              <button
                onClick={() => {
                  setQuizInstantMode(true);
                  setQuizSubmitted(false);
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                  quizInstantMode ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs' : 'text-slate-500'
                }`}
              >
                Luyện tập
              </button>
              <button
                onClick={() => {
                  setQuizInstantMode(false);
                  setQuizSubmitted(false);
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                  !quizInstantMode ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs' : 'text-slate-500'
                }`}
              >
                Tự chấm sau
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setQuizAnswers({});
                setQuizSubmitted(false);
              }}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Làm lại
            </button>
            {onOpenQuizInTab && (
              <button
                onClick={() => onOpenQuizInTab(questions, d.title || artifact.title)}
                className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Mở ở tab Tạo Trắc Nghiệm</span>
              </button>
            )}
          </div>
        </div>

        {quizSubmitted && (
          <div className="p-4 rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/30 flex items-center gap-3">
            <Award className="w-6 h-6 text-emerald-600 shrink-0" />
            <div>
              <p className="text-sm font-black text-slate-900 dark:text-white tabular-nums">
                Kết quả: {correctCount}/{questions.length} câu đúng ({Math.round((correctCount / Math.max(1, questions.length)) * 100)}%)
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Xem giải thích và trích dẫn nguồn ở từng câu bên dưới.
              </p>
            </div>
          </div>
        )}

        <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1 custom-scrollbar">
          {questions.map((q, i) => {
            const answered = quizAnswers[i] !== undefined;
            const isCorrect = quizAnswers[i] === q.correctOption;
            const showFeedback = quizInstantMode ? answered : quizSubmitted;

            return (
              <div
                key={i}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
              >
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-cyan-100 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 text-xs font-bold font-mono flex items-center justify-center shrink-0 tabular-nums">
                    {i + 1}
                  </span>
                  <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                      {q.questionText}
                    </ReactMarkdown>
                  </div>
                </div>

                <div className="grid gap-2">
                  {(q.options || []).map((opt, j) => {
                    const selected = quizAnswers[i] === j;
                    const optCorrect = j === q.correctOption;
                    let cls =
                      'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800';
                    if (showFeedback) {
                      if (optCorrect) {
                        cls = 'border-2 border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-bold';
                      } else if (selected && !isCorrect) {
                        cls = 'border-2 border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 font-bold';
                      }
                    } else if (selected) {
                      cls = 'border-2 border-cyan-500 bg-cyan-50 dark:bg-cyan-950/40 text-cyan-900 dark:text-cyan-100 font-bold';
                    }
                    return (
                      <button
                        key={j}
                        type="button"
                        onClick={() => {
                          if (!quizSubmitted) {
                            setQuizAnswers(prev => ({ ...prev, [i]: j }));
                          }
                        }}
                        className={`w-full text-left rounded-xl border p-2.5 text-xs sm:text-sm flex items-center gap-2.5 transition cursor-pointer ${cls}`}
                      >
                        <span className="w-6 h-6 rounded-md bg-white/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                          {String.fromCharCode(65 + j)}
                        </span>
                        <span className="flex-1">
                          <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                            {opt}
                          </ReactMarkdown>
                        </span>
                        {showFeedback && optCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                        {showFeedback && selected && !isCorrect && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {showFeedback && (q.explanation || q.sourceCitation) && (
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-xs space-y-1">
                    {q.explanation && (
                      <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{q.explanation}</p>
                    )}
                    {q.sourceCitation && (
                      <p className="text-[11px] text-slate-400 italic">Nguồn: {q.sourceCitation}</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {!quizInstantMode && !quizSubmitted && (
          <button
            onClick={() => setQuizSubmitted(true)}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer"
          >
            Nộp bài &amp; Xem đáp án
          </button>
        )}
      </div>
    );
  };

  const renderInfographic = () => {
    const d = artifact.data as StudioInfographicData;
    return (
      <div className="space-y-4">
        <div className="flex justify-end">
          <button
            onClick={handleDownloadInfographic}
            disabled={exportingImage}
            className="px-3.5 py-2 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {exportingImage ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
            <span>Tải ảnh Infographic (PNG)</span>
          </button>
        </div>

        <div
          ref={infographicRef}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
        >
          {/* Poster Hero */}
          <div className="p-6 bg-gradient-to-r from-[#0a1935] via-[#172f5f] to-[#0e2a47] text-white space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
              StudyFlow Visual Summary
            </span>
            <h3 className="text-xl sm:text-2xl font-black leading-snug">{d.headline || artifact.title}</h3>
            {d.subtitle && <p className="text-xs sm:text-sm text-slate-200">{d.subtitle}</p>}
          </div>

          <div className="p-6 space-y-6">
            {/* Key Stats Strip */}
            {Array.isArray(d.stats) && d.stats.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {d.stats.map((st, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-1"
                  >
                    <p className="text-xl font-black font-mono tabular-nums text-blue-600 dark:text-cyan-400">
                      {st.value}
                    </p>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{st.label}</p>
                    {st.note && <p className="text-[11px] text-slate-500 dark:text-slate-400">{st.note}</p>}
                  </div>
                ))}
              </div>
            )}

            {/* Core Pillars */}
            {Array.isArray(d.pillars) && d.pillars.length > 0 && (
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Trụ cột kiến thức cốt lõi
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {d.pillars.map((p, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h5 className="text-sm font-black text-slate-900 dark:text-white">{p.title}</h5>
                        {p.tag && (
                          <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 shrink-0">
                            {p.tag}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{p.summary}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Process Steps */}
            {Array.isArray(d.steps) && d.steps.length > 0 && (
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Trình tự tư duy &amp; áp dụng
                </h4>
                <div className="space-y-2">
                  {d.steps.map((st, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40"
                    >
                      <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-mono text-xs font-black flex items-center justify-center shrink-0 tabular-nums">
                        {st.step || i + 1}
                      </span>
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">{st.title}</p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{st.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Pitfalls & Takeaway */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.isArray(d.pitfalls) && d.pitfalls.length > 0 && (
                <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-800/60 bg-rose-50/50 dark:bg-rose-950/20 space-y-2">
                  <h4 className="text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Bẫy &amp; lỗi sai thường gặp</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200 list-disc pl-4">
                    {d.pitfalls.map((pf, i) => (
                      <li key={i}>{pf}</li>
                    ))}
                  </ul>
                </div>
              )}

              {d.takeaway && (
                <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/50 dark:bg-emerald-950/20 space-y-1.5">
                  <h4 className="text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4" />
                    <span>Thông điệp ghi nhớ vàng</span>
                  </h4>
                  <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 leading-relaxed">
                    {d.takeaway}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderDataTable = () => {
    const d = artifact.data as StudioDataTableData;
    const cols = Array.isArray(d.columns) ? d.columns : [];
    const rawRows = Array.isArray(d.rows) ? d.rows : [];

    const filtered = rawRows.filter((row) =>
      !tableSearch.trim() ||
      row.some((cell) => String(cell).toLowerCase().includes(tableSearch.trim().toLowerCase()))
    );

    const sorted =
      sortCol === null
        ? filtered
        : [...filtered].sort((a, b) => {
            const va = String(a[sortCol] ?? '');
            const vb = String(b[sortCol] ?? '');
            return sortAsc ? va.localeCompare(vb, 'vi', { numeric: true }) : vb.localeCompare(va, 'vi', { numeric: true });
          });

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white">{d.title || artifact.title}</h3>
            {d.description && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{d.description}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                placeholder="Lọc hàng..."
                className="text-xs bg-transparent outline-none text-slate-800 dark:text-slate-100 w-32 sm:w-44"
              />
            </div>

            <button
              onClick={() => handleExportCsv(d)}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Xuất CSV</span>
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto bg-white dark:bg-slate-900">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70">
                {cols.map((col, idx) => (
                  <th
                    key={idx}
                    onClick={() => {
                      if (sortCol === idx) setSortAsc(a => !a);
                      else {
                        setSortCol(idx);
                        setSortAsc(true);
                      }
                    }}
                    className="px-4 py-3 font-bold text-slate-800 dark:text-slate-100 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 select-none whitespace-nowrap"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span>{col}</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={Math.max(1, cols.length)} className="px-4 py-8 text-center text-xs text-slate-400">
                    Không tìm thấy dòng dữ liệu phù hợp.
                  </td>
                </tr>
              ) : (
                sorted.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    {cols.map((_, cIdx) => (
                      <td
                        key={cIdx}
                        className="px-4 py-3 text-slate-700 dark:text-slate-200 tabular-nums align-top"
                      >
                        {row[cIdx] ?? '—'}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {Array.isArray(d.insights) && d.insights.length > 0 && (
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-1.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Nhận xét rút ra từ bảng
            </h4>
            <ul className="list-disc pl-5 text-xs text-slate-700 dark:text-slate-200 space-y-1">
              {d.insights.map((ins, i) => (
                <li key={i}>{ins}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[90vh] rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-white dark:bg-slate-900 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${meta.accentClass}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-bold text-slate-700 dark:text-slate-200">{meta.label}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{artifact.sourceCount} nguồn</span>
                <span aria-hidden="true">·</span>
                <span>{artifact.createdAt}</span>
              </div>
              <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white truncate">
                {artifact.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleCopyText(serializeArtifactForCopy())}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Đã chép' : 'Sao chép'}</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              aria-label="Đóng cửa sổ"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto custom-scrollbar flex-1">
          {artifact.type === 'audio' && renderAudioOverview()}
          {artifact.type === 'slide' && renderSlideDeck()}
          {artifact.type === 'video' && renderVideoOverview()}
          {artifact.type === 'mindmap' && renderMindMap()}
          {artifact.type === 'flashcards' && renderFlashcards()}
          {artifact.type === 'quiz' && renderQuiz()}
          {artifact.type === 'infographic' && renderInfographic()}
          {artifact.type === 'datatable' && renderDataTable()}
        </div>
      </div>
    </div>
  );
};
