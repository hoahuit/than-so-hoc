import {
  MAJOR_ARCANA,
  THREE_CARD_POSITIONS,
  type TarotCard,
  type DrawnTarotCard,
} from '../data/tarotData';
import {
  OMIKUJI_DATABASE,
  type FortuneLockSection,
  type FortuneRank,
  type KanjiRank,
  type OmikujiFortune,
  type PlanType,
} from '../data/omikujiData';
import {
  getDailyFortune,
  calculateNumerology,
  type DailyFortuneInfo,
  type NumerologyProfile,
} from '../data/numerologyData';

export type ResultOrientation = 'UPRIGHT' | 'REVERSED' | 'GENERAL';

export interface ApiCardType {
  id: number;
  code: string;
  name: string;
  description?: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  _count?: {
    cards: number;
  };
  cards?: ApiCard[];
}

export interface ApiCard {
  id: number;
  cardTypeId: number;
  code: string;
  number?: number | null;
  numeral?: string | null;
  nameEn?: string | null;
  nameVi: string;
  archetype?: string | null;
  element?: string | null;
  imageUrl?: string | null;
  accentColor?: string | null;
  rank?: string | null;
  kanjiRank?: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  cardType?: Pick<ApiCardType, 'id' | 'code' | 'name'>;
  results?: ApiCardResult[];
  _count?: {
    results: number;
  };
}

export interface ApiCardResult {
  id: number;
  cardId: number;
  orientation: ResultOrientation;
  planCode: string;
  title?: string | null;
  summary?: string | null;
  keywords: string[];
  mirrorMood: string;
  careerInsight: string;
  loveInsight: string;
  wealthInsight?: string | null;
  healthInsight?: string | null;
  closingAdvice: string;
  poem: string[];
  scores?: Record<string, number> | null;
  deepUnlock?: Record<string, unknown> | null;
  lockedSections?: string[];
  isFreePreview: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  card?: Pick<ApiCard, 'id' | 'code' | 'nameVi' | 'nameEn' | 'numeral' | 'cardType'>;
}

export interface PaginatedResponse<T> {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  items: T[];
}

export interface CardTypeListResponse {
  total: number;
  items: ApiCardType[];
}

export interface PingResponse {
  greeting: string;
  date: string;
  database: 'connected' | 'unavailable';
}

export interface CreateCardTypeInput {
  code: string;
  name: string;
  description?: string;
  isActive?: boolean;
  sortOrder?: number;
}

export interface UpdateCardTypeInput {
  code?: string;
  name?: string;
  description?: string | null;
  isActive?: boolean;
  sortOrder?: number;
}

export interface CreateCardInput {
  cardTypeId: number;
  code: string;
  number?: number;
  numeral?: string;
  nameEn?: string;
  nameVi: string;
  archetype?: string;
  element?: string;
  imageUrl?: string;
  accentColor?: string;
  rank?: string;
  kanjiRank?: string;
  isActive?: boolean;
  sortOrder?: number;
}

export type UpdateCardInput = Partial<CreateCardInput>;

export interface CreateCardResultInput {
  cardId: number;
  orientation?: ResultOrientation;
  planCode?: string;
  title?: string;
  summary?: string;
  keywords?: string[];
  mirrorMood: string;
  careerInsight: string;
  loveInsight: string;
  wealthInsight?: string;
  healthInsight?: string;
  closingAdvice: string;
  poem?: string[];
  scores?: Record<string, number>;
  deepUnlock?: Record<string, unknown>;
  lockedSections?: string[];
  isFreePreview?: boolean;
  isActive?: boolean;
}

export type UpdateCardResultInput = Partial<CreateCardResultInput>;

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA === 'true';

function shufflePool<T>(items: readonly T[]): T[] {
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

function buildUrl(
  path: string,
  query?: Record<string, string | number | boolean | undefined>
): string {
  const params = new URLSearchParams();
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        params.set(key, String(value));
      }
    });
  }
  const qs = params.toString();
  return `${API_BASE_URL}${path}${qs ? `?${qs}` : ''}`;
}

async function requestJson<T>(
  path: string,
  options?: RequestInit & {
    query?: Record<string, string | number | boolean | undefined>;
    timeoutMs?: number;
  }
): Promise<T> {
  const { query, timeoutMs = 6000, headers, ...rest } = options ?? {};
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(buildUrl(path, query), {
      ...rest,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
    });

    if (res.status === 204) {
      return undefined as T;
    }

    const text = await res.text();
    const data = text ? JSON.parse(text) : null;

    if (!res.ok) {
      const msg =
        data?.error?.message ||
        data?.message ||
        `Yêu cầu API thất bại (${res.status} ${res.statusText})`;
      throw new Error(msg);
    }

    return data as T;
  } finally {
    window.clearTimeout(timer);
  }
}

