import {inject} from '@loopback/core';
import {
  del,
  get,
  HttpErrors,
  param,
  patch,
  post,
  requestBody,
  response,
} from '@loopback/rest';
import {PrismaService} from '../services/prisma.service';
import {handlePrismaError} from '../utils/prisma-error';

interface CreateCardPayload {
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

type UpdateCardPayload = Partial<CreateCardPayload>;

const CARD_CREATE_SCHEMA = {
  type: 'object' as const,
  required: ['cardTypeId', 'code', 'nameVi'],
  properties: {
    cardTypeId: {type: 'integer' as const, minimum: 1},
    code: {type: 'string' as const, minLength: 2, maxLength: 64},
    number: {type: 'integer' as const},
    numeral: {type: 'string' as const, maxLength: 24},
    nameEn: {type: 'string' as const, maxLength: 150},
    nameVi: {type: 'string' as const, minLength: 1, maxLength: 180},
    archetype: {type: 'string' as const, maxLength: 255},
    element: {type: 'string' as const, maxLength: 80},
    imageUrl: {type: 'string' as const, maxLength: 500},
    accentColor: {type: 'string' as const, maxLength: 32},
    rank: {type: 'string' as const, maxLength: 60},
    kanjiRank: {type: 'string' as const, maxLength: 20},
    isActive: {type: 'boolean' as const, default: true},
    sortOrder: {type: 'integer' as const, default: 0},
  },
};

const CARD_PATCH_SCHEMA = {
  type: 'object' as const,
  properties: {
    cardTypeId: {type: 'integer' as const, minimum: 1},
    code: {type: 'string' as const, minLength: 2, maxLength: 64},
    number: {type: 'integer' as const, nullable: true},
    numeral: {type: 'string' as const, nullable: true},
    nameEn: {type: 'string' as const, nullable: true},
    nameVi: {type: 'string' as const, minLength: 1, maxLength: 180},
    archetype: {type: 'string' as const, nullable: true},
    element: {type: 'string' as const, nullable: true},
    imageUrl: {type: 'string' as const, nullable: true},
    accentColor: {type: 'string' as const, nullable: true},
    rank: {type: 'string' as const, nullable: true},
    kanjiRank: {type: 'string' as const, nullable: true},
    isActive: {type: 'boolean' as const},
    sortOrder: {type: 'integer' as const},
  },
};

export class CardController {
  constructor(
    @inject('services.PrismaService')
    private prisma: PrismaService,
  ) {}

