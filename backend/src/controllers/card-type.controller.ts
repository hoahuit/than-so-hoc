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

interface CreateCardTypePayload {
  code: string;
  name: string;
  description?: string;
  isActive?: boolean;
  sortOrder?: number;
}

interface UpdateCardTypePayload {
  code?: string;
  name?: string;
  description?: string | null;
  isActive?: boolean;
  sortOrder?: number;
}

const CARD_TYPE_SCHEMA = {
  type: 'object' as const,
  required: ['code', 'name'],
  properties: {
    code: {type: 'string' as const, minLength: 2, maxLength: 64},
    name: {type: 'string' as const, minLength: 2, maxLength: 150},
    description: {type: 'string' as const},
    isActive: {type: 'boolean' as const, default: true},
    sortOrder: {type: 'integer' as const, default: 0},
  },
};

const CARD_TYPE_PATCH_SCHEMA = {
  type: 'object' as const,
  properties: {
    code: {type: 'string' as const, minLength: 2, maxLength: 64},
    name: {type: 'string' as const, minLength: 2, maxLength: 150},
    description: {type: 'string' as const, nullable: true},
    isActive: {type: 'boolean' as const},
    sortOrder: {type: 'integer' as const},
  },
};

export class CardTypeController {
  constructor(
    @inject('services.PrismaService')
    private prisma: PrismaService,
  ) {}

  @get('/api/card-types')
  @response(200, {
    description: 'Danh sách các loại thẻ kèm số lượng thẻ',
  })
  async findAll(
    @param.query.string('search') search?: string,
    @param.query.boolean('isActive') isActive?: boolean,
  ) {
    const where: Record<string, unknown> = {};
    if (typeof isActive === 'boolean') {
      where.isActive = isActive;
    }
    if (search?.trim()) {
      const q = search.trim();
      where.OR = [
        {code: {contains: q, mode: 'insensitive'}},
        {name: {contains: q, mode: 'insensitive'}},
      ];
    }

    const items = await this.prisma.cardType.findMany({
      where,
      orderBy: [{sortOrder: 'asc'}, {id: 'asc'}],
      include: {
        _count: {
          select: {cards: true},
        },
      },
    });

    return {
      total: items.length,
      items,
    };
  }

  @get('/api/card-types/{id}')
  @response(200, {
    description: 'Chi tiết một loại thẻ và danh sách thẻ thuộc loại đó',
  })
  async findById(@param.path.number('id') id: number) {
    const cardType = await this.prisma.cardType.findUnique({
      where: {id},
      include: {
        cards: {
          orderBy: [{sortOrder: 'asc'}, {id: 'asc'}],
        },
      },
    });
    if (!cardType) {
      throw new HttpErrors.NotFound(`Không tìm thấy loại thẻ #${id}.`);
    }
    return cardType;
  }

  @post('/api/card-types')
  @response(201, {
    description: 'Tạo mới loại thẻ',
  })
  async create(
    @requestBody({
      required: true,
      content: {
        'application/json': {schema: CARD_TYPE_SCHEMA},
      },
    })
    body: CreateCardTypePayload,
  ) {
    if (!body.code?.trim() || !body.name?.trim()) {
      throw new HttpErrors.BadRequest('Mã loại thẻ (code) và tên (name) không được để trống.');
    }

    try {
      return await this.prisma.cardType.create({
        data: {
          code: body.code.trim().toUpperCase(),
          name: body.name.trim(),
          description: body.description?.trim(),
          isActive: body.isActive ?? true,
          sortOrder: body.sortOrder ?? 0,
        },
      });
    } catch (err) {
      handlePrismaError(err, 'Tạo loại thẻ');
    }
  }

  @patch('/api/card-types/{id}')
  @response(200, {
    description: 'Cập nhật thông tin loại thẻ',
  })
  async updateById(
    @param.path.number('id') id: number,
    @requestBody({
      required: true,
      content: {
        'application/json': {schema: CARD_TYPE_PATCH_SCHEMA},
      },
    })
    body: UpdateCardTypePayload,
  ) {
    try {
      return await this.prisma.cardType.update({
        where: {id},
        data: {
          ...(body.code !== undefined ? {code: body.code.trim().toUpperCase()} : {}),
          ...(body.name !== undefined ? {name: body.name.trim()} : {}),
          ...(body.description !== undefined ? {description: body.description} : {}),
          ...(body.isActive !== undefined ? {isActive: body.isActive} : {}),
          ...(body.sortOrder !== undefined ? {sortOrder: body.sortOrder} : {}),
        },
      });
    } catch (err) {
      handlePrismaError(err, `Cập nhật loại thẻ #${id}`);
    }
  }

  @del('/api/card-types/{id}')
  @response(204, {
    description: 'Xóa loại thẻ (chặn nếu còn thẻ liên kết)',
  })
  async deleteById(@param.path.number('id') id: number): Promise<void> {
    try {
      await this.prisma.cardType.delete({where: {id}});
    } catch (err) {
      handlePrismaError(err, `Xóa loại thẻ #${id}`);
    }
  }
}
