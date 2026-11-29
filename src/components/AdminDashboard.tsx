import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Search,
  Layers,
  Sparkles,
  ScrollText,
  Clover,
  Hash,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Save,
  ArrowLeft,
  X,
  ChevronDown,
} from 'lucide-react';
import {
  pingApi,
  cardTypesApi,
  cardsApi,
  cardResultsApi,
  type ApiCardType,
  type ApiCard,
  type ApiCardResult,
  type PingResponse,
  type ResultOrientation,
} from '../services/cardApi';

interface AdminDashboardProps {
  onNavigateHome?: () => void;
}

type AdminSection =
  | 'tarot'
  | 'omikuji'
  | 'lucky'
  | 'numerology'
  | 'types'
  | 'results'
  | 'results-tarot'
  | 'results-omikuji'
  | 'results-lucky'
  | 'results-numerology';

interface TypeFormState {
  id?: number;
  code: string;
  name: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}

interface CardFormState {
  id?: number;
  cardTypeId: number;
  code: string;
  number: string;
  numeral: string;
  nameVi: string;
  nameEn: string;
  archetype: string;
  element: string;
  imageUrl: string;
  accentColor: string;
  rank: string;
  kanjiRank: string;
  sortOrder: number;
  isActive: boolean;
}

interface ResultFormState {
  id?: number;
  cardId: number;
  cardTypeCode: string;
  cardLabel: string;
  orientation: ResultOrientation;
  planCode: string;
  title: string;
  summary: string;
  keywordsText: string;
  mirrorMood: string;
  careerInsight: string;
  loveInsight: string;
  wealthInsight: string;
  healthInsight: string;
  closingAdvice: string;
  poemText: string;
  lockedSections: string[];
  isFreePreview: boolean;
  isActive: boolean;
}

const LOCKABLE_SECTIONS_OPTIONS: Array<{ key: string; label: string }> = [
  { key: 'mood', label: '01. Tâm trạng hiện tại & Thơ' },
  { key: 'career', label: '02. Công việc & Tài chính' },
  { key: 'love', label: '03. Tình cảm & Mối quan hệ' },
  { key: 'advice', label: '04. Lời khuyên & Vật hộ mệnh' },
  { key: 'deep', label: '05. Giải mã sâu 30 ngày tới' },
];

const SECTION_TO_TYPE_CODE: Partial<Record<AdminSection, string>> = {
  tarot: 'TAROT_MAJOR',
  omikuji: 'OMIKUJI_STICK',
  lucky: 'LUCKY_NUMBER',
  numerology: 'NUMEROLOGY_NUMBER',
};

const RESULT_SECTION_TO_TYPE_CODE: Partial<Record<AdminSection, string>> = {
  'results-tarot': 'TAROT_MAJOR',
  'results-omikuji': 'OMIKUJI_STICK',
  'results-lucky': 'LUCKY_NUMBER',
  'results-numerology': 'NUMEROLOGY_NUMBER',
};

const DOMAIN_MENU_GROUPS: Array<{
  id: string;
  label: string;
  typeCode: string;
  icon: React.ComponentType<{ className?: string }>;
  cardsSection: AdminSection;
  resultsSection: AdminSection;
  cardsLabel: string;
  resultsLabel: string;
}> = [
  {
    id: 'tarot',
    label: 'Bài Tarot',
    typeCode: 'TAROT_MAJOR',
    icon: Sparkles,
    cardsSection: 'tarot',
    resultsSection: 'results-tarot',
    cardsLabel: 'Danh sách lá bài',
    resultsLabel: 'Kết quả bài Tarot',
  },
  {
    id: 'omikuji',
    label: 'Quẻ Số (Omikuji)',
    typeCode: 'OMIKUJI_STICK',
    icon: ScrollText,
    cardsSection: 'omikuji',
    resultsSection: 'results-omikuji',
    cardsLabel: 'Danh sách quẻ số',
    resultsLabel: 'Kết quả quẻ số',
  },
  {
    id: 'lucky',
    label: 'Số May Mắn',
    typeCode: 'LUCKY_NUMBER',
    icon: Clover,
    cardsSection: 'lucky',
    resultsSection: 'results-lucky',
    cardsLabel: 'Danh sách số may mắn',
    resultsLabel: 'Kết quả theo ngày',
  },
  {
    id: 'numerology',
    label: 'Thần Số Học',
    typeCode: 'NUMEROLOGY_NUMBER',
    icon: Hash,
    cardsSection: 'numerology',
    resultsSection: 'results-numerology',
    cardsLabel: 'Danh sách số chủ đạo',
    resultsLabel: 'Kết quả thần số',
  },
];

const SYSTEM_SECTIONS: Array<{
  key: AdminSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: 'types', label: 'Loại thẻ', icon: Layers },
  { key: 'results', label: 'Tất cả kết quả', icon: FileText },
];

const ORIENTATION_LABELS: Record<ResultOrientation, string> = {
  UPRIGHT: 'Xuôi (UPRIGHT)',
  REVERSED: 'Ngược (REVERSED)',
  GENERAL: 'Chung (GENERAL)',
};

function getInitialSection(): AdminSection {
  const path = window.location.pathname.toLowerCase();
  if (path.endsWith('/results/tarot')) return 'results-tarot';
  if (path.endsWith('/results/omikuji')) return 'results-omikuji';
  if (path.endsWith('/results/lucky')) return 'results-lucky';
  if (path.endsWith('/results/numerology')) return 'results-numerology';
  if (path.endsWith('/results')) return 'results';
  if (path.endsWith('/omikuji')) return 'omikuji';
  if (path.endsWith('/lucky')) return 'lucky';
  if (path.endsWith('/numerology')) return 'numerology';
  if (path.endsWith('/types')) return 'types';
  return 'tarot';
}

interface AdminPopupModalProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}