  @get('/api/cards')
  @response(200, {
    description: 'Danh sách thẻ có phân trang, tìm kiếm và lọc theo loại thẻ',
  })
  async findAll(
    @param.query.number('cardTypeId') cardTypeId?: number,
    @param.query.string('cardTypeCode') cardTypeCode?: string,
    @param.query.string('search') search?: string,
    @param.query.boolean('isActive') isActive?: boolean,
    @param.query.boolean('includeResults') includeResults?: boolean,
    @param.query.number('page') page: number = 1,
    @param.query.number('limit') limit: number = 25,
  ) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));

    const where: Record<string, unknown> = {};
    if (cardTypeId) where.cardTypeId = cardTypeId;
    if (cardTypeCode?.trim()) {
      where.cardType = {code: cardTypeCode.trim().toUpperCase()};
    }
    if (typeof isActive === 'boolean') where.isActive = isActive;
    if (search?.trim()) {
      const q = search.trim();
      where.OR = [
        {code: {contains: q, mode: 'insensitive'}},
        {nameVi: {contains: q, mode: 'insensitive'}},
        {nameEn: {contains: q, mode: 'insensitive'}},
      ];
    }

    const [total, items] = await Promise.all([
      this.prisma.card.count({where}),
      this.prisma.card.findMany({
        where,
        skip: (safePage - 1) * safeLimit,
        take: safeLimit,
        orderBy: [{sortOrder: 'asc'}, {id: 'asc'}],
        include: {
          cardType: {
            select: {id: true, code: true, name: true},
          },
          ...(includeResults
            ? {
                results: {
                  where: {isActive: true},
                  orderBy: {id: 'asc'},
                },
              }
            : {
                _count: {select: {results: true}},
              }),
        },
      }),
    ]);

    return {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit),
      items,
    };
  }

  @get('/api/cards/draw')
  @response(200, {
    description: 'Rút ngẫu nhiên N thẻ theo loại thẻ kèm kết quả luận giải',
  })
  async drawRandom(
    @param.query.string('cardTypeCode') cardTypeCode: string = 'TAROT_MAJOR',
    @param.query.number('count') count: number = 1,
    @param.query.boolean('allowReversed') allowReversed: boolean = true,
    @param.query.string('planCode') planCode?: string,
  ) {
    const safeCount = Math.min(10, Math.max(1, count));
    const cards = await this.prisma.card.findMany({
      where: {
        isActive: true,
        cardType: {
          code: cardTypeCode.trim().toUpperCase(),
          isActive: true,
        },
      },
      include: {
        cardType: {select: {id: true, code: true, name: true}},
        results: {
          where: {
            isActive: true,
            ...(planCode ? {planCode: planCode.trim()} : {}),
          },
        },
      },
    });

    // Fisher-Yates shuffle
    const pool = [...cards];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    const picked = pool.slice(0, safeCount).map((card) => {
      const isReversed = allowReversed && cardTypeCode.toUpperCase().includes('TAROT')
        ? Math.random() < 0.25
        : false;
      const targetOrientation = isReversed
        ? 'REVERSED'
        : cardTypeCode.toUpperCase().includes('TAROT')
          ? 'UPRIGHT'
          : 'GENERAL';

      const matchedResult =
        card.results.find((r) => r.orientation === targetOrientation) ?? card.results[0] ?? null;

      return {
        card: {
          id: card.id,
          code: card.code,
          number: card.number,
          numeral: card.numeral,
          nameEn: card.nameEn,
          nameVi: card.nameVi,
          archetype: card.archetype,
          element: card.element,
          imageUrl: card.imageUrl,
          accentColor: card.accentColor,
          rank: card.rank,
          kanjiRank: card.kanjiRank,
          cardType: card.cardType,
        },
        isReversed,
        result: matchedResult,
      };
    });

    return {
      count: picked.length,
      items: picked,
    };
  }

  @get('/api/cards/daily-lucky')
  @response(200, {
    description: 'Lấy Con Số May Mắn Hôm Nay theo ngày từ bảng cards (LUCKY_NUMBER)',
  })
  async getDailyLucky(@param.query.string('date') dateStr?: string) {
    let targetDate = new Date();
    if (dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) {
      const [y, m, d] = dateStr.trim().split('-').map(Number);
      targetDate = new Date(y, m - 1, d);
    }

    const cards = await this.prisma.card.findMany({
      where: {
        isActive: true,
        cardType: {code: 'LUCKY_NUMBER', isActive: true},
      },
      orderBy: [{sortOrder: 'asc'}, {id: 'asc'}],
      include: {
        results: {where: {isActive: true}, orderBy: {id: 'asc'}},
      },
    });

    if (cards.length === 0) {
      throw new HttpErrors.NotFound('Chưa có dữ liệu Số May Mắn (LUCKY_NUMBER) trong cơ sở dữ liệu.');
    }

    const seed =
      targetDate.getFullYear() * 10000 +
      (targetDate.getMonth() + 1) * 100 +
      targetDate.getDate();
    const chosen = cards[seed % cards.length];
    const res = chosen.results[0];

    const dateString = targetDate.toLocaleDateString('vi-VN', {
      weekday: 'long',
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    });

    return {
      cardId: chosen.id,
      code: chosen.code,
      date: `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, '0')}-${String(targetDate.getDate()).padStart(2, '0')}`,
      dateString,
      luckyNumber: chosen.number ?? chosen.id,
      luckyColor: {
        name: res?.title || chosen.nameVi,
        hex: chosen.accentColor || '#d97706',
        textHex: chosen.accentColor || '#fbbf24',
      },
      direction: res?.careerInsight || chosen.archetype || 'Chính Đông',
      amulet: res?.loveInsight || chosen.rank || 'Bùa Bình An Omamori',
      omikujiAdvice: res?.closingAdvice || res?.mirrorMood || '',
      element: chosen.element || 'Hỏa',
    };
  }

  @get('/api/cards/numerology')
  @response(200, {
    description: 'Tra cứu Thần Số Học Pythagoras từ dữ liệu NUMEROLOGY_NUMBER trong DB',
  })
  async calculateNumerology(
    @param.query.string('name') name: string = '',
    @param.query.string('birthDate') birthDate: string = '2000-01-01',
  ) {
    const parts = birthDate.split('-');
    const year = parseInt(parts[0], 10) || 2000;
    const month = parseInt(parts[1], 10) || 1;
    const day = parseInt(parts[2], 10) || 1;

    const sumDigits = (n: number): number => {
      let s = 0;
      let val = Math.abs(n);
      while (val > 0) {
        s += val % 10;
        val = Math.floor(val / 10);
      }
      return s;
    };

    const reduceNum = (num: number): number => {
      if (num === 11 || num === 22 || num === 33 || num <= 9) return num;
      return reduceNum(sumDigits(num));
    };

    const daySum = reduceNum(sumDigits(day));
    const monthSum = reduceNum(sumDigits(month));
    const yearSum = reduceNum(sumDigits(year));
    const lifePathNumber = reduceNum(daySum + monthSum + yearSum);

    const LETTER_MAP: Record<string, number> = {
      a: 1, j: 1, s: 1, b: 2, k: 2, t: 2, c: 3, l: 3, u: 3,
      d: 4, m: 4, v: 4, e: 5, n: 5, w: 5, f: 6, o: 6, x: 6,
      g: 7, p: 7, y: 7, h: 8, q: 8, z: 8, i: 9, r: 9,
    };
    const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);
    const cleanName = name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z]/g, '');

    let soulSum = 0;
    let exprSum = 0;
    for (const ch of cleanName) {
      const val = LETTER_MAP[ch] || 0;
      exprSum += val;
      if (VOWELS.has(ch)) soulSum += val;
    }

    const soulUrgeNumber = reduceNum(soulSum > 0 ? soulSum : 7);
    const expressionNumber = reduceNum(exprSum > 0 ? exprSum : 9);
    const currentUniversalYear = reduceNum(sumDigits(new Date().getFullYear()));
    const personalYear2026 = reduceNum(daySum + monthSum + currentUniversalYear);

    const cards = await this.prisma.card.findMany({
      where: {
        isActive: true,
        cardType: {code: 'NUMEROLOGY_NUMBER', isActive: true},
      },
      include: {results: {where: {isActive: true}, orderBy: {id: 'asc'}}},
    });

    if (cards.length === 0) {
      throw new HttpErrors.NotFound('Chưa có dữ liệu Thần Số Học (NUMEROLOGY_NUMBER) trong cơ sở dữ liệu.');
    }

    const matched = cards.find((c) => c.number === lifePathNumber) ?? cards[0];
    const res = matched.results[0];

    return {
      name: name.trim() || 'Người Hành Hương Bí Ẩn',
      birthDate,
      lifePathNumber,
      soulUrgeNumber,
      expressionNumber,
      personalYear2026,
      archetype: matched.nameVi,
      element: matched.element || 'Ngũ Hành',
      personality: res?.mirrorMood || matched.archetype || '',
      careerPath: res?.careerInsight || '',
      loveAdvice: res?.loveInsight || '',
      luckyNumbers: [lifePathNumber, ((lifePathNumber * 3) % 99) + 1, personalYear2026 * 7],
      luckyColors: res?.keywords?.length ? res.keywords : ['Đỏ Chu Sa', 'Vàng Hoàng Kim', 'Tím Trăng Máu'],
    };
  }

  @get('/api/cards/{id}')
  @response(200, {
    description: 'Chi tiết một thẻ kèm loại thẻ và tất cả kết quả luận giải',
  })
  async findById(@param.path.number('id') id: number) {
    const card = await this.prisma.card.findUnique({
      where: {id},
      include: {
        cardType: true,
        results: {
          orderBy: [{orientation: 'asc'}, {id: 'asc'}],
        },
      },
    });
    if (!card) {
      throw new HttpErrors.NotFound(`Không tìm thấy thẻ #${id}.`);
    }
    return card;
  }

  @post('/api/cards')
  @response(201, {
    description: 'Tạo mới một thẻ',
  })
  async create(
    @requestBody({
      required: true,
      content: {
        'application/json': {schema: CARD_CREATE_SCHEMA},
      },
    })
    body: CreateCardPayload,
  ) {
    const cardType = await this.prisma.cardType.findUnique({
      where: {id: body.cardTypeId},
    });
    if (!cardType) {
      throw new HttpErrors.BadRequest(`Loại thẻ #${body.cardTypeId} không tồn tại.`);
    }

    try {
      return await this.prisma.card.create({
        data: {
          cardTypeId: body.cardTypeId,
          code: body.code.trim().toUpperCase(),
          number: body.number,
          numeral: body.numeral?.trim(),
          nameEn: body.nameEn?.trim(),
          nameVi: body.nameVi.trim(),
          archetype: body.archetype?.trim(),
          element: body.element?.trim(),
          imageUrl: body.imageUrl?.trim(),
          accentColor: body.accentColor?.trim(),
          rank: body.rank?.trim(),
          kanjiRank: body.kanjiRank?.trim(),
          isActive: body.isActive ?? true,
          sortOrder: body.sortOrder ?? 0,
        },
        include: {cardType: true},
      });
    } catch (err) {
      handlePrismaError(err, 'Tạo thẻ');
    }
  }

  @patch('/api/cards/{id}')
  @response(200, {
    description: 'Cập nhật thông tin thẻ',
  })
  async updateById(
    @param.path.number('id') id: number,
    @requestBody({
      required: true,
      content: {
        'application/json': {schema: CARD_PATCH_SCHEMA},
      },
    })
    body: UpdateCardPayload,
  ) {
    if (body.cardTypeId !== undefined) {
      const exists = await this.prisma.cardType.findUnique({
        where: {id: body.cardTypeId},
      });
      if (!exists) {
        throw new HttpErrors.BadRequest(`Loại thẻ #${body.cardTypeId} không tồn tại.`);
      }
    }

    try {
      return await this.prisma.card.update({
        where: {id},
        data: {
          ...(body.cardTypeId !== undefined ? {cardTypeId: body.cardTypeId} : {}),
          ...(body.code !== undefined ? {code: body.code.trim().toUpperCase()} : {}),
          ...(body.number !== undefined ? {number: body.number} : {}),
          ...(body.numeral !== undefined ? {numeral: body.numeral} : {}),
          ...(body.nameEn !== undefined ? {nameEn: body.nameEn} : {}),
          ...(body.nameVi !== undefined ? {nameVi: body.nameVi.trim()} : {}),
          ...(body.archetype !== undefined ? {archetype: body.archetype} : {}),
          ...(body.element !== undefined ? {element: body.element} : {}),
          ...(body.imageUrl !== undefined ? {imageUrl: body.imageUrl} : {}),
          ...(body.accentColor !== undefined ? {accentColor: body.accentColor} : {}),
          ...(body.rank !== undefined ? {rank: body.rank} : {}),
          ...(body.kanjiRank !== undefined ? {kanjiRank: body.kanjiRank} : {}),
          ...(body.isActive !== undefined ? {isActive: body.isActive} : {}),
          ...(body.sortOrder !== undefined ? {sortOrder: body.sortOrder} : {}),
        },
        include: {cardType: true},
      });
    } catch (err) {
      handlePrismaError(err, `Cập nhật thẻ #${id}`);
    }
  }

  @del('/api/cards/{id}')
  @response(204, {
    description: 'Xóa thẻ và toàn bộ kết quả đi kèm',
  })
  async deleteById(@param.path.number('id') id: number): Promise<void> {
    try {
      await this.prisma.card.delete({where: {id}});
    } catch (err) {
      handlePrismaError(err, `Xóa thẻ #${id}`);
    }
  }
}
