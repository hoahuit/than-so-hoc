import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, RotateCcw, HelpCircle, CheckCircle2, History } from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  KEO_TOPICS,
  KEO_OUTCOMES,
  rollXinKeo,
  type KeoFace,
  type KeoTopic,
  type XinKeoThrowResult,
} from '../data/xinKeoData';
import { shrineAudio } from '../utils/sound';

const MAX_ATTEMPTS = 3;

const KeoBlockVisual: React.FC<{
  face: KeoFace;
  side: 'left' | 'right';
  isThrowing: boolean;
}> = ({ face, side, isThrowing }) => {
  const isDuong = face === 'duong';
  const rotationClass = isThrowing
    ? side === 'left'
      ? '-translate-y-6 -rotate-45 scale-110'
      : '-translate-y-8 rotate-45 scale-110'
    : side === 'left'
      ? '-rotate-6'
      : 'rotate-6';

  return (
    <div className="flex flex-col items-center gap-2.5">
      <div
        className={`relative transition-all duration-500 ease-out ${rotationClass} ${
          isThrowing ? 'animate-pulse' : ''
        }`}
      >
        <svg
          viewBox="0 0 120 76"
          className="h-20 w-32 sm:h-24 sm:w-36 drop-shadow-[0_10px_14px_rgba(74,16,29,0.28)]"
          fill="none"
        >
          <defs>
            <linearGradient id={`keo-am-${side}`} x1="0" y1="0" x2="120" y2="76" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#9e2a20" />
              <stop offset="55%" stopColor="#6e1712" />
              <stop offset="100%" stopColor="#3f0b09" />
            </linearGradient>
            <linearGradient id={`keo-duong-${side}`} x1="0" y1="0" x2="120" y2="76" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fff7e2" />
              <stop offset="55%" stopColor="#f6dfb0" />
              <stop offset="100%" stopColor="#dfb86c" />
            </linearGradient>
          </defs>

          {/* Crescent Moon Jiaobei Block */}
          <path
            d={
              side === 'left'
                ? 'M18 52 C28 16, 86 12, 104 42 C82 34, 42 38, 18 52 Z'
                : 'M16 42 C34 12, 92 16, 102 52 C78 38, 38 34, 16 42 Z'
            }
            fill={isDuong ? `url(#keo-duong-${side})` : `url(#keo-am-${side})`}
            stroke={isDuong ? '#c99738' : '#e5be6c'}
            strokeWidth="2.2"
          />

          {/* Inner wood/jade grain detail */}
          {isDuong ? (
            <path
              d={
                side === 'left'
                  ? 'M32 42 C44 26, 74 24, 90 37'
                  : 'M30 37 C46 24, 76 26, 88 42'
              }
              stroke="#b88428"
              strokeOpacity="0.45"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          ) : (
            <path
              d={
                side === 'left'
                  ? 'M30 43 C44 22, 78 20, 93 38'
                  : 'M27 38 C42 20, 76 22, 90 43'
              }
              stroke="#fde7b0"
              strokeOpacity="0.32"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          )}
        </svg>
      </div>

      <span
        className={`inline-flex items-center gap-1 rounded-full border px-3 py-0.5 text-[11px] font-bold tracking-wide ${
          isDuong
            ? 'border-amber-300 bg-amber-50 text-amber-800'
            : 'border-temple-300 bg-temple-900 text-amber-100'
        }`}
      >
        {isThrowing ? 'Đang gieo...' : isDuong ? 'Dương · Ngửa' : 'Âm · Sấp'}
      </span>
    </div>
  );
};

