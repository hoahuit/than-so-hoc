import {inject} from '@loopback/core';
import {
  del,
  get,
  HttpErrors,
  param,
  patch,
  post,
  put,
  requestBody,
  response,
} from '@loopback/rest';
import {Prisma, ResultOrientation} from '@prisma/client';
import {PrismaService} from '../services/prisma.service';
import {handlePrismaError} from '../utils/prisma-error';

interface CreateCardResultPayload {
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

type UpdateCardResultPayload = Partial<CreateCardResultPayload>;

const RESULT_CREATE_SCHEMA = {
  type: 'object' as const,
  required: ['cardId', 'mirrorMood', 'careerInsight', 'loveInsight', 'closingAdvice'],
  properties: {
    cardId: {type: 'integer' as const, minimum: 1},
    orientation: {
      type: 'string' as const,
      enum: ['UPRIGHT', 'REVERSED', 'GENERAL'],
      default: 'UPRIGHT',
    },
    planCode: {type: 'string' as const, default: 'general', maxLength: 50},
    title: {type: 'string' as const, maxLength: 200},
    summary: {type: 'string' as const},
    keywords: {type: 'array' as const, items: {type: 'string' as const}},
    mirrorMood: {type: 'string' as const, minLength: 1},
    careerInsight: {type: 'string' as const, minLength: 1},
    loveInsight: {type: 'string' as const, minLength: 1},
    wealthInsight: {type: 'string' as const},
    healthInsight: {type: 'string' as const},
    closingAdvice: {type: 'string' as const, minLength: 1},
    poem: {type: 'array' as const, items: {type: 'string' as const}},
    scores: {type: 'object' as const, additionalProperties: true},
    deepUnlock: {type: 'object' as const, additionalProperties: true},
    lockedSections: {type: 'array' as const, items: {type: 'string' as const}},
    isFreePreview: {type: 'boolean' as const, default: true},
    isActive: {type: 'boolean' as const, default: true},
  },
};

const RESULT_PATCH_SCHEMA = {
  type: 'object' as const,
  properties: {
    orientation: {
      type: 'string' as const,
      enum: ['UPRIGHT', 'REVERSED', 'GENERAL'],
    },
    planCode: {type: 'string' as const, maxLength: 50},
    title: {type: 'string' as const, nullable: true},
    summary: {type: 'string' as const, nullable: true},
    keywords: {type: 'array' as const, items: {type: 'string' as const}},
    mirrorMood: {type: 'string' as const},
    careerInsight: {type: 'string' as const},
    loveInsight: {type: 'string' as const},
    wealthInsight: {type: 'string' as const, nullable: true},
    healthInsight: {type: 'string' as const, nullable: true},
    closingAdvice: {type: 'string' as const},
    poem: {type: 'array' as const, items: {type: 'string' as const}},
    scores: {type: 'object' as const, additionalProperties: true, nullable: true},
    deepUnlock: {type: 'object' as const, additionalProperties: true, nullable: true},
    lockedSections: {type: 'array' as const, items: {type: 'string' as const}},
    isFreePreview: {type: 'boolean' as const},
    isActive: {type: 'boolean' as const},
  },
};

export class CardResultController {
  constructor(
    @inject('services.PrismaService')
    private prisma: PrismaService,
  ) {}