const AdminPopupModal: React.FC<AdminPopupModalProps> = ({
  title,
  subtitle,
  onClose,
  children,
}) => {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-5 backdrop-blur-sm overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative my-auto flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border-2 border-[#E6BD72] bg-white shadow-[0_24px_80px_rgba(0,0,0,0.55)]"
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#E6BD72]/40 bg-gradient-to-r from-[#4A101D] via-[#6e1727] to-[#4A101D] px-5 py-3.5 text-[#FFF4E5]">
          <div>
            {subtitle && (
              <span className="block text-[10px] font-bold uppercase tracking-widest text-[#E6BD72]">
                {subtitle}
              </span>
            )}
            <h2 className="font-serif text-base sm:text-lg font-bold">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng popup"
            className="rounded-full border border-[#E6BD72]/50 bg-black/25 p-1.5 text-[#FFF4E5] hover:bg-white/15 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigateHome }) => {
  const [section, setSection] = useState<AdminSection>(getInitialSection);
  const [health, setHealth] = useState<PingResponse | null>(null);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [cardTypes, setCardTypes] = useState<ApiCardType[]>([]);
  const [allCards, setAllCards] = useState<ApiCard[]>([]);
  const [allResults, setAllResults] = useState<ApiCardResult[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [orientationFilter, setOrientationFilter] = useState('');
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    tarot: true,
    omikuji: true,
    lucky: true,
    numerology: true,
  });

  const [typeForm, setTypeForm] = useState<TypeFormState | null>(null);
  const [cardForm, setCardForm] = useState<CardFormState | null>(null);
  const [resultForm, setResultForm] = useState<ResultFormState | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const ping = await pingApi();
      setHealth(ping);
      setApiOnline(true);

      if (ping.database === 'unavailable') {
        setErrorMsg(
          'Backend LoopBack 4 đã kết nối nhưng PostgreSQL chưa chạy. Hãy bật PostgreSQL và chạy prisma db push + seed.'
        );
        return;
      }

      const [typesRes, cardsRes, resultsRes] = await Promise.all([
        cardTypesApi.list(),
        cardsApi.list({ includeResults: true, limit: 100 }),
        cardResultsApi.list({ limit: 100 }),
      ]);

      setCardTypes(typesRes.items);
      setAllCards(cardsRes.items);
      setAllResults(resultsRes.items);
    } catch (err) {
      setApiOnline(false);
      setErrorMsg(
        err instanceof Error
          ? `Không kết nối được backend API (${err.message}). Hãy chạy "cd backend && npm run dev".`
          : 'Không kết nối được backend API.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadAll();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadAll]);

  const switchSection = (next: AdminSection) => {
    setSection(next);
    setSearchQuery('');
    setOrientationFilter('');
    setTypeForm(null);
    setCardForm(null);
    setResultForm(null);
    const targetPath =
      next === 'tarot'
        ? '/admin'
        : next.startsWith('results-')
          ? `/admin/results/${next.replace('results-', '')}`
          : `/admin/${next}`;
    if (window.location.pathname !== targetPath) {
      window.history.replaceState(null, '', targetPath);
    }
  };

  const resultsByTypeCode = useMemo(() => {
    const map: Record<string, ApiCardResult[]> = {};
    allResults.forEach((r) => {
      const code = r.card?.cardType?.code ?? 'OTHER';
      if (!map[code]) map[code] = [];
      map[code].push(r);
    });
    return map;
  }, [allResults]);

  const isResultsView = section === 'results' || section.startsWith('results-');
  const activeResultTypeCode = RESULT_SECTION_TO_TYPE_CODE[section];

  const cardsByTypeCode = useMemo(() => {
    const map: Record<string, ApiCard[]> = {};
    allCards.forEach((c) => {
      const code = c.cardType?.code ?? 'OTHER';
      if (!map[code]) map[code] = [];
      map[code].push(c);
    });
    return map;
  }, [allCards]);

  const activeTypeCode = SECTION_TO_TYPE_CODE[section];

  const filteredCards = useMemo(() => {
    const base = activeTypeCode ? cardsByTypeCode[activeTypeCode] ?? [] : allCards;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.nameVi.toLowerCase().includes(q) ||
        (c.nameEn ?? '').toLowerCase().includes(q) ||
        String(c.number ?? '').includes(q)
    );
  }, [activeTypeCode, allCards, cardsByTypeCode, searchQuery]);

  const filteredTypes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return cardTypes;
    return cardTypes.filter(
      (ct) => ct.code.toLowerCase().includes(q) || ct.name.toLowerCase().includes(q)
    );
  }, [cardTypes, searchQuery]);

  const filteredResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allResults.filter((r) => {
      if (activeResultTypeCode && r.card?.cardType?.code !== activeResultTypeCode) {
        return false;
      }
      if (orientationFilter && r.orientation !== orientationFilter) return false;
      if (!q) return true;
      return (
        (r.title ?? '').toLowerCase().includes(q) ||
        (r.card?.code ?? '').toLowerCase().includes(q) ||
        (r.card?.nameVi ?? '').toLowerCase().includes(q) ||
        r.mirrorMood.toLowerCase().includes(q) ||
        r.closingAdvice.toLowerCase().includes(q)
      );
    });
  }, [activeResultTypeCode, allResults, orientationFilter, searchQuery]);

  const afterMutation = async (msg: string) => {
    notify(msg);
    await loadAll();
  };

  const openNewCardForm = (typeCode?: string) => {
    const matchedType = typeCode
      ? cardTypes.find((ct) => ct.code === typeCode)
      : cardTypes[0];
    setCardForm({
      cardTypeId: matchedType?.id ?? 0,
      code: typeCode === 'TAROT_MAJOR'
        ? 'TAROT-'
        : typeCode === 'OMIKUJI_STICK'
          ? 'OMIKUJI-'
          : typeCode === 'LUCKY_NUMBER'
            ? 'LUCKY-'
            : typeCode === 'NUMEROLOGY_NUMBER'
              ? 'NUM-'
              : '',
      number: '',
      numeral: '',
      nameVi: '',
      nameEn: '',
      archetype: '',
      element: '',
      imageUrl: '',
      accentColor: '#8F1E32',
      rank: '',
      kanjiRank: '',
      sortOrder: filteredCards.length + 1,
      isActive: true,
    });
  };

  const openEditResultForCard = (
    card: ApiCard,
    orientation: ResultOrientation,
    planCode: string = 'general'
  ) => {
    const existing =
      card.results?.find((r) => r.orientation === orientation && r.planCode === planCode) ??
      card.results?.find((r) => r.orientation === orientation);

    const cardTypeCode = card.cardType?.code ?? activeTypeCode ?? '';
    const defaultLocked =
      cardTypeCode === 'OMIKUJI_STICK' ? ['career', 'love', 'advice', 'deep'] : [];

    setResultForm({
      id: existing?.id,
      cardId: card.id,
      cardTypeCode,
      cardLabel: `${card.code} · ${card.nameVi}`,
      orientation,
      planCode: existing?.planCode ?? planCode,
      title: existing?.title ?? `${card.nameEn || card.nameVi}`,
      summary: existing?.summary ?? card.archetype ?? '',
      keywordsText: existing?.keywords.join(', ') ?? '',
      mirrorMood: existing?.mirrorMood ?? '',
      careerInsight: existing?.careerInsight ?? '',
      loveInsight: existing?.loveInsight ?? '',
      wealthInsight: existing?.wealthInsight ?? '',
      healthInsight: existing?.healthInsight ?? '',
      closingAdvice: existing?.closingAdvice ?? '',
      poemText: existing?.poem.join('\n') ?? '',
      lockedSections: existing?.lockedSections ?? defaultLocked,
      isFreePreview: existing?.isFreePreview ?? true,
      isActive: existing?.isActive ?? true,
    });
  };

  // ================= CRUD HANDLERS =================
  const handleSaveType = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!typeForm) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const payload = {
        code: typeForm.code.trim().toUpperCase(),
        name: typeForm.name.trim(),
        description: typeForm.description.trim() || undefined,
        sortOrder: Number(typeForm.sortOrder) || 0,
        isActive: typeForm.isActive,
      };
      if (typeForm.id) {
        await cardTypesApi.update(typeForm.id, {
          ...payload,
          description: typeForm.description.trim() || null,
        });
        setTypeForm(null);
        await afterMutation(`Đã cập nhật loại thẻ ${payload.code}.`);
      } else {
        await cardTypesApi.create(payload);
        setTypeForm(null);
        await afterMutation(`Đã tạo loại thẻ ${payload.code}.`);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi khi lưu loại thẻ.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteType = async (item: ApiCardType) => {
    if (!window.confirm(`Xóa loại thẻ "${item.name}" (${item.code})?`)) return;
    setErrorMsg(null);
    try {
      await cardTypesApi.remove(item.id);
      await afterMutation(`Đã xóa loại thẻ ${item.code}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể xóa loại thẻ.');
    }
  };

  const handleSaveCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardForm) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const parsedNum = cardForm.number.trim() === '' ? undefined : Number(cardForm.number);
      const payload = {
        cardTypeId: Number(cardForm.cardTypeId),
        code: cardForm.code.trim().toUpperCase(),
        number: parsedNum,
        numeral: cardForm.numeral.trim() || undefined,
        nameVi: cardForm.nameVi.trim(),
        nameEn: cardForm.nameEn.trim() || undefined,
        archetype: cardForm.archetype.trim() || undefined,
        element: cardForm.element.trim() || undefined,
        imageUrl: cardForm.imageUrl.trim() || undefined,
        accentColor: cardForm.accentColor.trim() || undefined,
        rank: cardForm.rank.trim() || undefined,
        kanjiRank: cardForm.kanjiRank.trim() || undefined,
        sortOrder: Number(cardForm.sortOrder) || 0,
        isActive: cardForm.isActive,
      };
      if (cardForm.id) {
        await cardsApi.update(cardForm.id, payload);
        setCardForm(null);
        await afterMutation(`Đã cập nhật thẻ ${payload.code}.`);
      } else {
        await cardsApi.create(payload);
        setCardForm(null);
        await afterMutation(`Đã tạo thẻ ${payload.code}.`);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi khi lưu thẻ.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCard = async (item: ApiCard) => {
    if (!window.confirm(`Xóa thẻ "${item.nameVi}" (${item.code}) và toàn bộ kết quả đi kèm?`)) return;
    setErrorMsg(null);
    try {
      await cardsApi.remove(item.id);
      await afterMutation(`Đã xóa thẻ ${item.code}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể xóa thẻ.');
    }
  };

  const handleSaveResult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resultForm) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const keywords = resultForm.keywordsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const poem = resultForm.poemText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        cardId: Number(resultForm.cardId),
        orientation: resultForm.orientation,
        planCode: resultForm.planCode.trim() || 'general',
        title: resultForm.title.trim() || undefined,
        summary: resultForm.summary.trim() || undefined,
        keywords,
        mirrorMood: resultForm.mirrorMood.trim(),
        careerInsight: resultForm.careerInsight.trim(),
        loveInsight: resultForm.loveInsight.trim(),
        wealthInsight: resultForm.wealthInsight.trim() || undefined,
        healthInsight: resultForm.healthInsight.trim() || undefined,
        closingAdvice: resultForm.closingAdvice.trim(),
        poem,
        lockedSections: resultForm.lockedSections,
        isFreePreview: resultForm.isFreePreview,
        isActive: resultForm.isActive,
      };

      if (resultForm.id) {
        await cardResultsApi.update(resultForm.id, payload);
        setResultForm(null);
        await afterMutation('Đã cập nhật kết quả thành công.');
      } else {
        await cardResultsApi.upsert(payload);
        setResultForm(null);
        await afterMutation('Đã lưu kết quả thành công.');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi khi lưu kết quả.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteResult = async (item: ApiCardResult) => {
    if (!window.confirm(`Xóa kết quả #${item.id}?`)) return;
    setErrorMsg(null);
    try {
      await cardResultsApi.remove(item.id);
      await afterMutation(`Đã xóa kết quả #${item.id}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể xóa kết quả.');
    }
  };

  const getFieldLabelsForType = (typeCode: string) => {
    if (typeCode === 'LUCKY_NUMBER') {
      return {
        title: 'Tên màu cát tường',
        mirrorMood: 'Thông điệp / Lời khuyên tổng quan *',
        careerInsight: 'Phương hướng tốt *',
        loveInsight: 'Vật phẩm hộ mệnh *',
        closingAdvice: 'Lời khuyên hôm nay *',
        keywords: 'Thẻ gợi ý / Ngũ hành (dấu phẩy)',
      };
    }
    if (typeCode === 'NUMEROLOGY_NUMBER') {
      return {
        title: 'Tên nguyên mẫu (Archetype)',
        mirrorMood: 'Tính cách & Nội tâm *',
        careerInsight: 'Con đường sự nghiệp *',
        loveInsight: 'Lời khuyên tình duyên *',
        closingAdvice: 'Tổng kết định hướng *',
        keywords: 'Màu hợp mệnh (cách nhau dấu phẩy)',
      };
    }
    return {
      title: 'Tiêu đề hiển thị',
      mirrorMood: 'Lớp 1: Tâm trạng & Năng lượng *',
      careerInsight: 'Lớp 2: Công việc & Định hướng *',
      loveInsight: 'Lớp 3: Tình cảm & Mối quan hệ *',
      closingAdvice: 'Lớp 4: Lời khuyên chốt hạ *',
      keywords: 'Từ khóa nổi bật (cách nhau dấu phẩy)',
    };
  };

  const currentLabels = resultForm ? getFieldLabelsForType(resultForm.cardTypeCode) : null;

  return (
    <div className="min-h-screen bg-[#fbf4e7] text-[#3d1a15]">
      {/* Clean Minimal Admin Header */}
      <header className="sticky top-0 z-30 w-full border-b border-[#E6BD72]/40 bg-gradient-to-r from-[#4A101D] via-[#6e1727] to-[#4A101D] px-4 py-3 sm:px-6 lg:px-8 text-[#FFF4E5] shadow-md">
        <div className="flex w-full items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <h1 className="font-serif text-base sm:text-lg font-bold tracking-wide">
              Quản trị nội dung
            </h1>
            <span
              title={
                !apiOnline
                  ? 'Backend API chưa phản hồi'
                  : health?.database === 'connected'
                    ? 'Đã kết nối API & PostgreSQL'
                    : 'API hoạt động · PostgreSQL chưa bật'
              }
              className={`h-2.5 w-2.5 rounded-full ${
                !apiOnline
                  ? 'bg-red-400'
                  : health?.database === 'connected'
                    ? 'bg-emerald-400'
                    : 'bg-amber-400'
              }`}
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadAll()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E6BD72]/50 bg-white/10 px-3 py-1.5 text-xs font-semibold text-[#FFF4E5] hover:bg-white/20 disabled:opacity-50 transition"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Làm mới</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (onNavigateHome) onNavigateHome();
                else window.location.href = '/';
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E6BD72]/70 bg-[#E6BD72] px-3.5 py-1.5 text-xs font-extrabold text-[#4A101D] hover:brightness-105 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Trang chủ</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex w-full flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        {/* Cleanly Divided Sidebar with Sub-menus */}
        <aside className="w-full shrink-0 lg:w-72 space-y-4">
          <div className="rounded-2xl border border-[#d8b48a] bg-white p-3 shadow-sm space-y-2">
            <p className="px-2 text-[10px] font-extrabold uppercase tracking-widest text-[#8F1E32]">
              Quản lý theo phân hệ
            </p>
            {DOMAIN_MENU_GROUPS.map((grp) => {
              const Icon = grp.icon;
              const isOpen = expandedGroups[grp.id] ?? true;
              const isGroupActive =
                section === grp.cardsSection || section === grp.resultsSection;
              const cardsCount = cardsByTypeCode[grp.typeCode]?.length ?? 0;
              const resultsCount = resultsByTypeCode[grp.typeCode]?.length ?? 0;

              return (
                <div key={grp.id} className="rounded-xl border border-[#f0e4ce] bg-[#fffcf7]">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedGroups((prev) => ({ ...prev, [grp.id]: !isOpen }))
                    }
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-bold transition ${
                      isGroupActive ? 'text-[#8F1E32]' : 'text-[#4A101D]'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="h-4 w-4 text-[#8F1E32]" />
                      <span>{grp.label}</span>
                    </span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 text-[#8F1E32] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="space-y-1 border-t border-[#f0e4ce] px-2 py-2">
                      <button
                        type="button"
                        onClick={() => switchSection(grp.cardsSection)}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                          section === grp.cardsSection
                            ? 'bg-gradient-to-r from-[#781218] to-[#4A101D] text-[#FFF4E5] shadow-sm'
                            : 'text-[#553630] hover:bg-[#fbf4e7]'
                        }`}
                      >
                        <span>{grp.cardsLabel}</span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                            section === grp.cardsSection
                              ? 'bg-[#E6BD72] text-[#4A101D]'
                              : 'bg-[#f6ebd7] text-[#8F1E32]'
                          }`}
                        >
                          {cardsCount}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => switchSection(grp.resultsSection)}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                          section === grp.resultsSection
                            ? 'bg-gradient-to-r from-[#781218] to-[#4A101D] text-[#FFF4E5] shadow-sm'
                            : 'text-[#553630] hover:bg-[#fbf4e7]'
                        }`}
                      >
                        <span>{grp.resultsLabel}</span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                            section === grp.resultsSection
                              ? 'bg-[#E6BD72] text-[#4A101D]'
                              : 'bg-[#f6ebd7] text-[#8F1E32]'
                          }`}
                        >
                          {resultsCount}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl border border-[#d8b48a] bg-white p-3 shadow-sm space-y-1">
            <p className="px-2 pb-1 text-[10px] font-extrabold uppercase tracking-widest text-[#8F1E32]">
              Tổng hợp &amp; Phân loại
            </p>
            {SYSTEM_SECTIONS.map((item) => {
              const Icon = item.icon;
              const active = section === item.key;
              const count = item.key === 'types' ? cardTypes.length : allResults.length;

              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => switchSection(item.key)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition ${
                    active
                      ? 'bg-gradient-to-r from-[#781218] to-[#4A101D] text-[#FFF4E5] shadow-sm'
                      : 'text-[#4A101D] hover:bg-[#fbf4e7]'
                  }`}
                >
                  <span className="flex items-center gap-2 text-xs font-bold">
                    <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#E6BD72]' : 'text-[#8F1E32]'}`} />
                    <span>{item.label}</span>
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active ? 'bg-[#E6BD72] text-[#4A101D]' : 'bg-[#fbf4e7] text-[#8F1E32]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 space-y-5">
          {/* Quick KPI Overview */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Bài Tarot', value: cardsByTypeCode['TAROT_MAJOR']?.length ?? 0, tab: 'tarot' as AdminSection },
              { label: 'Quẻ Số Omikuji', value: cardsByTypeCode['OMIKUJI_STICK']?.length ?? 0, tab: 'omikuji' as AdminSection },
              { label: 'Số May Mắn', value: cardsByTypeCode['LUCKY_NUMBER']?.length ?? 0, tab: 'lucky' as AdminSection },
              { label: 'Tổng Kết Quả', value: allResults.length, tab: 'results' as AdminSection },
            ].map((stat) => (
              <button
                key={stat.label}
                type="button"
                onClick={() => switchSection(stat.tab)}
                className="rounded-2xl border border-[#d8b48a] bg-white p-3.5 text-left shadow-sm hover:border-[#8F1E32] transition"
              >
                <span className="block text-[11px] font-semibold text-[#7c5c55]">{stat.label}</span>
                <span className="mt-1 block font-serif text-2xl font-black text-[#4A101D]">
                  {stat.value}
                </span>
              </button>
            ))}
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-400 bg-amber-50 px-4 py-3 text-xs text-amber-950 shadow-sm">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div className="flex-1">{errorMsg}</div>
              <button type="button" onClick={() => setErrorMsg(null)}>
                <X className="h-3.5 w-3.5 text-amber-700" />
              </button>
            </div>
          )}

          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <div className="relative min-w-[210px] flex-1 max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8F1E32]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm nhanh theo tên, mã, nội dung..."
                  className="w-full rounded-xl border border-[#d8b48a] bg-white py-2 pl-9 pr-3 text-xs sm:text-sm focus:border-[#8F1E32] focus:outline-none"
                />
              </div>

              {isResultsView && (
                <select
                  value={orientationFilter}
                  onChange={(e) => setOrientationFilter(e.target.value)}
                  className="rounded-xl border border-[#d8b48a] bg-white px-3 py-2 text-xs font-semibold"
                >
                  <option value="">Tất cả chiều</option>
                  <option value="UPRIGHT">UPRIGHT (Xuôi)</option>
                  <option value="REVERSED">REVERSED (Ngược)</option>
                  <option value="GENERAL">GENERAL (Chung)</option>
                </select>
              )}
            </div>

            {isResultsView && (
              <button
                type="button"
                onClick={() => {
                  const pool = activeResultTypeCode
                    ? cardsByTypeCode[activeResultTypeCode] ?? []
                    : allCards;
                  const first = pool[0];
                  if (!first) return;
                  openEditResultForCard(
                    first,
                    activeResultTypeCode === 'TAROT_MAJOR' ? 'UPRIGHT' : 'GENERAL',
                    activeResultTypeCode === 'OMIKUJI_STICK' ? 'mini' : 'general'
                  );
                }}
                disabled={allCards.length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#8F1E32] to-[#4A101D] px-4 py-2 text-xs font-bold text-[#FFF4E5] shadow hover:brightness-110 disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5 text-[#E6BD72]" />
                <span>Thêm / Upsert kết quả</span>
              </button>
            )}

            {section === 'types' && (
              <button
                type="button"
                onClick={() =>
                  setTypeForm({
                    code: '',
                    name: '',
                    description: '',
                    sortOrder: cardTypes.length + 1,
                    isActive: true,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#8F1E32] to-[#4A101D] px-4 py-2 text-xs font-bold text-[#FFF4E5] shadow hover:brightness-110"
              >
                <Plus className="h-3.5 w-3.5 text-[#E6BD72]" />
                <span>Thêm loại thẻ</span>
              </button>
            )}

            {activeTypeCode && (
              <button
                type="button"
                onClick={() => openNewCardForm(activeTypeCode)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#8F1E32] to-[#4A101D] px-4 py-2 text-xs font-bold text-[#FFF4E5] shadow hover:brightness-110"
              >
                <Plus className="h-3.5 w-3.5 text-[#E6BD72]" />
                <span>
                  {section === 'tarot'
                    ? 'Thêm lá Tarot'
                    : section === 'omikuji'
                      ? 'Thêm Quẻ số'
                      : section === 'lucky'
                        ? 'Thêm Số may mắn'
                        : 'Thêm Số thần số'}
                </span>
              </button>
            )}
          </div>

          {/* ================= DOMAIN-SPECIFIC VIEWS ================= */}
          {activeTypeCode && (
            <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {filteredCards.map((c) => {
                const upright = c.results?.find((r) => r.orientation === 'UPRIGHT');
                const reversed = c.results?.find((r) => r.orientation === 'REVERSED');
                const general = c.results?.[0];

                return (
                  <div
                    key={c.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#d8b48a] bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-start gap-3.5">
                      {section === 'tarot' && c.imageUrl && (
                        <img
                          src={c.imageUrl}
                          alt={c.nameVi}
                          className="h-24 w-16 shrink-0 rounded-lg border border-[#E6BD72] object-contain bg-[#f4efe3] p-0.5"
                        />
                      )}

                      {section === 'lucky' && (
                        <div
                          className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-[#E6BD72] font-serif text-2xl font-black text-[#FFF4E5] shadow-inner"
                          style={{ backgroundColor: c.accentColor || '#8F1E32' }}
                        >
                          {c.number ?? c.id}
                        </div>
                      )}

                      {section === 'numerology' && (
                        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#8F1E32] to-[#4A101D] font-serif text-2xl font-black text-[#E6BD72]">
                          {c.number ?? c.id}
                        </div>
                      )}

                      {section === 'omikuji' && (
                        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-[#E6BD72] bg-[#4A101D] text-center text-[#E6BD72]">
                          <span className="font-jp text-xl font-bold leading-none">
                            {c.kanjiRank || '吉'}
                          </span>
                          <span className="text-[9px] font-bold text-[#FFF4E5]">
                            #{c.number ?? c.id}
                          </span>
                        </div>
                      )}

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded bg-[#fbf4e7] px-2 py-0.5 font-mono text-[10px] font-bold text-[#8F1E32]">
                            {c.code}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              c.isActive
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-stone-100 text-stone-500'
                            }`}
                          >
                            {c.isActive ? 'Đang bật' : 'Đã ẩn'}
                          </span>
                        </div>

                        <h3 className="font-serif text-sm sm:text-base font-bold text-[#4A101D] truncate">
                          {c.numeral ? `${c.numeral} · ` : ''}
                          {c.nameVi}
                        </h3>
                        {c.nameEn && (
                          <p className="text-[11px] font-semibold text-[#8F1E32]">{c.nameEn}</p>
                        )}
                        {c.element && (
                          <p className="text-[11px] text-[#6f4a43]">Ngũ hành: {c.element}</p>
                        )}
                        {general && (
                          <p className="text-xs text-[#553630] line-clamp-2 pt-0.5">
                            {general.summary || general.mirrorMood}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#f0e4ce] pt-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {section === 'tarot' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditResultForCard(c, 'UPRIGHT', 'general')}
                              className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                                upright
                                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                                  : 'border-amber-300 bg-amber-50 text-amber-800'
                              }`}
                            >
                              {upright ? '✓ Sửa Xuôi' : '+ Thêm Xuôi'}
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditResultForCard(c, 'REVERSED', 'general')}
                              className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                                reversed
                                  ? 'border-[#d8b48a] bg-[#fbf4e7] text-[#4A101D] hover:bg-[#f4e5c8]'
                                  : 'border-amber-300 bg-amber-50 text-amber-800'
                              }`}
                            >
                              {reversed ? '✓ Sửa Ngược' : '+ Thêm Ngược'}
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              openEditResultForCard(
                                c,
                                'GENERAL',
                                general?.planCode ?? (section === 'omikuji' ? 'mini' : 'general')
                              )
                            }
                            className="rounded-lg border border-[#E6BD72] bg-[#fbf4e7] px-2.5 py-1 text-[11px] font-bold text-[#4A101D] hover:bg-[#f4e5c8]"
                          >
                            {general ? '✓ Sửa nội dung kết quả' : '+ Thêm kết quả'}
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            setCardForm({
                              id: c.id,
                              cardTypeId: c.cardTypeId,
                              code: c.code,
                              number: c.number !== null && c.number !== undefined ? String(c.number) : '',
                              numeral: c.numeral ?? '',
                              nameVi: c.nameVi,
                              nameEn: c.nameEn ?? '',
                              archetype: c.archetype ?? '',
                              element: c.element ?? '',
                              imageUrl: c.imageUrl ?? '',
                              accentColor: c.accentColor ?? '#8F1E32',
                              rank: c.rank ?? '',
                              kanjiRank: c.kanjiRank ?? '',
                              sortOrder: c.sortOrder,
                              isActive: c.isActive,
                            })
                          }
                          className="rounded-lg border border-[#d8b48a] p-1.5 text-[#4A101D] hover:bg-[#fbf4e7]"
                          title="Sửa thẻ"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteCard(c)}
                          className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                          title="Xóa thẻ"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {!loading && filteredCards.length === 0 && (
                <p className="col-span-full py-10 text-center text-xs text-[#7c5c55]">
                  Chưa có dữ liệu trong phân hệ này.
                </p>
              )}
            </div>
          )}

          {/* ================= CARD TYPES VIEW ================= */}
          {section === 'types' && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {filteredTypes.map((ct) => (
                  <div
                    key={ct.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#d8b48a] bg-white p-4 shadow-sm"
                  >
                    <div>
                      <span className="rounded-md border border-[#E6BD72]/60 bg-[#fbf4e7] px-2 py-0.5 font-mono text-[11px] font-bold text-[#8F1E32]">
                        {ct.code}
                      </span>
                      <h3 className="mt-2 font-serif text-base font-bold text-[#4A101D]">{ct.name}</h3>
                      {ct.description && (
                        <p className="mt-1 text-xs text-[#6f4a43]">{ct.description}</p>
                      )}
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-[#f0e4ce] pt-2.5 text-xs">
                      <span className="font-semibold text-[#8F1E32]">
                        {ct._count?.cards ?? 0} thẻ
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setTypeForm({
                              id: ct.id,
                              code: ct.code,
                              name: ct.name,
                              description: ct.description ?? '',
                              sortOrder: ct.sortOrder,
                              isActive: ct.isActive,
                            })
                          }
                          className="rounded-lg border border-[#d8b48a] p-1.5 text-[#4A101D]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteType(ct)}
                          className="rounded-lg border border-red-200 p-1.5 text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= RESULTS SUB-MENU / ALL RESULTS VIEW ================= */}
          {isResultsView && (
            <div className="space-y-4">
              {section === 'results' && (
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { key: 'results', label: 'Tất cả' },
                      { key: 'results-tarot', label: 'Bài Tarot' },
                      { key: 'results-omikuji', label: 'Quẻ Số Omikuji' },
                      { key: 'results-lucky', label: 'Số May Mắn' },
                      { key: 'results-numerology', label: 'Thần Số Học' },
                    ] as const
                  ).map((pill) => (
                    <button
                      key={pill.key}
                      type="button"
                      onClick={() => switchSection(pill.key)}
                      className="rounded-full border border-[#d8b48a] bg-white px-3 py-1 text-xs font-bold text-[#4A101D] hover:bg-[#fbf4e7]"
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="grid gap-3.5 md:grid-cols-2 2xl:grid-cols-3">
                {filteredResults.map((r) => (
                  <div
                    key={r.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#d8b48a] bg-white p-4 shadow-sm"
                  >
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-md bg-[#4A101D] px-2 py-0.5 font-mono text-[11px] font-bold text-[#E6BD72]">
                            {r.card?.code ?? `CARD #${r.cardId}`}
                          </span>
                          <span className="rounded-full border border-[#d8b48a] bg-[#fbf4e7] px-2 py-0.5 text-[10px] font-bold text-[#8F1E32]">
                            {ORIENTATION_LABELS[r.orientation]} · {r.planCode}
                          </span>
                          {(r.lockedSections?.length ?? 0) > 0 && (
                            <span className="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                              Khóa {r.lockedSections!.length} mục
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setResultForm({
                                id: r.id,
                                cardId: r.cardId,
                                cardTypeCode: r.card?.cardType?.code ?? '',
                                cardLabel: `${r.card?.code ?? ''} · ${r.card?.nameVi ?? ''}`,
                                orientation: r.orientation,
                                planCode: r.planCode,
                                title: r.title ?? '',
                                summary: r.summary ?? '',
                                keywordsText: r.keywords.join(', '),
                                mirrorMood: r.mirrorMood,
                                careerInsight: r.careerInsight,
                                loveInsight: r.loveInsight,
                                wealthInsight: r.wealthInsight ?? '',
                                healthInsight: r.healthInsight ?? '',
                                closingAdvice: r.closingAdvice,
                                poemText: r.poem.join('\n'),
                                lockedSections: r.lockedSections ?? [],
                                isFreePreview: r.isFreePreview,
                                isActive: r.isActive,
                              })
                            }
                            className="rounded-lg border border-[#d8b48a] p-1.5 text-[#4A101D] hover:bg-[#fbf4e7]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteResult(r)}
                            className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <h3 className="mt-2 font-serif text-sm font-bold text-[#4A101D]">
                        {r.title || r.card?.nameVi}
                      </h3>

                      <div className="mt-2 space-y-1.5 text-xs text-[#553630]">
                        <p className="line-clamp-2">
                          <strong className="text-[#4A101D]">Nội dung:</strong> {r.mirrorMood}
                        </p>
                        <p className="line-clamp-2">
                          <strong className="text-[#4A101D]">Lời khuyên:</strong> {r.closingAdvice}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                {!loading && filteredResults.length === 0 && (
                  <p className="col-span-full py-10 text-center text-xs text-[#7c5c55]">
                    Chưa có kết quả nào trong mục này.
                  </p>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ================= POPUP MODAL: CARD TYPE CREATE / EDIT ================= */}
      {typeForm && (
        <AdminPopupModal
          title={typeForm.id ? `Chỉnh sửa loại thẻ #${typeForm.id}` : 'Tạo loại thẻ mới'}
          subtitle="Quản lý loại thẻ"
          onClose={() => setTypeForm(null)}
        >
          <form onSubmit={(e) => void handleSaveType(e)} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-[11px] font-bold">Mã (code) *</label>
                <input
                  required
                  value={typeForm.code}
                  onChange={(e) => setTypeForm({ ...typeForm, code: e.target.value })}
                  placeholder="VD: TAROT_MAJOR"
                  className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs uppercase"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-bold">Tên loại thẻ *</label>
                <input
                  required
                  value={typeForm.name}
                  onChange={(e) => setTypeForm({ ...typeForm, name: e.target.value })}
                  placeholder="VD: Bài Tarot Major Arcana"
                  className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold">Thứ tự</label>
                <input
                  type="number"
                  value={typeForm.sortOrder}
                  onChange={(e) => setTypeForm({ ...typeForm, sortOrder: Number(e.target.value) })}
                  className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold">Mô tả</label>
              <textarea
                rows={2}
                value={typeForm.description}
                onChange={(e) => setTypeForm({ ...typeForm, description: e.target.value })}
                className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f0e4ce] pt-3">
              <label className="inline-flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={typeForm.isActive}
                  onChange={(e) => setTypeForm({ ...typeForm, isActive: e.target.checked })}
                />
                Đang kích hoạt
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTypeForm(null)}
                  className="rounded-xl border border-[#d8b48a] px-4 py-2 text-xs font-bold text-[#4A101D] hover:bg-[#fbf4e7]"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4A101D] px-5 py-2 text-xs font-bold text-[#FFF4E5] hover:bg-[#6e1727] disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5 text-[#E6BD72]" />
                  <span>{saving ? 'Đang lưu...' : 'Lưu loại thẻ'}</span>
                </button>
              </div>
            </div>
          </form>
        </AdminPopupModal>
      )}

      {/* ================= POPUP MODAL: CARD CREATE / EDIT ================= */}
      {cardForm && (
        <AdminPopupModal
          title={cardForm.id ? `Chỉnh sửa thẻ #${cardForm.id}` : 'Tạo thẻ mới'}
          subtitle="Quản lý thẻ"
          onClose={() => setCardForm(null)}
        >
          <form onSubmit={(e) => void handleSaveCard(e)} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold">Loại thẻ *</label>
                <select
                  required
                  value={cardForm.cardTypeId}
                  onChange={(e) =>
                    setCardForm({ ...cardForm, cardTypeId: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs"
                >
                  {cardTypes.map((ct) => (
                    <option key={ct.id} value={ct.id}>
                      {ct.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold">Mã thẻ *</label>
                <input
                  required
                  value={cardForm.code}
                  onChange={(e) => setCardForm({ ...cardForm, code: e.target.value })}
                  className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs uppercase"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold">
                  {section === 'lucky' ? 'Tên màu cát tường *' : 'Tên tiếng Việt *'}
                </label>
                <input
                  required
                  value={cardForm.nameVi}
                  onChange={(e) => setCardForm({ ...cardForm, nameVi: e.target.value })}
                  className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold">Con số (0..99)</label>
                <input
                  type="number"
                  value={cardForm.number}
                  onChange={(e) => setCardForm({ ...cardForm, number: e.target.value })}
                  className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold">Tên tiếng Anh / Phụ</label>
                <input
                  value={cardForm.nameEn}
                  onChange={(e) => setCardForm({ ...cardForm, nameEn: e.target.value })}
                  className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold">Ký hiệu (La Mã / Số quẻ)</label>
                <input
                  value={cardForm.numeral}
                  onChange={(e) => setCardForm({ ...cardForm, numeral: e.target.value })}
                  className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold">Ngũ hành / Nguyên tố</label>
                <input
                  value={cardForm.element}
                  onChange={(e) => setCardForm({ ...cardForm, element: e.target.value })}
                  className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold">URL Hình ảnh</label>
                <input
                  value={cardForm.imageUrl}
                  onChange={(e) => setCardForm({ ...cardForm, imageUrl: e.target.value })}
                  className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold">
                  {section === 'lucky' ? 'Vật phẩm hộ mệnh' : 'Hạng quẻ (Đại Cát...)'}
                </label>
                <input
                  value={cardForm.rank}
                  onChange={(e) => setCardForm({ ...cardForm, rank: e.target.value })}
                  className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-bold">
                  {section === 'lucky' ? 'Phương hướng mặc định' : 'Chủ đề / Nguyên mẫu'}
                </label>
                <input
                  value={cardForm.archetype}
                  onChange={(e) => setCardForm({ ...cardForm, archetype: e.target.value })}
                  className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold">Kanji Hạng (大吉...)</label>
                <input
                  value={cardForm.kanjiRank}
                  onChange={(e) => setCardForm({ ...cardForm, kanjiRank: e.target.value })}
                  className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f0e4ce] pt-3">
              <div className="flex items-center gap-4 text-xs font-semibold">
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={cardForm.isActive}
                    onChange={(e) => setCardForm({ ...cardForm, isActive: e.target.checked })}
                  />
                  Hiển thị
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <span>Màu HEX:</span>
                  <input
                    type="color"
                    value={cardForm.accentColor || '#8F1E32'}
                    onChange={(e) => setCardForm({ ...cardForm, accentColor: e.target.value })}
                    className="h-6 w-8 rounded border border-[#d8b48a]"
                  />
                </label>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCardForm(null)}
                  className="rounded-xl border border-[#d8b48a] px-4 py-2 text-xs font-bold text-[#4A101D] hover:bg-[#fbf4e7]"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4A101D] px-5 py-2 text-xs font-bold text-[#FFF4E5] hover:bg-[#6e1727] disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5 text-[#E6BD72]" />
                  <span>{saving ? 'Đang lưu...' : 'Lưu thẻ'}</span>
                </button>
              </div>
            </div>
          </form>
        </AdminPopupModal>
      )}

      {/* ================= POPUP MODAL: CARD RESULT CREATE / EDIT ================= */}
      {resultForm && currentLabels && (
        <AdminPopupModal
          title={`${resultForm.cardLabel} · ${ORIENTATION_LABELS[resultForm.orientation]}`}
          subtitle="Chỉnh sửa nội dung kết quả"
          onClose={() => setResultForm(null)}
        >
          <form onSubmit={(e) => void handleSaveResult(e)} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              {!resultForm.id && (
                <div className="sm:col-span-4">
                  <label className="mb-1 block text-[11px] font-bold">Chọn thẻ áp dụng *</label>
                  <select
                    value={resultForm.cardId}
                    onChange={(e) => {
                      const nextId = Number(e.target.value);
                      const picked = allCards.find((c) => c.id === nextId);
                      if (picked) {
                        setResultForm({
                          ...resultForm,
                          cardId: picked.id,
                          cardTypeCode: picked.cardType?.code ?? resultForm.cardTypeCode,
                          cardLabel: `${picked.code} · ${picked.nameVi}`,
                        });
                      }
                    }}
                    className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs font-semibold"
                  >
                    {(activeResultTypeCode
                      ? cardsByTypeCode[activeResultTypeCode] ?? allCards
                      : allCards
                    ).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} · {c.nameVi} ({c.cardType?.name ?? ''})
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="mb-1 block text-[11px] font-bold">Chiều bài</label>
                <select
                  value={resultForm.orientation}
                  onChange={(e) =>
                    setResultForm({
                      ...resultForm,
                      orientation: e.target.value as ResultOrientation,
                    })
                  }
                  className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs"
                >
                  <option value="UPRIGHT">UPRIGHT (Xuôi)</option>
                  <option value="REVERSED">REVERSED (Ngược)</option>
                  <option value="GENERAL">GENERAL (Chung)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold">Gói (planCode)</label>
                <input
                  value={resultForm.planCode}
                  onChange={(e) => setResultForm({ ...resultForm, planCode: e.target.value })}
                  className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-bold">{currentLabels.title}</label>
                <input
                  value={resultForm.title}
                  onChange={(e) => setResultForm({ ...resultForm, title: e.target.value })}
                  className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-bold">{currentLabels.mirrorMood}</label>
                <textarea
                  required
                  rows={3}
                  value={resultForm.mirrorMood}
                  onChange={(e) => setResultForm({ ...resultForm, mirrorMood: e.target.value })}
                  className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold">{currentLabels.careerInsight}</label>
                <textarea
                  required
                  rows={3}
                  value={resultForm.careerInsight}
                  onChange={(e) => setResultForm({ ...resultForm, careerInsight: e.target.value })}
                  className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold">{currentLabels.loveInsight}</label>
                <textarea
                  required
                  rows={3}
                  value={resultForm.loveInsight}
                  onChange={(e) => setResultForm({ ...resultForm, loveInsight: e.target.value })}
                  className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold">{currentLabels.closingAdvice}</label>
                <textarea
                  required
                  rows={3}
                  value={resultForm.closingAdvice}
                  onChange={(e) => setResultForm({ ...resultForm, closingAdvice: e.target.value })}
                  className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold">{currentLabels.keywords}</label>
                <input
                  value={resultForm.keywordsText}
                  onChange={(e) => setResultForm({ ...resultForm, keywordsText: e.target.value })}
                  className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold">
                  Thơ quẻ / Ghi chú (mỗi câu 1 dòng)
                </label>
                <textarea
                  rows={2}
                  value={resultForm.poemText}
                  onChange={(e) => setResultForm({ ...resultForm, poemText: e.target.value })}
                  className="w-full rounded-lg border border-[#d8b48a] px-3 py-2 text-xs"
                />
              </div>
            </div>

            {/* Lock Sections Configuration for Donate Paywall */}
            <div className="rounded-xl border border-[#e3c699] bg-[#fffaf0] p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#4A101D]">
                  Khóa các mục chờ Donate (người dùng phải gieo duyên mới mở đọc được hết)
                </span>
                <div className="flex items-center gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() =>
                      setResultForm({
                        ...resultForm,
                        lockedSections: ['career', 'love', 'advice', 'deep'],
                      })
                    }
                    className="font-bold text-[#8F1E32] hover:underline"
                  >
                    Mặc định (khóa mục 02–05)
                  </button>
                  <span className="text-[#d8b48a]">|</span>
                  <button
                    type="button"
                    onClick={() => setResultForm({ ...resultForm, lockedSections: [] })}
                    className="font-semibold text-[#6f4a43] hover:underline"
                  >
                    Mở hết
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 pt-1">
                {LOCKABLE_SECTIONS_OPTIONS.map((opt) => {
                  const checked = resultForm.lockedSections.includes(opt.key);
                  return (
                    <label
                      key={opt.key}
                      className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer transition ${
                        checked
                          ? 'border-[#8F1E32] bg-[#8F1E32]/10 text-[#4A101D]'
                          : 'border-[#e3c699] bg-white text-[#6f4a43]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          const next = e.target.checked
                            ? [...resultForm.lockedSections, opt.key]
                            : resultForm.lockedSections.filter((k) => k !== opt.key);
                          setResultForm({ ...resultForm, lockedSections: next });
                        }}
                      />
                      <span>{opt.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f0e4ce] pt-3">
              <div className="flex items-center gap-4 text-xs font-semibold">
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={resultForm.isFreePreview}
                    onChange={(e) =>
                      setResultForm({ ...resultForm, isFreePreview: e.target.checked })
                    }
                  />
                  Xem miễn phí
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={resultForm.isActive}
                    onChange={(e) => setResultForm({ ...resultForm, isActive: e.target.checked })}
                  />
                  Kích hoạt
                </label>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setResultForm(null)}
                  className="rounded-xl border border-[#d8b48a] px-4 py-2 text-xs font-bold text-[#4A101D] hover:bg-[#fbf4e7]"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4A101D] px-5 py-2 text-xs font-bold text-[#FFF4E5] hover:bg-[#6e1727] disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5 text-[#E6BD72]" />
                  <span>{saving ? 'Đang lưu...' : 'Lưu kết quả vào DB'}</span>
                </button>
              </div>
            </div>
          </form>
        </AdminPopupModal>
      )}

      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm">
          <div className="flex items-center gap-2 rounded-xl border border-[#E6BD72] bg-[#4A101D] px-4 py-2.5 text-xs font-semibold text-[#FFF4E5] shadow-xl">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#E6BD72]" />
            <span>{toastMsg}</span>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminDashboard;
