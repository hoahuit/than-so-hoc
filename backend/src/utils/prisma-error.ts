import {HttpErrors} from '@loopback/rest';
import {Prisma} from '@prisma/client';

/**
 * Translates common Prisma client errors into semantic LoopBack 4 HTTP errors.
 */
export function handlePrismaError(err: unknown, contextLabel: string): never {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      throw new HttpErrors.Conflict(
        `${contextLabel}: Bản ghi đã tồn tại (trùng khóa duy nhất).`,
      );
    }
    if (err.code === 'P2003') {
      throw new HttpErrors.Conflict(
        `${contextLabel}: Không thể thực hiện do đang có dữ liệu liên kết.`,
      );
    }
    if (err.code === 'P2025') {
      throw new HttpErrors.NotFound(`${contextLabel}: Không tìm thấy bản ghi.`);
    }
  }
  throw err;
}