  @get('/api/card-results')
  @response(200, {
    description: 'Danh sách kết quả của thẻ (lọc theo cardId, chiều bài, gói, từ khóa)',
  })
  async findAll(
    @param.query.number('cardId') cardId?: number,
    @param.query.string('orientation') orientation?: ResultOrientation,
    @param.query.string('planCode') planCode?: string,
    @param.query.boolean('isFreePreview') isFreePreview?: boolean,
    @param.query.boolean('isActive') isActive?: boolean,
    @param.query.string('search') search?: string,
    @param.query.number('page') page: number = 1,
    @param.query.number('limit') limit: number = 25,
  ) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));

    const where: Prisma.CardResultWhereInput = {};
    if (cardId) where.cardId = cardId;
    if (orientation) where.orientation = orientation;
    if (planCode?.trim()) where.planCode = planCode.trim();
    if (typeof isFreePreview === 'boolean') where.isFreePreview = isFreePreview;
    if (typeof isActive === 'boolean') where.isActive = isActive;
    if (search?.trim()) {
      const q = search.trim();
      where.OR = [
        {title: {contains: q, mode: 'insensitive'}},
        {summary: {contains: q, mode: 'insensitive'}},
        {mirrorMood: {contains: q, mode: 'insensitive'}},
        {closingAdvice: {contains: q, mode: 'insensitive'}},
      ];
    }

    const [total, items] = await Promise.all([
      this.prisma.cardResult.count({where}),
      this.prisma.cardResult.findMany({
        where,
        skip: (safePage - 1) * safeLimit,
        take: safeLimit,
        orderBy: [{cardId: 'asc'}, {orientation: 'asc'}, {id: 'asc'}],
        include: {
          card: {
            select: {
              id: true,
              code: true,
              nameVi: true,
              nameEn: true,
              numeral: true,
              cardType: {select: {id: true, code: true, name: true}},
            },
          },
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

  @get('/api/card-results/{id}')
  @response(200, {
    description: 'Chi tiết một kết quả của thẻ',
  })
  async findById(@param.path.number('id') id: number) {
    const item = await this.prisma.cardResult.findUnique({
      where: {id},
      include: {
        card: {
          include: {cardType: true},
        },
      },
    });
    if (!item) {
      throw new HttpErrors.NotFound(`Không tìm thấy kết quả thẻ #${id}.`);
    }
    return item;
  }

  @post('/api/card-results')
  @response(201, {
    description: 'Tạo mới kết quả luận giải cho thẻ',
  })
  async create(
    @requestBody({
      required: true,
      content: {
        'application/json': {schema: RESULT_CREATE_SCHEMA},
      },
    })
    body: CreateCardResultPayload,
  ) {
    const card = await this.prisma.card.findUnique({where: {id: body.cardId}});
    if (!card) {
      throw new HttpErrors.BadRequest(`Thẻ #${body.cardId} không tồn tại.`);
    }

    try {
      return await this.prisma.cardResult.create({
        data: {
          cardId: body.cardId,
          orientation: body.orientation ?? ResultOrientation.UPRIGHT,
          planCode: (body.planCode ?? 'general').trim(),
          title: body.title?.trim(),
          summary: body.summary?.trim(),
          keywords: body.keywords ?? [],
          mirrorMood: body.mirrorMood.trim(),
          careerInsight: body.careerInsight.trim(),
          loveInsight: body.loveInsight.trim(),
          wealthInsight: body.wealthInsight?.trim(),
          healthInsight: body.healthInsight?.trim(),
          closingAdvice: body.closingAdvice.trim(),
          poem: body.poem ?? [],
          scores: (body.scores as Prisma.InputJsonValue) ?? undefined,
          deepUnlock: (body.deepUnlock as Prisma.InputJsonValue) ?? undefined,
          lockedSections: body.lockedSections ?? ['career', 'love', 'advice', 'deep'],
          isFreePreview: body.isFreePreview ?? true,
          isActive: body.isActive ?? true,
        },
        include: {card: true},
      });
    } catch (err) {
      handlePrismaError(err, 'Tạo kết quả thẻ');
    }
  }

  @put('/api/card-results/upsert')
  @response(200, {
    description: 'Tạo mới hoặc cập nhật kết quả theo bộ khóa [cardId, orientation, planCode]',
  })
  async upsert(
    @requestBody({
      required: true,
      content: {
        'application/json': {schema: RESULT_CREATE_SCHEMA},
      },
    })
    body: CreateCardResultPayload,
  ) {
    const card = await this.prisma.card.findUnique({where: {id: body.cardId}});
    if (!card) {
      throw new HttpErrors.BadRequest(`Thẻ #${body.cardId} không tồn tại.`);
    }

    const orientation = body.orientation ?? ResultOrientation.UPRIGHT;
    const planCode = (body.planCode ?? 'general').trim();

    return this.prisma.cardResult.upsert({
      where: {
        cardId_orientation_planCode: {
          cardId: body.cardId,
          orientation,
          planCode,
        },
      },
      create: {
        cardId: body.cardId,
        orientation,
        planCode,
        title: body.title?.trim(),
        summary: body.summary?.trim(),
        keywords: body.keywords ?? [],
        mirrorMood: body.mirrorMood.trim(),
        careerInsight: body.careerInsight.trim(),
        loveInsight: body.loveInsight.trim(),
        wealthInsight: body.wealthInsight?.trim(),
        healthInsight: body.healthInsight?.trim(),
        closingAdvice: body.closingAdvice.trim(),
        poem: body.poem ?? [],
        scores: (body.scores as Prisma.InputJsonValue) ?? undefined,
        deepUnlock: (body.deepUnlock as Prisma.InputJsonValue) ?? undefined,
        lockedSections: body.lockedSections ?? ['career', 'love', 'advice', 'deep'],
        isFreePreview: body.isFreePreview ?? true,
        isActive: body.isActive ?? true,
      },
      update: {
        title: body.title?.trim(),
        summary: body.summary?.trim(),
        keywords: body.keywords ?? [],
        mirrorMood: body.mirrorMood.trim(),
        careerInsight: body.careerInsight.trim(),
        loveInsight: body.loveInsight.trim(),
        wealthInsight: body.wealthInsight?.trim(),
        healthInsight: body.healthInsight?.trim(),
        closingAdvice: body.closingAdvice.trim(),
        poem: body.poem ?? [],
        scores: (body.scores as Prisma.InputJsonValue) ?? undefined,
        deepUnlock: (body.deepUnlock as Prisma.InputJsonValue) ?? undefined,
        ...(body.lockedSections !== undefined ? {lockedSections: body.lockedSections} : {}),
        isFreePreview: body.isFreePreview ?? true,
        isActive: body.isActive ?? true,
      },
      include: {card: true},
    });
  }

  @patch('/api/card-results/{id}')
  @response(200, {
    description: 'Cập nhật kết quả của thẻ',
  })
  async updateById(
    @param.path.number('id') id: number,
    @requestBody({
      required: true,
      content: {
        'application/json': {schema: RESULT_PATCH_SCHEMA},
      },
    })
    body: UpdateCardResultPayload,
  ) {
    try {
      return await this.prisma.cardResult.update({
        where: {id},
        data: {
          ...(body.orientation !== undefined ? {orientation: body.orientation} : {}),
          ...(body.planCode !== undefined ? {planCode: body.planCode.trim()} : {}),
          ...(body.title !== undefined ? {title: body.title} : {}),
          ...(body.summary !== undefined ? {summary: body.summary} : {}),
          ...(body.keywords !== undefined ? {keywords: body.keywords} : {}),
          ...(body.mirrorMood !== undefined ? {mirrorMood: body.mirrorMood.trim()} : {}),
          ...(body.careerInsight !== undefined ? {careerInsight: body.careerInsight.trim()} : {}),
          ...(body.loveInsight !== undefined ? {loveInsight: body.loveInsight.trim()} : {}),
          ...(body.wealthInsight !== undefined ? {wealthInsight: body.wealthInsight} : {}),
          ...(body.healthInsight !== undefined ? {healthInsight: body.healthInsight} : {}),
          ...(body.closingAdvice !== undefined ? {closingAdvice: body.closingAdvice.trim()} : {}),
          ...(body.poem !== undefined ? {poem: body.poem} : {}),
          ...(body.scores !== undefined ? {scores: body.scores as Prisma.InputJsonValue} : {}),
          ...(body.deepUnlock !== undefined
            ? {deepUnlock: body.deepUnlock as Prisma.InputJsonValue}
            : {}),
          ...(body.lockedSections !== undefined ? {lockedSections: body.lockedSections} : {}),
          ...(body.isFreePreview !== undefined ? {isFreePreview: body.isFreePreview} : {}),
          ...(body.isActive !== undefined ? {isActive: body.isActive} : {}),
        },
        include: {card: true},
      });
    } catch (err) {
      handlePrismaError(err, `Cập nhật kết quả thẻ #${id}`);
    }
  }

  @del('/api/card-results/{id}')
  @response(204, {
    description: 'Xóa một kết quả của thẻ',
  })
  async deleteById(@param.path.number('id') id: number): Promise<void> {
    try {
      await this.prisma.cardResult.delete({where: {id}});
    } catch (err) {
      handlePrismaError(err, `Xóa kết quả thẻ #${id}`);
    }
  }
}
