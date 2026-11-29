import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  Sparkles,
  Briefcase,
  Heart,
  Compass,
  Bookmark,
  BookmarkCheck,
  Share2,
  RotateCcw,
  Gift,
  Lock,
  Unlock,
  MessageCircleHeart,
} from 'lucide-react';
import {
  FORTUNE_RANK_INFO,
  type FortuneLockSection,
  type OmikujiFortune,
  type PlanType,
} from '../data/omikujiData';

interface FortuneCardDisplayProps {
  fortune: OmikujiFortune;
  plan: PlanType;
  isSaved: boolean;
  isUnlocked: boolean;
  onSave: (fortune: OmikujiFortune) => void;
  onShare: (fortune: OmikujiFortune) => void;
  onRedraw: () => void;
  onOpenGift: (fortune: OmikujiFortune) => void;
  onOpenUnlock: () => void;
  onConsult1on1: () => void;
  flipVersion: number;
}

const ScrollRoller: React.FC<{ position: 'top' | 'bottom' }> = ({ position }) => (
  <div className="relative z-20 flex items-center justify-center select-none">
    {/* Left Gold End Cap */}
    <div className="h-6 w-4 rounded-l-md border border-[#f3d179] bg-gradient-to-b from-[#fae4a6] via-[#cfa03b] to-[#8a6016] shadow-md" />
    {/* Lacquer Rosewood Rod */}
    <div
      className={`h-5 flex-1 border-y border-[#E6BD72]/60 bg-gradient-to-b from-[#6e1727] via-[#3a0912] to-[#1c0308] shadow-[0_8px_20px_rgba(0,0,0,0.45)] ${
        position === 'top' ? 'rounded-t-sm' : 'rounded-b-sm'
      }`}
    >
      <div className="h-1 w-full bg-gradient-to-r from-transparent via-[#fde7b0]/35 to-transparent" />
    </div>
    {/* Right Gold End Cap */}
    <div className="h-6 w-4 rounded-r-md border border-[#f3d179] bg-gradient-to-b from-[#fae4a6] via-[#cfa03b] to-[#8a6016] shadow-md" />
  </div>
);