export const XinKeoSection: React.FC = () => {
  const [selectedTopic, setSelectedTopic] = useState<KeoTopic>('general');
  const [wish, setWish] = useState<string>('');
  const [isThrowing, setIsThrowing] = useState<boolean>(false);
  const [attempt, setAttempt] = useState<number>(0);
  const [currentResult, setCurrentResult] = useState<XinKeoThrowResult | null>(null);
  const [history, setHistory] = useState<XinKeoThrowResult[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const activeTopicMeta = KEO_TOPICS.find((t) => t.id === selectedTopic) ?? KEO_TOPICS[0];

  const handleThrowKeo = () => {
    if (isThrowing) return;
    if (attempt >= MAX_ATTEMPTS && currentResult?.outcome !== 'thuan') {
      return;
    }

    const nextAttempt = currentResult?.outcome === 'thuan' ? 1 : attempt + 1;
    setIsThrowing(true);
    shrineAudio.playTaiko();

    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      shrineAudio.playCardFlip();
      const result = rollXinKeo(selectedTopic, nextAttempt, wish);
      setCurrentResult(result);
      setAttempt(nextAttempt);
      setHistory((prev) => [result, ...prev].slice(0, 6));
      setIsThrowing(false);

      if (result.outcome === 'thuan') {
        shrineAudio.playShrineBell();
        confetti({
          particleCount: 75,
          spread: 75,
          origin: { y: 0.65 },
          colors: ['#a33a24', '#cba135', '#fde7b0', '#ffffff'],
        });
      }
    }, 680);
  };

  const handleResetSession = () => {
    if (isThrowing) return;
    setAttempt(0);
    setCurrentResult(null);
    setWish('');
  };

  const handleSelectTopic = (topicId: KeoTopic) => {
    if (isThrowing) return;
    setSelectedTopic(topicId);
    setAttempt(0);
    setCurrentResult(null);
  };

  const outcomeMeta = currentResult ? KEO_OUTCOMES[currentResult.outcome] : null;
  const reachedMaxWithoutThuan =
    attempt >= MAX_ATTEMPTS && currentResult?.outcome !== 'thuan';

  const leftFace: KeoFace = currentResult ? currentResult.leftBlock : 'am';
  const rightFace: KeoFace = currentResult ? currentResult.rightBlock : 'duong';

  return (
    <section
      id="xin-keo-section"
      className="relative z-20 w-full scroll-mt-20 bg-gradient-to-b from-[#fbf4e7] via-[#f9efe0] to-[#f7ead6] px-4 py-10 sm:px-6 sm:py-14 lg:px-10 xl:px-16"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-temple-300/80 bg-white/80 px-4 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-temple-800 shadow-sm">
            <span className="font-jp text-sm text-amber-600">聖筊</span>
            <span>Xin Keo Âm Dương · Hỏi Ý Thần Linh</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-temple-950 sm:text-3xl lg:text-4xl">
            Gieo Đài Keo · Soi Tín Hiệu Thuận Nghịch
          </h2>
          <p className="mt-2 max-w-2xl text-xs sm:text-sm text-ink-muted">
            Thành tâm nghĩ về một điều bạn đang phân vân, chọn chủ đề và gieo hai mảnh keo Âm Dương.
            Theo tục lệ cổ truyền, mỗi lời khấn xin tối đa 3 keo để lắng nghe câu trả lời rõ ràng nhất.
          </p>
        </div>

        {/* Main Interactive Card */}
        <div className="washi-card relative overflow-hidden rounded-3xl border border-temple-200/90 bg-white/90 p-5 shadow-[0_18px_50px_rgba(110,30,18,0.1)] sm:p-8">
          <div className="pointer-events-none absolute inset-3 rounded-2xl border border-brass-300/40" />

          <div className="relative z-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left Column: Topic + Wish + Ritual Tray */}
            <div className="lg:col-span-7 space-y-5">
              {/* Topic Pills */}
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-temple-800">
                  1. Chọn phương diện muốn xin keo
                </label>
                <div className="flex flex-wrap gap-2">
                  {KEO_TOPICS.map((topic) => {
                    const active = topic.id === selectedTopic;
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => handleSelectTopic(topic.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                          active
                            ? 'border-temple-800 bg-temple-800 text-white shadow-sm'
                            : 'border-temple-200 bg-washi-50 text-ink hover:border-temple-400 hover:bg-white'
                        }`}
                      >
                        <span className={`font-jp text-xs ${active ? 'text-brass-200' : 'text-temple-700'}`}>
                          {topic.kanji}
                        </span>
                        <span>{topic.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Wish / Prayer Input */}
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label htmlFor="xin-keo-wish" className="text-xs font-bold uppercase tracking-wider text-temple-800">
                    2. Lời khấn / Câu hỏi của bạn (tùy chọn)
                  </label>
                  <button
                    type="button"
                    onClick={() => setWish(activeTopicMeta.sampleWish)}
                    className="text-[11px] font-semibold text-temple-700 underline decoration-temple-300 underline-offset-2 hover:text-temple-900"
                  >
                    Dùng lời khấn mẫu
                  </button>
                </div>
                <textarea
                  id="xin-keo-wish"
                  rows={2}
                  value={wish}
                  onChange={(e) => setWish(e.target.value)}
                  placeholder={activeTopicMeta.sampleWish}
                  className="w-full resize-none rounded-2xl border border-temple-200 bg-[#fdfaf4] px-4 py-2.5 text-sm text-ink placeholder:text-ink-light focus:border-temple-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-temple-200"
                />
              </div>

              {/* Shrine Tray with 2 Keo Blocks */}
              <div className="relative overflow-hidden rounded-2xl border border-temple-200/80 bg-gradient-to-b from-[#3d0e14] via-[#58151d] to-[#2c090d] px-4 py-7 text-center shadow-inner sm:px-6">
                <div className="pointer-events-none absolute inset-2 rounded-xl border border-brass-300/25" />

                <div className="relative z-10 mb-4 flex items-center justify-between text-[11px] font-semibold text-brass-200/90">
                  <span>Đài Keo Đền Thần</span>
                  <span>
                    Lần gieo: <strong className="text-white">{attempt}</strong> / {MAX_ATTEMPTS}
                  </span>
                </div>

                <div className="relative z-10 flex items-center justify-center gap-6 py-3 sm:gap-12">
                  <KeoBlockVisual face={leftFace} side="left" isThrowing={isThrowing} />
                  <KeoBlockVisual face={rightFace} side="right" isThrowing={isThrowing} />
                </div>

                {/* Action Buttons */}
                <div className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-3">
                  {!reachedMaxWithoutThuan ? (
                    <button
                      type="button"
                      onClick={handleThrowKeo}
                      disabled={isThrowing}
                      className="inline-flex items-center gap-2 rounded-full border border-brass-300/80 bg-gradient-to-r from-[#d4a438] via-[#e6be5c] to-[#c9952c] px-7 py-3 text-sm font-extrabold text-[#3b0d0c] shadow-[0_8px_20px_rgba(212,164,56,0.35)] transition-all hover:brightness-105 active:scale-95 disabled:opacity-60"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>
                        {isThrowing
                          ? 'Đang gieo đài keo...'
                          : currentResult?.outcome === 'thuan'
                            ? 'Gieo cho việc khác'
                            : attempt > 0
                              ? `Xin lại keo (${attempt + 1}/${MAX_ATTEMPTS})`
                              : 'Thành tâm gieo keo'}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResetSession}
                      className="inline-flex items-center gap-2 rounded-full border border-brass-300/80 bg-white px-6 py-2.5 text-sm font-bold text-temple-900 shadow-sm transition-all hover:bg-amber-50"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Đã đủ 3 keo · Làm mới lời khấn</span>
                    </button>
                  )}

                  {attempt > 0 && !reachedMaxWithoutThuan && (
                    <button
                      type="button"
                      onClick={handleResetSession}
                      disabled={isThrowing}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white/90 transition-colors hover:bg-white/20"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Khấn mới</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Result Interpretation & History */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              {outcomeMeta && currentResult ? (
                <div className="rounded-2xl border border-temple-200 bg-[#fdfaf4] p-5 shadow-sm">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-extrabold tracking-wide ${outcomeMeta.badgeClass}`}
                    >
                      {currentResult.outcome === 'thuan' ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <HelpCircle className="h-3.5 w-3.5" />
                      )}
                      {outcomeMeta.badge}
                    </span>
                    <span className="font-jp text-lg font-bold text-temple-800">
                      {outcomeMeta.kanji}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-temple-950">
                    {outcomeMeta.title}
                  </h3>
                  <p className="mt-0.5 text-xs font-semibold text-temple-700">
                    {outcomeMeta.verdict}
                  </p>

                  <div className="mt-4 space-y-3 text-xs sm:text-sm leading-relaxed text-ink">
                    <div className="rounded-xl border border-temple-100 bg-white p-3.5">
                      <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-temple-700">
                        Luận giải theo chủ đề ({activeTopicMeta.label})
                      </p>
                      <p className="font-medium text-temple-950">{currentResult.topicMessage}</p>
                    </div>

                    <p className="text-ink-muted">{outcomeMeta.generalMeaning}</p>

                    <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-3 text-xs text-amber-950">
                      <strong className="font-bold">Lời khuyên: </strong>
                      {outcomeMeta.advice}
                    </div>

                    <p className="text-[11px] font-semibold text-temple-700">
                      ✦ {outcomeMeta.nextStep}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-temple-300 bg-[#fdfaf4]/80 p-6 text-center">
                  <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-temple-100 font-jp text-xl font-bold text-temple-800">
                    筊
                  </div>
                  <h3 className="font-display text-lg font-bold text-temple-950">
                    Quy Ước 3 Tín Hiệu Keo
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-left text-xs text-ink-muted">
                    <li className="rounded-xl bg-white p-2.5 border border-temple-100">
                      <strong className="text-amber-700">1. Nhất Âm Nhất Dương (Keo Thuận):</strong>{' '}
                      1 sấp + 1 ngửa — Thần linh đồng ý, mọi sự hanh thông.
                    </li>
                    <li className="rounded-xl bg-white p-2.5 border border-temple-100">
                      <strong className="text-brass-700">2. Song Dương (Keo Cười):</strong>{' '}
                      2 ngửa — Câu hỏi chưa rõ hoặc bạn đã biết đáp án, hãy khấn lại cụ thể hơn.
                    </li>
                    <li className="rounded-xl bg-white p-2.5 border border-temple-100">
                      <strong className="text-temple-900">3. Song Âm (Keo Úp):</strong>{' '}
                      2 sấp — Chưa phải lúc thuận lợi, nên tạm dừng và cân nhắc kỹ.
                    </li>
                  </ul>
                </div>
              )}

              {/* Session History */}
              {history.length > 0 && (
                <div className="rounded-2xl border border-temple-200/80 bg-white/80 p-4">
                  <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-temple-800">
                    <History className="h-3.5 w-3.5" />
                    <span>Nhật ký gieo keo vừa qua</span>
                  </div>
                  <div className="space-y-2">
                    {history.map((item) => {
                      const meta = KEO_OUTCOMES[item.outcome];
                      const topicLabel =
                        KEO_TOPICS.find((t) => t.id === item.topic)?.label ?? 'Tổng Quan';
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-temple-100 bg-[#fdfaf4] px-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <span className="font-bold text-temple-900">{meta.kanji}</span>{' '}
                            <span className="font-semibold text-ink">· {topicLabel}</span>
                            <span className="ml-1.5 text-[11px] text-ink-muted">
                              (Lần {item.attempt})
                            </span>
                          </div>
                          <span className="shrink-0 text-[11px] text-ink-light">
                            {item.timestamp}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
