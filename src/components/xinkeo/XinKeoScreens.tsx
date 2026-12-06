import React, { useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  Check,
  ChevronRight,
  Clock,
  Edit3,
  Heart,
  Notebook,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import {
  KEO_OUTCOMES,
  KEO_TOPICS,
  type KeoTopic,
  type SavedPrayer,
  type SpiritualNote,
  type XinKeoThrowResult,
} from '../../data/xinKeoData';
import { KeoBlockPairArtwork } from './KeoBlockArtwork';
import { XinKeo3DStage } from './XinKeo3DStage';

/* ===================== 1. INFO MODAL ===================== */
export const XinKeoInfoModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b0907]/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Hướng dẫn nghi thức Xin Keo"
    >
      <div className="keo-screen-enter relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl border-2 border-[#e5c16c] bg-gradient-to-b from-[#fffdfa] via-[#fcf7ee] to-[#f8efe1] p-6 text-[#3d1a15] shadow-[0_24px_60px_rgba(88,16,22,0.35)]">
        <div className="mb-4 flex items-center justify-between border-b border-[#e2c9aa] pb-3">
          <div>
            <h3 className="font-serif text-xl font-black text-[#581016]">
              Nghi Thức Xin Keo · 聖杯
            </h3>
            <p className="text-xs text-[#735249]">
              Văn hóa tâm linh đình chùa Á Đông
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng thông tin"
            className="grid h-9 w-9 place-items-center rounded-xl border border-[#dfc5a4] bg-white text-[#7a1218] transition-colors hover:border-[#cfa03b]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3.5 text-sm leading-relaxed text-[#3d1a15]">
          <div className="rounded-2xl border border-[#e2c9aa] bg-white/85 p-4">
            <p className="font-bold text-[#7a1218]">1. Giữ tâm thanh tịnh</p>
            <p className="mt-1 text-xs text-[#5c3d35]">
              Trước khi gieo đài keo, hãy lắng lòng vài nhịp thở, hướng suy nghĩ vào một việc duy nhất và thành tâm khấn nguyện rõ ràng.
            </p>
          </div>

          <div className="rounded-2xl border border-[#e2c9aa] bg-white/85 p-4">
            <p className="font-bold text-[#7a1218]">2. Hai mặt đồng keo</p>
            <p className="mt-1 text-xs text-[#5c3d35]">
              Mỗi đồng keo gỗ hình bán nguyệt gồm một mặt cong đỏ nâu (Âm · Úp) và một mặt phẳng vân gỗ sáng (Dương · Ngửa).
            </p>
          </div>

          <div className="rounded-2xl border border-[#e2c9aa] bg-white/85 p-4 space-y-1.5 text-xs text-[#5c3d35]">
            <p className="text-sm font-bold text-[#7a1218]">3. Luận giải ba quẻ</p>
            <p>• <strong className="text-[#581016]">Thánh Bôi (圣杯):</strong> Một úp một ngửa — được chấp thuận, điềm lành.</p>
            <p>• <strong className="text-[#581016]">Tiếu Bôi (笑杯):</strong> Hai ngửa — chưa linh ứng, nên khấn rõ lại.</p>
            <p>• <strong className="text-[#581016]">Âm Bôi (阴杯):</strong> Hai úp — chưa thuận, nên cân nhắc lại.</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-full border border-[#e5c16c] bg-gradient-to-r from-[#82151c] via-[#660e15] to-[#43070c] py-3 font-serif text-sm font-bold text-[#fff8e7] shadow-md transition hover:brightness-110"
        >
          Đã Hiểu
        </button>
      </div>
    </div>
  );
};

/* ===================== 2. RESULT SCREEN (WIDE 12-COL) ===================== */
interface ResultScreenProps {
  result: XinKeoThrowResult;
  isSaved: boolean;
  onRetry: () => void;
  onSaveResult: () => void;
  onBackHome: () => void;
}