export const pingApi = () => requestJson<PingResponse>('/ping', { timeoutMs: 3000 });

export const cardTypesApi = {
  list: (params?: { search?: string; isActive?: boolean }) =>
    requestJson<CardTypeListResponse>('/api/card-types', { query: params }),
  getById: (id: number) => requestJson<ApiCardType>(`/api/card-types/${id}`),
  create: (payload: CreateCardTypeInput) =>
    requestJson<ApiCardType>('/api/card-types', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: number, payload: UpdateCardTypeInput) =>
    requestJson<ApiCardType>(`/api/card-types/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  remove: (id: number) =>
    requestJson<void>(`/api/card-types/${id}`, {
      method: 'DELETE',
    }),
};

export const cardsApi = {
  list: (params?: {
    cardTypeId?: number;
    cardTypeCode?: string;
    search?: string;
    isActive?: boolean;
    includeResults?: boolean;
    page?: number;
    limit?: number;
  }) => requestJson<PaginatedResponse<ApiCard>>('/api/cards', { query: params }),
  draw: (params?: {
    cardTypeCode?: string;
    count?: number;
    allowReversed?: boolean;
    planCode?: string;
  }) =>
    requestJson<{
      count: number;
      items: Array<{
        card: ApiCard;
        isReversed: boolean;
        result: ApiCardResult | null;
      }>;
    }>('/api/cards/draw', { query: params }),
  dailyLucky: (date?: string) =>
    requestJson<DailyFortuneInfo & { cardId: number; code: string; date: string }>(
      '/api/cards/daily-lucky',
      { query: { date } }
    ),
  numerology: (name: string, birthDate: string) =>
    requestJson<NumerologyProfile>('/api/cards/numerology', {
      query: { name, birthDate },
    }),
  getById: (id: number) => requestJson<ApiCard>(`/api/cards/${id}`),
  create: (payload: CreateCardInput) =>
    requestJson<ApiCard>('/api/cards', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: number, payload: UpdateCardInput) =>
    requestJson<ApiCard>(`/api/cards/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  remove: (id: number) =>
    requestJson<void>(`/api/cards/${id}`, {
      method: 'DELETE',
    }),
};

export const cardResultsApi = {
  list: (params?: {
    cardId?: number;
    orientation?: ResultOrientation;
    planCode?: string;
    isFreePreview?: boolean;
    isActive?: boolean;
    search?: string;
    page?: number;
    limit?: number;
  }) => requestJson<PaginatedResponse<ApiCardResult>>('/api/card-results', { query: params }),
  getById: (id: number) => requestJson<ApiCardResult>(`/api/card-results/${id}`),
  create: (payload: CreateCardResultInput) =>
    requestJson<ApiCardResult>('/api/card-results', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  upsert: (payload: CreateCardResultInput) =>
    requestJson<ApiCardResult>('/api/card-results/upsert', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  update: (id: number, payload: UpdateCardResultInput) =>
    requestJson<ApiCardResult>(`/api/card-results/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  remove: (id: number) =>
    requestJson<void>(`/api/card-results/${id}`, {
      method: 'DELETE',
    }),
};

function resultToReading(res: ApiCardResult) {
  return {
    mood: res.mirrorMood,
    career: res.careerInsight,
    love: res.loveInsight,
    advice: res.closingAdvice,
  };
}

export function mapApiCardToTarotCard(card: ApiCard): TarotCard | null {
  const results = card.results ?? [];
  const uprightRes =
    results.find((r) => r.orientation === 'UPRIGHT') ??
    results.find((r) => r.orientation === 'GENERAL') ??
    results[0];
  const reversedRes = results.find((r) => r.orientation === 'REVERSED') ?? uprightRes;

  if (!uprightRes || !reversedRes) return null;

  const numericId = card.number ?? card.id;

  return {
    id: numericId,
    numeral: card.numeral || String(numericId),
    nameEn: card.nameEn || card.code,
    nameVi: card.nameVi,
    archetype: card.archetype || 'Thông điệp chiêm nghiệm từ đền thần',
    element: card.element || 'Ngũ Hành · Linh Khí',
    accentHex: card.accentColor || '#8F1E32',
    imageUrl: card.imageUrl ?? undefined,
    keywordsUpright: uprightRes.keywords.length > 0 ? uprightRes.keywords : ['Chuyển hóa'],
    keywordsReversed: reversedRes.keywords.length > 0 ? reversedRes.keywords : ['Suy ngẫm'],
    upright: resultToReading(uprightRes),
    reversed: resultToReading(reversedRes),
  };
}

function getMockTarotDeck(count: number = 10): TarotCard[] {
  const pool = shufflePool(MAJOR_ARCANA);
  return pool.slice(0, Math.min(count, pool.length));
}

export async function fetchTarotDeckFromApi(count: number = 10): Promise<TarotCard[]> {
  if (USE_MOCK_DATA) {
    return getMockTarotDeck(count);
  }

  try {
    const res = await cardsApi.list({
      cardTypeCode: 'TAROT_MAJOR',
      isActive: true,
      includeResults: true,
      limit: 100,
    });

    const mapped = res.items
      .map(mapApiCardToTarotCard)
      .filter((c): c is TarotCard => c !== null);

    if (mapped.length === 0) {
      return getMockTarotDeck(count);
    }

    const pool = shufflePool(mapped);
    return pool.slice(0, Math.min(count, pool.length));
  } catch {
    return getMockTarotDeck(count);
  }
}

function drawMockTarotSpread(count: 1 | 3, allowReversed: boolean = true): DrawnTarotCard[] {
  const picked = shufflePool(MAJOR_ARCANA).slice(0, count);
  return picked.map((card, idx) => ({
    card,
    isReversed: allowReversed ? Math.random() < 0.35 : false,
    positionLabel: count === 3 ? THREE_CARD_POSITIONS[idx] : undefined,
  }));
}

export async function drawTarotSpreadFromApi(
  count: 1 | 3,
  allowReversed: boolean = true
): Promise<DrawnTarotCard[]> {
  if (USE_MOCK_DATA) {
    return drawMockTarotSpread(count, allowReversed);
  }

  try {
    const res = await cardsApi.draw({
      cardTypeCode: 'TAROT_MAJOR',
      count,
      allowReversed,
    });

    const drawn = res.items
      .map((item, idx): DrawnTarotCard | null => {
        const card = mapApiCardToTarotCard({
          ...item.card,
          results: item.result ? [item.result] : [],
        });
        if (!card) return null;
        return {
          card,
          isReversed: item.isReversed,
          positionLabel: count === 3 ? THREE_CARD_POSITIONS[idx] : undefined,
        };
      })
      .filter((x): x is DrawnTarotCard => x !== null);

    if (drawn.length === 0) {
      return drawMockTarotSpread(count, allowReversed);
    }
    return drawn;
  } catch {
    return drawMockTarotSpread(count, allowReversed);
  }
}

const VALID_RANKS: FortuneRank[] = ['Đại Cát', 'Thượng Cát', 'Trung Cát', 'Tiểu Cát', 'Bình An'];
const RANK_KANJI_MAP: Record<FortuneRank, KanjiRank> = {
  'Đại Cát': '大吉',
  'Thượng Cát': '上吉',
  'Trung Cát': '中吉',
  'Tiểu Cát': '小吉',
  'Bình An': '吉',
};

export function mapApiCardToOmikujiFortune(
  card: ApiCard,
  plan?: PlanType
): OmikujiFortune | null {
  const results = card.results ?? [];
  if (results.length === 0) return null;

  const pickedResult =
    (plan ? results.find((r) => r.planCode === plan) : undefined) ??
    results.find((r) => r.orientation === 'GENERAL') ??
    results[0];

  const rank: FortuneRank = VALID_RANKS.includes(card.rank as FortuneRank)
    ? (card.rank as FortuneRank)
    : 'Trung Cát';
  const kanjiRank: KanjiRank = (card.kanjiRank as KanjiRank) || RANK_KANJI_MAP[rank];

  const rawScores = (pickedResult.scores ?? {}) as Record<string, number>;
  const rawDeep = pickedResult.deepUnlock as
    | {
        rootCause?: string;
        next30Days?: string;
        actionSteps?: string[];
        meta?: {
          luckyNumber?: number;
          destinyNumber?: number;
          color?: string;
          direction?: string;
          amulet?: string;
        };
      }
    | null
    | undefined;

  const stickNumber = card.number ?? card.id;

  const validLockKeys: FortuneLockSection[] = ['mood', 'career', 'love', 'advice', 'deep'];
  const lockedSections: FortuneLockSection[] = Array.isArray(pickedResult.lockedSections)
    ? pickedResult.lockedSections.filter((s): s is FortuneLockSection =>
        validLockKeys.includes(s as FortuneLockSection)
      )
    : ['career', 'love', 'advice', 'deep'];

  return {
    id: card.id,
    stickNumber,
    rank,
    kanjiRank,
    title: pickedResult.title || card.nameVi,
    theme: card.archetype || 'Lời sấm Omikuji',
    summary: pickedResult.summary || pickedResult.mirrorMood,
    poem: pickedResult.poem,
    meaning: pickedResult.mirrorMood,
    advice: pickedResult.closingAdvice,
    mirrorMood: pickedResult.mirrorMood,
    careerInsight: pickedResult.careerInsight,
    loveInsight: pickedResult.loveInsight,
    closingAdvice: pickedResult.closingAdvice,
    deepUnlock: rawDeep?.rootCause
      ? {
          rootCause: rawDeep.rootCause,
          next30Days: rawDeep.next30Days ?? '',
          actionSteps: Array.isArray(rawDeep.actionSteps) ? rawDeep.actionSteps : [],
        }
      : undefined,
    lockedSections,
    aspects: {
      love: pickedResult.loveInsight,
      career: pickedResult.careerInsight,
      wealth: pickedResult.wealthInsight || pickedResult.careerInsight,
      health: pickedResult.healthInsight || pickedResult.closingAdvice,
    },
    scores: {
      love: Number(rawScores.love) || 80,
      career: Number(rawScores.career) || 82,
      wealth: Number(rawScores.wealth) || 78,
      health: Number(rawScores.health) || 80,
    },
    numerology: {
      luckyNumber: Number(rawDeep?.meta?.luckyNumber) || stickNumber,
      destinyNumber: Number(rawDeep?.meta?.destinyNumber) || ((stickNumber % 9) + 1),
      color: rawDeep?.meta?.color || 'Đỏ Chu Sa Cổ Tự',
      direction: rawDeep?.meta?.direction || 'Chính Đông',
      amulet: rawDeep?.meta?.amulet || 'Lá Bùa Bình An Omamori',
    },
    suitablePlans: results
      .map((r) => r.planCode)
      .filter((p): p is PlanType => p === 'mini' || p === 'love' || p === 'destiny'),
  };
}

function drawMockOmikujiFortune(plan: PlanType = 'mini'): OmikujiFortune {
  const matchingPlan = OMIKUJI_DATABASE.filter(
    (f) => f.suitablePlans.length === 0 || f.suitablePlans.includes(plan)
  );
  const pool = matchingPlan.length > 0 ? matchingPlan : OMIKUJI_DATABASE;
  return pool[Math.floor(Math.random() * pool.length)];
}

export async function drawOmikujiFortuneFromApi(plan: PlanType = 'mini'): Promise<OmikujiFortune> {
  if (USE_MOCK_DATA) {
    return drawMockOmikujiFortune(plan);
  }

  try {
    const res = await cardsApi.list({
      cardTypeCode: 'OMIKUJI_STICK',
      isActive: true,
      includeResults: true,
      limit: 100,
    });

    const mapped = res.items
      .map((card) => mapApiCardToOmikujiFortune(card, plan))
      .filter((f): f is OmikujiFortune => f !== null);

    if (mapped.length === 0) {
      return drawMockOmikujiFortune(plan);
    }

    const matchingPlan = mapped.filter(
      (f) => f.suitablePlans.length === 0 || f.suitablePlans.includes(plan)
    );
    const pool = matchingPlan.length > 0 ? matchingPlan : mapped;
    return pool[Math.floor(Math.random() * pool.length)];
  } catch {
    return drawMockOmikujiFortune(plan);
  }
}

export async function fetchDailyLuckyFromApi(date: Date): Promise<DailyFortuneInfo> {
  if (USE_MOCK_DATA) {
    return getDailyFortune(date);
  }

  try {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return await cardsApi.dailyLucky(`${yyyy}-${mm}-${dd}`);
  } catch {
    return getDailyFortune(date);
  }
}

export async function calculateNumerologyFromApi(
  name: string,
  birthDate: string
): Promise<NumerologyProfile> {
  if (USE_MOCK_DATA) {
    return calculateNumerology(name, birthDate);
  }

  try {
    return await cardsApi.numerology(name, birthDate);
  } catch {
    return calculateNumerology(name, birthDate);
  }
}
