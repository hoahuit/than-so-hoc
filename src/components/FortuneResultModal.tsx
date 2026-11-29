import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { FortuneCardDisplay } from './FortuneCardDisplay';
import type { OmikujiFortune, PlanType } from '../data/omikujiData';

interface FortuneResultModalProps {
  isOpen: boolean;
  fortune: OmikujiFortune;
  plan: PlanType;
  isSaved: boolean;
  isUnlocked: boolean;
  flipVersion: number;
  onClose: () => void;
  onSave: (fortune: OmikujiFortune) => void;
  onShare: (fortune: OmikujiFortune) => void;
  onRedraw: () => void;
  onOpenGift: (fortune: OmikujiFortune) => void;
  onOpenUnlock: () => void;
  onConsult1on1: () => void;
}

export const FortuneResultModal: React.FC<FortuneResultModalProps> = ({
  isOpen,
  fortune,
  plan,
  isSaved,
  isUnlocked,
  flipVersion,
  onClose,
  onSave,
  onShare,
  onRedraw,
  onOpenGift,
  onOpenUnlock,
  onConsult1on1,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Chi tiết Quẻ số ${fortune.stickNumber}`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#140307]/82 px-3 py-6 sm:px-5 sm:py-8 backdrop-blur-md overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative mt-2 mb-10 w-full max-w-[560px]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng lá xăm"
          className="fixed right-4 top-4 sm:right-6 sm:top-6 z-50 grid h-10 w-10 place-items-center rounded-full border border-[#E6BD72]/70 bg-[#2b070f]/90 text-[#FFF4E5] shadow-xl backdrop-blur-md transition hover:bg-[#4A101D] hover:scale-105"
        >
          <X className="h-4 w-4" />
        </button>

        <FortuneCardDisplay
          key={`${fortune.id}-${flipVersion}`}
          fortune={fortune}
          plan={plan}
          isSaved={isSaved}
          isUnlocked={isUnlocked}
          onSave={onSave}
          onShare={onShare}
          onRedraw={() => {
            onClose();
            onRedraw();
          }}
          onOpenGift={(f) => {
            onOpenGift(f);
          }}
          onOpenUnlock={() => {
            onOpenUnlock();
          }}
          onConsult1on1={() => {
            onConsult1on1();
          }}
          flipVersion={flipVersion}
        />
      </div>
    </div>
  );
};