export const XinKeoResultScreen: React.FC<ResultScreenProps> = ({
  result,
  isSaved,
  onRetry,
  onSaveResult,
  onBackHome,
}) => {
  const meta = KEO_OUTCOMES[result.outcome];
  const topicLabel = KEO_TOPICS.find((t) => t.id === result.topic)?.label ?? 'Hỏi Việc';

  return (
    <div className="keo-screen-enter grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
      {/* Left: Wide 3D Settled Stage */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        <div className="h-72 w-full sm:h-96 lg:flex-1 lg:min-h-[420px]">
          <XinKeo3DStage
            mode="settled"
            leftFace={result.leftBlock}
            rightFace={result.rightBlock}
            throwNonce={result.createdAt}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dec19b] bg-gradient-to-b from-[#fffdfa] to-[#f8efe1] px-4 py-3 text-xs text-[#5c3d35] shadow-sm">
          <span>
            Keo trái: <strong className="text-[#581016]">{result.leftBlock === 'duong' ? 'Phẳng ngửa (Dương)' : 'Cong úp (Âm)'}</strong>
          </span>
          <span>
            Keo phải: <strong className="text-[#581016]">{result.rightBlock === 'duong' ? 'Phẳng ngửa (Dương)' : 'Cong úp (Âm)'}</strong>
          </span>
          <button
            type="button"
            onClick={onBackHome}
            className="text-xs font-bold text-[#7a1218] underline underline-offset-4 hover:text-[#581016]"
          >
            Về bàn thờ chính
          </button>
        </div>
      </div>

      {/* Right: Washi Ivory Outcome Interpretation & Actions */}
      <div className="lg:col-span-5 relative flex flex-col justify-between gap-4 overflow-hidden rounded-3xl border border-[#dec19b] bg-gradient-to-b from-[#fffdfa] via-[#fcf7ee] to-[#f8efe1] p-5 text-[#3d1a15] shadow-[0_16px_42px_-12px_rgba(105,45,25,0.22)] sm:p-6">
        <div className="pointer-events-none absolute inset-2 rounded-2xl border border-[#e3c699]/80" />

        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-[#e2c9aa] pb-4">
            <div>
              <span
                className={`inline-block rounded-full border px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.14em] ${
                  result.outcome === 'thuan'
                    ? 'border-[#e5c16c] bg-gradient-to-r from-[#82151c] to-[#5e0d12] text-[#fff8e7]'
                    : result.outcome === 'cuoi'
                      ? 'border-[#cfa03b] bg-[#fff7eb] text-[#9a5b13]'
                      : 'border-[#dfc5a4] bg-[#f4e8d8] text-[#735249]'
                }`}
              >
                {meta.resultLabel}
              </span>
              <h2 className="mt-2 font-serif text-2xl font-black text-[#581016] sm:text-3xl">
                {meta.displayTitle}
              </h2>
            </div>

            <div className="shrink-0 rounded-2xl border border-[#e5c16c]/70 bg-[#4c0d12] px-3.5 py-2.5 shadow-sm">
              <KeoBlockPairArtwork
                leftFace={result.leftBlock}
                rightFace={result.rightBlock}
                size="md"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#e2c9aa] bg-white/85 p-3.5">
            <div className="mb-1 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#7a1218]">
              <span>Lời khấn · {topicLabel}</span>
              <span className="text-[#735249]">{result.timestamp}</span>
            </div>
            <p className="font-serif text-xs italic leading-relaxed text-[#3d1a15] sm:text-sm">
              “{result.wish}”
            </p>
          </div>

          <div className="space-y-2.5 font-serif text-xs leading-relaxed text-[#5c3d35] sm:text-sm">
            <p className="font-bold text-[#581016]">{meta.verdict}</p>
            <p>{result.topicMessage}</p>
            <p className="text-[#735249]">{meta.generalMeaning}</p>
            <div className="rounded-2xl border border-[#e5c16c]/80 bg-[#fff8eb] p-3.5 text-[#581016]">
              <span className="font-bold text-[#7a1218]">Lời khuyên: </span>
              {meta.advice}
            </div>
          </div>
        </div>

        {/* Action Buttons: Xin Lại & Lưu Kết Quả */}
        <div className="relative z-10 grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#dfc5a4] bg-white px-4 py-3 font-serif text-sm font-bold text-[#581016] shadow-sm transition-all hover:border-[#cfa03b] hover:bg-[#fffaf0] active:scale-[0.98]"
          >
            <RotateCcw className="h-4 w-4 text-[#7a1218]" />
            <span>Xin Lại</span>
          </button>

          <button
            type="button"
            onClick={onSaveResult}
            disabled={isSaved}
            className={`inline-flex items-center justify-center gap-2 rounded-full border px-4 py-3 font-serif text-sm font-bold transition-all active:scale-[0.98] ${
              isSaved
                ? 'border-[#cfa03b] bg-[#fff7eb] text-[#7a1218]'
                : 'border-[#e5c16c] bg-gradient-to-r from-[#82151c] via-[#660e15] to-[#43070c] text-[#fff8e7] shadow-[0_8px_20px_rgba(122,18,24,0.3)] hover:brightness-110'
            }`}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="h-4 w-4" />
                <span>Đã Lưu</span>
              </>
            ) : (
              <>
                <BookmarkPlus className="h-4 w-4" />
                <span>Lưu Kết Quả</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ===================== 3. HISTORY SCREEN (WIDE 12-COL) ===================== */
interface HistoryScreenProps {
  items: XinKeoThrowResult[];
  onDelete: (id: string) => void;
  onReusePrayer: (wish: string, topic: KeoTopic) => void;
}

export const XinKeoHistoryScreen: React.FC<HistoryScreenProps> = ({
  items,
  onDelete,
  onReusePrayer,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(items[0]?.id ?? null);
  const selectedItem = items.find((i) => i.id === selectedId) ?? items[0] ?? null;

  return (
    <div className="keo-screen-enter space-y-4">
      <div className="flex items-center justify-between border-b border-[#e2c9aa] pb-3">
        <div>
          <h2 className="font-serif text-xl font-black text-[#581016]">
            Lịch Sử Xin Keo
          </h2>
          <p className="text-xs text-[#735249]">
            Lưu giữ các lần thành tâm cầu nguyện, thời gian và kết quả chi tiết
          </p>
        </div>
        <Clock className="h-5 w-5 text-[#7a1218]" />
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#dec19b] bg-white/75 p-10 text-center">
          <p className="font-serif text-base font-bold text-[#581016]">
            Chưa có lịch sử xin keo nào
          </p>
          <p className="mt-1 text-xs text-[#735249]">
            Sau khi gieo keo, bấm “Lưu Kết Quả” để lưu lại vào nhật ký tâm linh.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* List column */}
          <div className="lg:col-span-6 space-y-2.5">
            {items.map((item) => {
              const meta = KEO_OUTCOMES[item.outcome];
              const isSelected = selectedItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                    isSelected
                      ? 'border-[#cfa03b] bg-gradient-to-b from-[#fffdfa] to-[#faf0df] shadow-md'
                      : 'border-[#e2c9aa] bg-white/85 hover:border-[#cfa03b]'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-serif text-sm font-black text-[#581016]">
                        {meta.displayTitle}
                      </span>
                      <span className="rounded-full border border-[#e2c9aa] bg-[#fff8eb] px-2 py-0.5 text-[10px] font-semibold text-[#7a1218]">
                        {meta.resultLabel}
                      </span>
                    </div>
                    <p className="truncate font-serif text-xs text-[#3d1a15]">
                      {item.wish}
                    </p>
                    <p className="text-[10px] text-[#735249]">
                      {item.dateLabel} · {item.timestamp}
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
                    <ChevronRight className="h-4 w-4 text-[#7a1218]/70" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detail column */}
          {selectedItem && (
            <div className="lg:col-span-6 rounded-3xl border border-[#dec19b] bg-gradient-to-b from-[#fffdfa] via-[#fcf7ee] to-[#f8efe1] p-5 shadow-[0_16px_38px_-12px_rgba(105,45,25,0.2)] space-y-4">
              {(() => {
                const meta = KEO_OUTCOMES[selectedItem.outcome];
                const topicLabel =
                  KEO_TOPICS.find((t) => t.id === selectedItem.topic)?.label ?? 'Hỏi Việc';

                return (
                  <>
                    <div className="flex items-center justify-between border-b border-[#e2c9aa] pb-3.5">
                      <div>
                        <p className="text-xs text-[#735249]">
                          {selectedItem.dateLabel} · {selectedItem.timestamp}
                        </p>
                        <h3 className="mt-0.5 font-serif text-2xl font-black text-[#581016]">
                          {meta.displayTitle}
                        </h3>
                        <p className="text-xs font-bold text-[#7a1218]">
                          {meta.resultLabel}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[#e5c16c]/70 bg-[#4c0d12] px-3 py-2">
                        <KeoBlockPairArtwork
                          leftFace={selectedItem.leftBlock}
                          rightFace={selectedItem.rightBlock}
                          size="md"
                        />
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[#e2c9aa] bg-white/85 p-4">
                      <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-[#7a1218]">
                        Lời nguyện ({topicLabel})
                      </p>
                      <p className="font-serif text-sm italic leading-relaxed text-[#3d1a15]">
                        “{selectedItem.wish}”
                      </p>
                    </div>

                    <div className="space-y-2.5 font-serif text-xs leading-relaxed text-[#5c3d35] sm:text-sm">
                      <p>{selectedItem.topicMessage}</p>
                      <p className="text-[#735249]">{meta.advice}</p>
                    </div>

                    <div className="flex gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => onReusePrayer(selectedItem.wish, selectedItem.topic)}
                        className="flex-1 rounded-full border border-[#e5c16c] bg-gradient-to-r from-[#82151c] to-[#5e0d12] py-2.5 font-serif text-xs font-bold text-[#fff8e7] shadow-sm hover:brightness-110"
                      >
                        Khấn Lại Lời Này
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDelete(selectedItem.id);
                          setSelectedId(null);
                        }}
                        className="grid w-11 place-items-center rounded-full border border-[#dfc5a4] bg-white text-[#735249] hover:border-[#7a1218] hover:text-[#7a1218]"
                        aria-label="Xóa khỏi lịch sử"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ===================== 4. PRAYERS SCREEN (WIDE 12-COL) ===================== */
interface PrayersScreenProps {
  prayers: SavedPrayer[];
  activePrayerText: string;
  activeTopic: KeoTopic;
  onSelectPrayer: (content: string, topic: KeoTopic) => void;
  onCreatePrayer: (title: string, content: string, topic: KeoTopic) => void;
  onUpdatePrayer: (id: string, title: string, content: string, topic: KeoTopic) => void;
  onDeletePrayer: (id: string) => void;
}

export const XinKeoPrayersScreen: React.FC<PrayersScreenProps> = ({
  prayers,
  activePrayerText,
  activeTopic,
  onSelectPrayer,
  onCreatePrayer,
  onUpdatePrayer,
  onDeletePrayer,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [topic, setTopic] = useState<KeoTopic>(activeTopic);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
    setTopic(activeTopic);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    const finalTitle = title.trim() || 'Lời nguyện tâm thành';
    if (editingId) {
      onUpdatePrayer(editingId, finalTitle, content.trim(), topic);
    } else {
      onCreatePrayer(finalTitle, content.trim(), topic);
    }
    resetForm();
  };

  const startEdit = (prayer: SavedPrayer) => {
    setEditingId(prayer.id);
    setTitle(prayer.title);
    setContent(prayer.content);
    setTopic(prayer.topic);
  };

  return (
    <div className="keo-screen-enter space-y-4">
      <div className="flex items-center justify-between border-b border-[#e2c9aa] pb-3">
        <div>
          <h2 className="font-serif text-xl font-black text-[#581016]">
            Lời Nguyện Thành Tâm
          </h2>
          <p className="text-xs text-[#735249]">
            Soạn điều cầu xin hoặc chọn lời khấn lưu sẵn trước khi gieo keo
          </p>
        </div>
        <Heart className="h-5 w-5 text-[#7a1218]" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-3xl border border-[#dec19b] bg-gradient-to-b from-[#fffdfa] via-[#fcf7ee] to-[#f8efe1] p-5 shadow-sm space-y-3.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#7a1218]">
              {editingId ? 'Chỉnh sửa lời nguyện' : 'Tạo lời nguyện mới'}
            </span>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-[#735249] underline hover:text-[#581016]"
              >
                Hủy sửa
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {KEO_TOPICS.map((t) => {
              const active = t.id === topic;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTopic(t.id)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#e5c16c] bg-gradient-to-b from-[#82151c] to-[#5e0d12] text-[#fff8e7]'
                      : 'border-[#dfc5a4] bg-white text-[#3d1a15] hover:border-[#cfa03b]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tiêu đề ngắn (vd: Cầu thuận lợi khai trương)"
            className="w-full rounded-xl border border-[#dfc5a4] bg-white px-3.5 py-2.5 text-xs text-[#3d1a15] placeholder:text-[#9e8585] focus:border-[#7a1218] focus:outline-none sm:text-sm"
          />

          <textarea
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Nhập nội dung muốn cầu xin..."
            className="w-full resize-none rounded-xl border border-[#dfc5a4] bg-white px-3.5 py-2.5 font-serif text-xs leading-relaxed text-[#3d1a15] placeholder:text-[#9e8585] focus:border-[#7a1218] focus:outline-none sm:text-sm"
          />

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#e5c16c] bg-gradient-to-r from-[#82151c] via-[#660e15] to-[#43070c] py-3 font-serif text-sm font-bold text-[#fff8e7] shadow-sm transition hover:brightness-110"
          >
            {editingId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            <span>{editingId ? 'Cập Nhật Lời Nguyện' : 'Lưu Lời Nguyện'}</span>
          </button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-[#7a1218]">
            Danh sách lời nguyện đã lưu ({prayers.length})
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {prayers.map((prayer) => {
              const isCurrent = prayer.content.trim() === activePrayerText.trim();
              const topicLabel = KEO_TOPICS.find((t) => t.id === prayer.topic)?.label ?? 'Hỏi Việc';

              return (
                <div
                  key={prayer.id}
                  className={`rounded-2xl border p-4 transition-colors ${
                    isCurrent
                      ? 'border-[#cfa03b] bg-gradient-to-b from-[#fffdfa] to-[#faf0df] shadow-md'
                      : 'border-[#e2c9aa] bg-white/85'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif text-sm font-bold text-[#581016]">
                      {prayer.title}
                    </h3>
                    <span className="rounded-full border border-[#e2c9aa] bg-[#fff8eb] px-2.5 py-0.5 text-[10px] font-semibold text-[#7a1218]">
                      {topicLabel}
                    </span>
                  </div>
                  <p className="mt-1.5 font-serif text-xs leading-relaxed text-[#5c3d35] sm:text-sm">
                    {prayer.content}
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#e2c9aa]/70 pt-3">
                    <button
                      type="button"
                      onClick={() => onSelectPrayer(prayer.content, prayer.topic)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
                        isCurrent
                          ? 'border-[#cfa03b] bg-gradient-to-r from-[#f8e1a0] via-[#ebc464] to-[#d69f38] text-[#4a120a]'
                          : 'border-[#e5c16c] bg-gradient-to-r from-[#82151c] to-[#5e0d12] text-[#fff8e7] hover:brightness-110'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>{isCurrent ? 'Đang Chọn Khấn' : 'Chọn Để Khấn'}</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(prayer)}
                        aria-label="Chỉnh sửa lời nguyện"
                        className="grid h-8 w-8 place-items-center rounded-lg border border-[#dfc5a4] bg-white text-[#735249] hover:border-[#cfa03b] hover:text-[#581016]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeletePrayer(prayer.id)}
                        aria-label="Xóa lời nguyện"
                        className="grid h-8 w-8 place-items-center rounded-lg border border-[#dfc5a4] bg-white text-[#735249] hover:border-[#7a1218] hover:text-[#7a1218]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ===================== 5. NOTES SCREEN (WIDE 12-COL) ===================== */
interface NotesScreenProps {
  notes: SpiritualNote[];
  onCreateNote: (title: string, content: string) => void;
  onUpdateNote: (id: string, title: string, content: string) => void;
  onDeleteNote: (id: string) => void;
}

export const XinKeoNotesScreen: React.FC<NotesScreenProps> = ({
  notes,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState<string>('');
  const [content, setContent] = useState<string>('');

  const reset = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    const finalTitle = title.trim() || 'Ghi chú chiêm nghiệm';
    if (editingId) {
      onUpdateNote(editingId, finalTitle, content.trim());
    } else {
      onCreateNote(finalTitle, content.trim());
    }
    reset();
  };

  return (
    <div className="keo-screen-enter space-y-4">
      <div className="flex items-center justify-between border-b border-[#e2c9aa] pb-3">
        <div>
          <h2 className="font-serif text-xl font-black text-[#581016]">
            Ghi Chú Tâm Linh
          </h2>
          <p className="text-xs text-[#735249]">
            Ghi lại lời dặn dò, ngày lành hoặc điều cần chiêm nghiệm
          </p>
        </div>
        <Notebook className="h-5 w-5 text-[#7a1218]" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-3xl border border-[#dec19b] bg-gradient-to-b from-[#fffdfa] via-[#fcf7ee] to-[#f8efe1] p-5 shadow-sm space-y-3.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#7a1218]">
              {editingId ? 'Sửa ghi chú' : 'Thêm ghi chú mới'}
            </span>
            {editingId && (
              <button
                type="button"
                onClick={reset}
                className="text-xs font-semibold text-[#735249] underline"
              >
                Hủy
              </button>
            )}
          </div>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tiêu đề ghi chú..."
            className="w-full rounded-xl border border-[#dfc5a4] bg-white px-3.5 py-2.5 text-xs text-[#3d1a15] placeholder:text-[#9e8585] focus:border-[#7a1218] focus:outline-none sm:text-sm"
          />
          <textarea
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Viết suy ngẫm hoặc nhắc nhở của bạn..."
            className="w-full resize-none rounded-xl border border-[#dfc5a4] bg-white px-3.5 py-2.5 font-serif text-xs leading-relaxed text-[#3d1a15] placeholder:text-[#9e8585] focus:border-[#7a1218] focus:outline-none sm:text-sm"
          />

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#e5c16c] bg-gradient-to-r from-[#82151c] via-[#660e15] to-[#43070c] py-3 font-serif text-sm font-bold text-[#fff8e7] shadow-sm transition hover:brightness-110"
          >
            {editingId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            <span>{editingId ? 'Lưu Thay Đổi' : 'Thêm Ghi Chú'}</span>
          </button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          {notes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#dec19b] bg-white/75 p-8 text-center text-xs text-[#735249]">
              Chưa có ghi chú nào.
            </div>
          ) : (
            notes.map((note) => (
              <div
                key={note.id}
                className="rounded-2xl border border-[#e2c9aa] bg-white/85 p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-serif text-sm font-bold text-[#581016]">
                      {note.title}
                    </h3>
                    <p className="mt-1 font-serif text-xs leading-relaxed text-[#5c3d35] sm:text-sm">
                      {note.content}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(note.id);
                        setTitle(note.title);
                        setContent(note.content);
                      }}
                      aria-label="Sửa ghi chú"
                      className="grid h-8 w-8 place-items-center rounded-lg border border-[#dfc5a4] bg-white text-[#735249] hover:border-[#cfa03b] hover:text-[#581016]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(note.id)}
                      aria-label="Xóa ghi chú"
                      className="grid h-8 w-8 place-items-center rounded-lg border border-[#dfc5a4] bg-white text-[#735249] hover:border-[#7a1218] hover:text-[#7a1218]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
