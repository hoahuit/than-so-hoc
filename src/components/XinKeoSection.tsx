import React, { useState, useCallback, useEffect } from 'react';
import { BookmarkCheck, BookmarkPlus, Clock, Info, RotateCcw, Sparkles, Trash2, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  HOME_OUTCOME_ORDER,
  KEO_OUTCOMES,
  KEO_TOPICS,
  loadKeoHistory,
  rollXinKeo,
  saveKeoHistory,
  type KeoTopic,
  type XinKeoThrowResult,
} from '../data/xinKeoData';
import { shrineAudio } from '../utils/sound';
import { KeoBlockPairArtwork, KeoCtaIcon } from './xinkeo/KeoBlockArtwork';
import { TempleAltarHero } from './xinkeo/TempleAltarHero';
import { XinKeo3DStage } from './xinkeo/XinKeo3DStage';
import { XinKeoInfoModal } from './xinkeo/XinKeoScreens';

type RitualPhase = 'idle' | 'throwing' | 'result';

export const XinKeoSection: React.FC = () => {
  const [phase, setPhase] = useState<RitualPhase>('idle');
  const [isInfoOpen, setIsInfoOpen] = useState<boolean>(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);

  const [activeTopic, setActiveTopic] = useState<KeoTopic>('general');
  const [wishInput, setWishInput] = useState<string>('');

  const [history, setHistory] = useState<XinKeoThrowResult[]>(() => loadKeoHistory());
  const [attempt, setAttempt] = useState<number>(0);
  const [throwNonce, setThrowNonce] = useState<number>(0);
  const [currentResult, setCurrentResult] = useState<XinKeoThrowResult | null>(null);
  const [isCurrentSaved, setIsCurrentSaved] = useState<boolean>(false);

  useEffect(() => {
    saveKeoHistory(history);
  }, [history]);

  const activeTopicMeta = KEO_TOPICS.find((t) => t.id === activeTopic) ?? KEO_TOPICS[0];

  const handleThrowKeo = useCallback(() => {
    if (phase === 'throwing') return;

    const nextAttempt = currentResult?.outcome === 'thuan' ? 1 : attempt + 1;
    const wishText = wishInput.trim() || activeTopicMeta.sampleWish;
    const rolled = rollXinKeo(activeTopic, nextAttempt, wishText);

    setCurrentResult(rolled);
    setAttempt(nextAttempt);
    setIsCurrentSaved(false);
    setThrowNonce((prev) => prev + 1);
    setPhase('throwing');

    shrineAudio.playKeoToss();
  }, [phase, currentResult, attempt, wishInput, activeTopicMeta, activeTopic]);

  const handleImpactSound = useCallback((intensity: number, pitchOffset: number) => {
    shrineAudio.playKeoImpact(intensity, pitchOffset);
  }, []);

  const handleThrowComplete = useCallback(() => {
    setPhase((prev) => (prev === 'throwing' ? 'result' : prev));
    if (currentResult?.outcome === 'thuan') {
      shrineAudio.playShrineBell();
      confetti({
        particleCount: 60,
        spread: 68,
        origin: { y: 0.62 },
        colors: ['#8b1b1f', '#e5c16c', '#fff8e7'],
      });
    }
  }, [currentResult]);

  const handleSaveResult = useCallback(() => {
    if (!currentResult || isCurrentSaved) return;
    const entry: XinKeoThrowResult = { ...currentResult, saved: true };
    setHistory((prev) => [entry, ...prev].slice(0, 30));
    setIsCurrentSaved(true);
    shrineAudio.playShrineBell();
  }, [currentResult, isCurrentSaved]);

  const handleResetToAltar = () => {
    if (phase === 'throwing') return;
    setPhase('idle');
    setCurrentResult(null);
    setAttempt(0);
    setIsCurrentSaved(false);
  };

  const resultMeta = currentResult ? KEO_OUTCOMES[currentResult.outcome] : null;

  return (
    <section
      id="xin-keo-section"
      className="relative z-20 w-full scroll-mt-16 overflow-x-hidden border-y border-[#e2c9aa]/80 bg-gradient-to-b from-[#fbf4e7] via-[#f9efe0] to-[#fbf4e7] px-4 py-8 text-[#3d1a15] sm:px-6 sm:py-12 lg:px-10 xl:px-16"
    >
      <div className="mx-auto w-full max-w-7xl space-y-6">
        {/* ================= COMPACT SECTION HEADER ================= */}
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
          <div className="text-center sm:text-left">
            <div className="flex items-center justify-center gap-2.5 sm:justify-start">
              <span className="h-2 w-2 rotate-45 bg-[#7a1218]" />
              <h2 className="font-serif text-2xl font-black tracking-tight text-[#581016] sm:text-3xl lg:text-4xl">
                Xin Keo · Xin Lộc
              </h2>
              <span className="font-hanzi text-base font-bold text-[#b45309] sm:text-lg">
                聖杯
              </span>
            </div>
            <p className="mt-0.5 text-xs font-medium text-[#735249] sm:text-sm">
              Cầu May · Hỏi Việc · Xin Lộc — Giữ tâm tĩnh và gieo hai miếng đồng keo
            </p>
          </div>

          {/* Minimal Secondary Utilities */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsHistoryOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#dfc5a4] bg-white/95 px-3.5 py-1.5 text-xs font-bold text-[#7a1218] shadow-sm transition hover:border-[#cfa03b] hover:bg-[#fffaf0]"
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Lịch sử{history.length > 0 ? ` (${history.length})` : ''}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsInfoOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#dfc5a4] bg-white/95 px-3.5 py-1.5 text-xs font-bold text-[#7a1218] shadow-sm transition hover:border-[#cfa03b] hover:bg-[#fffaf0]"
            >
              <Info className="h-3.5 w-3.5" />
              <span>Cách xem</span>
            </button>
          </div>
        </div>

        {/* ================= UNIFIED ZERO-SHIFT 12-COLUMN PLAY AREA ================= */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* LEFT 7 COLS: FIXED-HEIGHT STAGE + SIMPLE PLAY CONTROLS */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {/* Fixed-Height Stage Container (NO height jump between idle / throwing / result!) */}
            <div className="relative h-[310px] w-full sm:h-[360px] lg:h-[385px]">
              {phase === 'idle' ? (
                <TempleAltarHero onAltarClick={handleThrowKeo} />
              ) : (
                <XinKeo3DStage
                  mode={phase === 'throwing' ? 'throwing' : 'settled'}
                  leftFace={currentResult?.leftBlock ?? 'am'}
                  rightFace={currentResult?.rightBlock ?? 'duong'}
                  throwNonce={throwNonce}
                  onImpactSound={handleImpactSound}
                  onThrowComplete={handleThrowComplete}
                />
              )}
            </div>

            {/* Compact Play Bar (Always fixed height below stage) */}
            <div className="rounded-3xl border border-[#dec19b] bg-gradient-to-b from-[#fffdfa] via-[#fcf7ee] to-[#f8efe1] p-4 shadow-[0_14px_34px_-12px_rgba(105,45,25,0.18)] sm:p-5 space-y-3.5">
              {/* Quick Topic Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {KEO_TOPICS.map((t) => {
                  const active = t.id === activeTopic;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      disabled={phase === 'throwing'}
                      onClick={() => setActiveTopic(t.id)}
                      className={`rounded-full border px-3 py-1 text-[11px] font-bold transition-all disabled:opacity-60 ${
                        active
                          ? 'border-[#e5c16c] bg-gradient-to-b from-[#82151c] to-[#5e0d12] text-[#fff8e7] shadow-sm'
                          : 'border-[#dfc5a4] bg-white/90 text-[#3d1a15] hover:border-[#cfa03b]'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {/* Single-Line Prayer Input + Big CTA Button */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <input
                  type="text"
                  value={wishInput}
                  disabled={phase === 'throwing'}
                  onChange={(e) => setWishInput(e.target.value)}
                  placeholder={`Khấn ngắn (vd: ${activeTopicMeta.sampleWish.slice(0, 44)}...)`}
                  className="h-12 flex-1 rounded-full border border-[#dfc5a4] bg-white px-4 font-serif text-xs text-[#3d1a15] placeholder:text-[#9e8585] focus:border-[#7a1218] focus:outline-none sm:text-sm disabled:opacity-60"
                />

                <button
                  type="button"
                  onClick={handleThrowKeo}
                  disabled={phase === 'throwing'}
                  className="group relative inline-flex h-12 shrink-0 items-center justify-center gap-2.5 rounded-full border-2 border-[#e5c16c] bg-gradient-to-r from-[#8b1b1f] via-[#7a1218] to-[#5e0d12] px-8 font-serif text-base font-bold tracking-wide text-[#fff8e7] shadow-[0_10px_24px_rgba(122,18,24,0.3)] transition-all duration-200 hover:brightness-110 active:scale-[0.97] disabled:opacity-70"
                >
                  <KeoCtaIcon className="h-5 w-7 transition-transform duration-300 group-hover:-rotate-6" />
                  <span>
                    {phase === 'throwing'
                      ? 'Đang gieo...'
                      : phase === 'result'
                        ? 'Xin Lại'
                        : 'Xin Keo'}
                  </span>
                </button>
              </div>

              <p className="text-center font-serif text-[11px] text-[#735249] sm:text-left sm:text-xs">
                Giữ tâm tĩnh, thành tâm khấn nguyện rồi bấm Xin Keo.
              </p>
            </div>
          </div>

          {/* RIGHT 5 COLS: FIXED-HEIGHT PANEL (Outcome Legend -> Live Throwing -> Result) */}
          <aside className="lg:col-span-5 relative flex h-[430px] sm:h-[440px] lg:h-[565px] flex-col justify-between overflow-hidden rounded-3xl border border-[#dec19b] bg-gradient-to-b from-[#fffdfa] via-[#fcf7ee] to-[#f8efe1] p-5 shadow-[0_16px_42px_-12px_rgba(105,45,25,0.22)] sm:p-6">
            <div className="pointer-events-none absolute inset-2 rounded-2xl border border-[#e3c699]/80" />

            {/* STATE A: IDLE (3 Signals Guide) */}
            {phase === 'idle' && (
              <div className="relative z-10 flex h-full flex-col justify-between gap-4">
                <div>
                  <div className="mb-3.5 flex items-center justify-between border-b border-[#e2c9aa] pb-2.5">
                    <div>
                      <h3 className="font-serif text-xl font-black tracking-tight text-[#581016]">
                        Ý nghĩa kết quả
                      </h3>
                      <p className="text-xs text-[#735249]">
                        Nhìn vào hai đồng keo để biết điềm lành hay chưa thuận
                      </p>
                    </div>
                    <span className="font-hanzi text-sm font-bold text-[#b45309]">三筊</span>
                  </div>

                  <div className="space-y-3">
                    {HOME_OUTCOME_ORDER.map((outcomeKey) => {
                      const meta = KEO_OUTCOMES[outcomeKey];
                      return (
                        <div
                          key={meta.type}
                          className="flex items-center gap-3.5 rounded-2xl border border-[#e2c9aa] bg-white/90 p-3.5 shadow-sm"
                        >
                          <div className="shrink-0 rounded-xl border border-[#e5c16c]/75 bg-[#4c0d12] px-2 py-2">
                            <KeoBlockPairArtwork
                              leftFace={meta.previewFaces[0]}
                              rightFace={meta.previewFaces[1]}
                              size="sm"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                              <h4 className="font-serif text-sm font-black text-[#581016] sm:text-base">
                                {meta.displayTitle}
                              </h4>
                              <span
                                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                                  meta.type === 'thuan'
                                    ? 'border-[#e5c16c] bg-gradient-to-r from-[#82151c] to-[#5e0d12] text-[#fff8e7]'
                                    : meta.type === 'cuoi'
                                      ? 'border-[#cfa03b] bg-[#fff7eb] text-[#9a5b13]'
                                      : 'border-[#dfc5a4] bg-[#f4e8d8] text-[#735249]'
                                }`}
                              >
                                {meta.resultLabel}
                              </span>
                            </div>
                            <p className="mt-1 font-serif text-xs text-[#5c3d35]">
                              {meta.shortDesc}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#e2c9aa] bg-white/75 px-4 py-3 text-center text-xs text-[#735249]">
                  Bấm nút <strong className="text-[#7a1218]">Xin Keo</strong> bên trái để tung hai đồng keo 3D ngay lập tức.
                </div>
              </div>
            )}

            {/* STATE B: THROWING */}
            {phase === 'throwing' && currentResult && (
              <div className="relative z-10 flex h-full flex-col items-center justify-center gap-4 text-center">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#e5c16c] bg-gradient-to-r from-[#82151c] to-[#5e0d12] px-4 py-1.5 text-xs font-bold tracking-wider text-[#fff8e7]">
                  <Sparkles className="h-4 w-4 text-[#fde7b0] animate-spin" />
                  <span>Đang Gieo Đài Keo</span>
                </span>

                <h3 className="font-serif text-2xl font-black text-[#581016]">
                  Thành Tâm Lắng Nghe
                </h3>

                <div className="w-full rounded-2xl border border-[#e2c9aa] bg-white/90 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7a1218]">
                    Lời Khấn · {activeTopicMeta.label}
                  </p>
                  <p className="mt-1.5 font-serif text-sm italic leading-relaxed text-[#3d1a15]">
                    “{currentResult.wish}”
                  </p>
                </div>

                <p className="text-xs text-[#735249]">
                  Hai miếng đồng keo đang xoay và rơi xuống mặt bàn thờ...
                </p>
              </div>
            )}

            {/* STATE C: RESULT (Fits comfortably inside fixed panel height) */}
            {phase === 'result' && currentResult && resultMeta && (
              <div className="relative z-10 flex h-full flex-col justify-between gap-3 overflow-y-auto pr-0.5">
                <div className="space-y-3">
                  {/* Top Result Header */}
                  <div className="flex items-center justify-between gap-3 border-b border-[#e2c9aa] pb-3">
                    <div>
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] ${
                          currentResult.outcome === 'thuan'
                            ? 'border-[#e5c16c] bg-gradient-to-r from-[#82151c] to-[#5e0d12] text-[#fff8e7]'
                            : currentResult.outcome === 'cuoi'
                              ? 'border-[#cfa03b] bg-[#fff7eb] text-[#9a5b13]'
                              : 'border-[#dfc5a4] bg-[#f4e8d8] text-[#735249]'
                        }`}
                      >
                        {resultMeta.resultLabel}
                      </span>
                      <h3 className="mt-1.5 font-serif text-2xl font-black text-[#581016]">
                        {resultMeta.displayTitle}
                      </h3>
                    </div>

                    <div className="shrink-0 rounded-xl border border-[#e5c16c]/70 bg-[#4c0d12] px-2.5 py-2">
                      <KeoBlockPairArtwork
                        leftFace={currentResult.leftBlock}
                        rightFace={currentResult.rightBlock}
                        size="sm"
                      />
                    </div>
                  </div>

                  {/* Face Readout + Prayer */}
                  <div className="rounded-2xl border border-[#e2c9aa] bg-white/85 p-3">
                    <div className="mb-1 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#7a1218]">
                      <span>{activeTopicMeta.label} · Lần {currentResult.attempt}</span>
                      <span className="text-[#735249]">
                        {currentResult.leftBlock === 'duong' ? 'Ngửa' : 'Úp'} ·{' '}
                        {currentResult.rightBlock === 'duong' ? 'Ngửa' : 'Úp'}
                      </span>
                    </div>
                    <p className="line-clamp-2 font-serif text-xs italic text-[#3d1a15]">
                      “{currentResult.wish}”
                    </p>
                  </div>

                  {/* Concise Meaning & Advice */}
                  <div className="space-y-2 font-serif text-xs leading-relaxed text-[#5c3d35] sm:text-[13px]">
                    <p className="font-bold text-[#581016]">{resultMeta.verdict}</p>
                    <p>{currentResult.topicMessage}</p>
                    <div className="rounded-xl border border-[#e5c16c]/70 bg-[#fff8eb] p-3 text-[#581016]">
                      <strong className="text-[#7a1218]">Lời khuyên: </strong>
                      {resultMeta.advice}
                    </div>
                  </div>
                </div>

                {/* Compact Bottom Actions inside Result Panel */}
                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleSaveResult}
                    disabled={isCurrentSaved}
                    className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border py-2.5 font-serif text-xs font-bold transition ${
                      isCurrentSaved
                        ? 'border-[#cfa03b] bg-[#fff7eb] text-[#7a1218]'
                        : 'border-[#e5c16c] bg-gradient-to-r from-[#82151c] to-[#5e0d12] text-[#fff8e7] shadow-sm hover:brightness-110'
                    }`}
                  >
                    {isCurrentSaved ? (
                      <>
                        <BookmarkCheck className="h-3.5 w-3.5" />
                        <span>Đã Lưu Kết Quả</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="h-3.5 w-3.5" />
                        <span>Lưu Kết Quả</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleResetToAltar}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#dfc5a4] bg-white px-4 py-2.5 font-serif text-xs font-bold text-[#581016] transition hover:border-[#cfa03b]"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-[#7a1218]" />
                    <span>Về bàn thờ</span>
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* ================= COMPACT HISTORY MODAL ================= */}
      {isHistoryOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b0907]/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Lịch sử xin keo"
        >
          <div className="keo-screen-enter relative max-h-[82vh] w-full max-w-lg overflow-y-auto rounded-3xl border-2 border-[#e5c16c] bg-gradient-to-b from-[#fffdfa] via-[#fcf7ee] to-[#f8efe1] p-5 text-[#3d1a15] shadow-[0_24px_60px_rgba(88,16,22,0.35)] sm:p-6">
            <div className="mb-4 flex items-center justify-between border-b border-[#e2c9aa] pb-3">
              <div>
                <h3 className="font-serif text-xl font-black text-[#581016]">
                  Lịch Sử Xin Keo
                </h3>
                <p className="text-xs text-[#735249]">Các kết quả đã lưu gần đây</p>
              </div>
              <button
                type="button"
                onClick={() => setIsHistoryOpen(false)}
                aria-label="Đóng lịch sử"
                className="grid h-9 w-9 place-items-center rounded-xl border border-[#dfc5a4] bg-white text-[#7a1218] hover:border-[#cfa03b]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {history.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#dec19b] bg-white/75 p-8 text-center text-xs text-[#735249]">
                Chưa có kết quả nào được lưu. Sau khi gieo keo, bấm “Lưu Kết Quả” để giữ lại tại đây.
              </div>
            ) : (
              <div className="space-y-2.5">
                {history.map((item) => {
                  const meta = KEO_OUTCOMES[item.outcome];
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#e2c9aa] bg-white/90 p-3.5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-serif text-sm font-black text-[#581016]">
                            {meta.displayTitle}
                          </span>
                          <span className="text-[10px] font-semibold text-[#735249]">
                            {item.dateLabel} · {item.timestamp}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate font-serif text-xs italic text-[#5c3d35]">
                          “{item.wish}”
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <div className="rounded-lg border border-[#e5c16c]/60 bg-[#4c0d12] px-1.5 py-1">
                          <KeoBlockPairArtwork
                            leftFace={item.leftBlock}
                            rightFace={item.rightBlock}
                            size="xs"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setHistory((prev) => prev.filter((x) => x.id !== item.id))
                          }
                          aria-label="Xóa"
                          className="grid h-8 w-8 place-items-center rounded-lg border border-[#dfc5a4] bg-white text-[#735249] hover:border-[#7a1218] hover:text-[#7a1218]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Info Modal */}
      <XinKeoInfoModal isOpen={isInfoOpen} onClose={() => setIsInfoOpen(false)} />
    </section>
  );
};