export const FortuneCardDisplay: React.FC<FortuneCardDisplayProps> = ({
  fortune,
  isSaved,
  isUnlocked,
  onSave,
  onShare,
  onRedraw,
  onOpenGift,
  onOpenUnlock,
  onConsult1on1,
  flipVersion,
}) => {
  const paperRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const paperEl = paperRef.current;
    const contentEl = contentRef.current;
    if (!paperEl || !contentEl) return;

    const fullHeight = contentEl.scrollHeight || 900;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        paperEl,
        { height: 0 },
        {
          height: fullHeight,
          duration: 3.2,
          delay: 0.18,
          ease: 'power1.inOut',
          clearProps: 'height',
        }
      );
    }, paperEl);

    return () => ctx.revert();
  }, [fortune.id, flipVersion]);

  const rankMeta = FORTUNE_RANK_INFO[fortune.rank];
  const lockedSet = new Set<FortuneLockSection>(
    fortune.lockedSections ?? ['career', 'love', 'advice', 'deep']
  );
  const isSectionLocked = (key: FortuneLockSection) => !isUnlocked && lockedSet.has(key);
  const lockedCount = Array.from(lockedSet).length;

  const mirrorMood = fortune.mirrorMood ?? fortune.meaning;
  const careerInsight = fortune.careerInsight ?? fortune.aspects.career;
  const loveInsight = fortune.loveInsight ?? fortune.aspects.love;
  const closingAdvice = fortune.closingAdvice ?? fortune.advice;

  const scrollSections: Array<{
    key: 'mood' | 'career' | 'love' | 'advice';
    numeral: string;
    title: string;
    icon: React.ComponentType<{ className?: string }>;
    teaser: string;
    content: React.ReactNode;
  }> = [
    {
      key: 'mood',
      numeral: 'I',
      title: 'Tâm Trạng & Lời Thơ Ứng Quẻ',
      icon: Sparkles,
      teaser: fortune.summary,
      content: (
        <div className="space-y-3">
          {fortune.poem.length > 0 && (
            <div className="relative rounded-xl border border-[#d6b78d] bg-[#f8efe0] px-4 py-3.5 text-center shadow-inner">
              <span className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#8F1E32]">
                ✦ Lời Thơ Quẻ Xăm ✦
              </span>
              <blockquote className="space-y-1 font-serif text-sm italic leading-relaxed text-[#3d1a15]">
                {fortune.poem.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </blockquote>
            </div>
          )}
          <p className="text-xs sm:text-sm leading-relaxed text-[#3d1a15]">{mirrorMood}</p>
        </div>
      ),
    },
    {
      key: 'career',
      numeral: 'II',
      title: 'Công Việc & Tài Lộc',
      icon: Briefcase,
      teaser: careerInsight,
      content: (
        <div className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-[#3d1a15]">
          <p>{careerInsight}</p>
          <p className="rounded-lg bg-[#f8efe0]/80 px-3 py-2 text-xs text-[#5c2a21]">
            <strong className="text-[#8F1E32]">Tài chính đi kèm:</strong> {fortune.aspects.wealth}
          </p>
          <div className="flex items-center gap-3 text-[11px] font-bold text-[#8F1E32]">
            <span>Nhịp sự nghiệp: {fortune.scores.career}%</span>
            <span>·</span>
            <span>Dòng tài chính: {fortune.scores.wealth}%</span>
          </div>
        </div>
      ),
    },
    {
      key: 'love',
      numeral: 'III',
      title: 'Tình Cảm & Nhân Duyên',
      icon: Heart,
      teaser: loveInsight,
      content: (
        <div className="space-y-2 text-xs sm:text-sm leading-relaxed text-[#3d1a15]">
          <p>{loveInsight}</p>
          <div className="text-[11px] font-bold text-[#8F1E32]">
            Chỉ số kết nối: {fortune.scores.love}%
          </div>
        </div>
      ),
    },
    {
      key: 'advice',
      numeral: 'IV',
      title: 'Lời Khuyên & Vật Hộ Mệnh',
      icon: Compass,
      teaser: closingAdvice,
      content: (
        <div className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-[#3d1a15]">
          <p className="font-medium">{closingAdvice}</p>
          <p className="text-xs text-[#5c2a21]">
            <strong className="text-[#8F1E32]">Sức khỏe ({fortune.scores.health}%):</strong>{' '}
            {fortune.aspects.health}
          </p>
          <div className="grid grid-cols-1 gap-1.5 rounded-xl border border-[#e3c699] bg-[#f8efe0]/75 p-3 text-[11px] text-[#5c2a21] sm:grid-cols-3">
            <div>
              Màu tốt: <strong className="text-[#3d1a15]">{fortune.numerology.color}</strong>
            </div>
            <div>
              Hướng cát: <strong className="text-[#3d1a15]">{fortune.numerology.direction}</strong>
            </div>
            <div>
              Bùa hợp: <strong className="text-[#3d1a15]">{fortune.numerology.amulet}</strong>
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <article
      key={`${fortune.id}-${flipVersion}`}
      id="fortune-result-section"
      className="mx-auto w-full max-w-[540px]"
    >
      {/* Hanging Crimson Cord Loop */}
      <div className="relative z-10 flex flex-col items-center">
        <div className="h-5 w-16 rounded-t-full border-t-[3px] border-x-[3px] border-[#b91c1c] shadow-sm" />
        <div className="h-2.5 w-3.5 rounded-full border border-[#fde7b0] bg-[#991b1b] shadow" />
      </div>

      {/* Top Wooden/Gold Lacquer Roller */}
      <ScrollRoller position="top" />

      {/* Unrolling Parchment Slip Body (GSAP height 0 -> fullHeight synced directly with Bottom Roller) */}
      <div
        ref={paperRef}
        style={{ height: 0 }}
        className="relative mx-3 overflow-hidden border-x-[3px] border-[#8F1E32] bg-[#fdf7ea] shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
      >
        <div ref={contentRef} className="relative px-4 py-6 sm:px-7 sm:py-7">
          {/* Inner Double Gold Hairline Border */}
          <div className="pointer-events-none absolute inset-2 border border-[#cfa03b]/70" />
          <div className="pointer-events-none absolute inset-3 border border-[#cfa03b]/35" />

          <div className="relative z-10 space-y-5">
            {/* Traditional Temple Seal Header */}
            <header className="flex flex-col items-center border-b border-dashed border-[#cfa03b]/80 pb-5 text-center">
              <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#8F1E32]">
                <span>神の数</span>
                <span>·</span>
                <span>QUẺ SỐ {fortune.stickNumber}</span>
              </div>

              {/* Crimson Hanko Stamp Rank */}
              <div className="mt-3 flex flex-col items-center">
                <div className="grid h-16 w-16 place-items-center rounded-xl border-2 border-[#991b1b] bg-[#991b1b]/5 font-jp text-3xl font-black text-[#991b1b] shadow-inner">
                  {fortune.kanjiRank}
                </div>
                <span className="mt-1.5 rounded-full bg-[#4A101D] px-3 py-0.5 text-[10px] font-bold tracking-[0.2em] text-[#fde7b0] uppercase">
                  {fortune.rank}
                </span>
              </div>

              <h2 className="mt-3 font-serif text-2xl sm:text-[26px] font-black leading-snug text-[#4A101D]">
                {fortune.title}
              </h2>

              <p className="mt-1.5 max-w-md text-xs text-[#6f4a43] leading-relaxed">
                {rankMeta.vibe}
              </p>

              {/* Compact Seal Action Row */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenGift(fortune)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#cfa03b] bg-gradient-to-r from-[#fae4a6] to-[#e6bd72] px-3.5 py-1.5 text-[11px] font-extrabold text-[#4A101D] shadow-sm hover:brightness-105 transition"
                >
                  <Gift className="h-3.5 w-3.5" />
                  <span>Nhận Bùa</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSave(fortune)}
                  className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${
                    isSaved
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                      : 'border-[#cfa03b]/70 bg-white text-[#4A101D] hover:bg-[#faf2e1]'
                  }`}
                >
                  {isSaved ? (
                    <>
                      <BookmarkCheck className="h-3.5 w-3.5 text-emerald-700" />
                      <span>Đã lưu</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="h-3.5 w-3.5" />
                      <span>Lưu quẻ</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onShare(fortune)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#cfa03b]/70 bg-white px-3 py-1.5 text-[11px] font-bold text-[#4A101D] hover:bg-[#faf2e1] transition"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Chia sẻ</span>
                </button>

                <button
                  type="button"
                  onClick={onRedraw}
                  className="inline-flex items-center gap-1 rounded-full border border-[#8F1E32] bg-[#8F1E32] px-3 py-1.5 text-[11px] font-bold text-[#FFF4E5] hover:bg-[#701626] transition"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Lắc lại</span>
                </button>
              </div>
            </header>

            {/* Sequential Vertical Scroll Sections */}
            <div className="divide-y divide-dashed divide-[#cfa03b]/70">
              {scrollSections.map((sec) => {
                const Icon = sec.icon;
                const locked = isSectionLocked(sec.key);

                return (
                  <section key={sec.key} className="py-4 first:pt-1 last:pb-1">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <h3 className="flex items-center gap-2 font-serif text-sm sm:text-base font-bold text-[#4A101D]">
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-[#4A101D] text-[#E6BD72]">
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <span>
                          {sec.numeral}. {sec.title}
                        </span>
                      </h3>

                      {locked && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#cfa03b] bg-[#4A101D] px-2.5 py-0.5 text-[10px] font-bold text-[#fde7b0]">
                          <Lock className="h-2.5 w-2.5" />
                          <span>Niêm phong</span>
                        </span>
                      )}
                    </div>

                    {locked ? (
                      <div className="rounded-xl border border-[#e3c699] bg-[#f8efe0]/85 p-3.5 space-y-2.5">
                        <p className="text-xs leading-relaxed text-[#5c2a21] blur-[4px] select-none line-clamp-2">
                          {sec.teaser}
                        </p>
                        <button
                          type="button"
                          onClick={onOpenUnlock}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#cfa03b] bg-white px-3 py-1 text-[11px] font-extrabold text-[#8F1E32] shadow-sm hover:bg-[#4A101D] hover:text-[#FFF4E5] transition"
                        >
                          <Lock className="h-3 w-3" />
                          <span>Gieo duyên để mở đọc mục này</span>
                        </button>
                      </div>
                    ) : (
                      sec.content
                    )}
                  </section>
                );
              })}
            </div>

            {/* Deep Unlock / Donate Footer Seal */}
            {(fortune.deepUnlock || (!isUnlocked && lockedCount > 0)) && (
              <div className="rounded-2xl border-2 border-[#cfa03b]/80 bg-gradient-to-b from-[#fffdf8] to-[#f7ebd4] p-4 shadow-sm space-y-3">
                <div className="flex items-center gap-2">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#4A101D] text-[#E6BD72]">
                    {isUnlocked || !isSectionLocked('deep') ? (
                      <Unlock className="h-3.5 w-3.5" />
                    ) : (
                      <Lock className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <div>
                    <span className="block text-[10px] font-extrabold uppercase tracking-widest text-[#8F1E32]">
                      {isUnlocked
                        ? 'Đã mở khóa toàn bộ lá xăm'
                        : `Còn ${lockedCount} phần luận giải đang niêm phong`}
                    </span>
                    <h4 className="font-serif text-sm font-bold text-[#4A101D]">
                      Nút Thắt Gốc Rễ &amp; Dự Báo 30 Ngày Tới
                    </h4>
                  </div>
                </div>

                {(isUnlocked || !isSectionLocked('deep')) && fortune.deepUnlock ? (
                  <div className="space-y-2 text-xs leading-relaxed text-[#3d1a15]">
                    <p>
                      <strong className="text-[#8F1E32]">Gốc rễ:</strong>{' '}
                      {fortune.deepUnlock.rootCause}
                    </p>
                    <p>
                      <strong className="text-[#8F1E32]">30 ngày tới:</strong>{' '}
                      {fortune.deepUnlock.next30Days}
                    </p>
                    <ul className="list-disc pl-4 space-y-0.5 text-[#5c2a21]">
                      {fortune.deepUnlock.actionSteps.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {fortune.deepUnlock && (
                      <p className="text-xs text-[#3d1a15] blur-[4px] select-none line-clamp-2">
                        {fortune.deepUnlock.rootCause} {fortune.deepUnlock.next30Days}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={onOpenUnlock}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#8F1E32] via-[#781218] to-[#4A101D] px-4 py-2.5 text-xs font-extrabold text-[#FFF4E5] shadow-md hover:brightness-110 transition"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#E6BD72]" />
                      <span>Gieo duyên mở khóa đọc trọn vẹn (từ 10.000đ)</span>
                    </button>
                    <button
                      type="button"
                      onClick={onConsult1on1}
                      className="flex w-full items-center justify-center gap-1.5 rounded-full border border-[#8F1E32]/40 bg-white px-4 py-2 text-xs font-bold text-[#8F1E32] hover:bg-[#faeee9] transition"
                    >
                      <MessageCircleHeart className="h-3.5 w-3.5" />
                      <span>Hỏi sâu 1:1 qua Tarot</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Bottom Temple Seal */}
            {!isSectionLocked('advice') && (
              <div className="pt-1 text-center text-[11px] font-semibold text-[#7d564d]">
                ✦ Con số linh ứng: <strong className="text-[#4A101D]">{fortune.numerology.luckyNumber}</strong> · Vận mệnh số{' '}
                <strong className="text-[#4A101D]">{fortune.numerology.destinyNumber}</strong> ✦
              </div>
            )}
          </div>
        </div>
        {/* Bottom Rolled Paper Curl Shadow */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-4 bg-gradient-to-t from-[#3b0a12]/15 to-transparent" />
      </div>

      {/* Bottom Wooden/Gold Lacquer Roller (rides down locked directly to parchment bottom!) */}
      <ScrollRoller position="bottom" />
    </article>
  );
};
