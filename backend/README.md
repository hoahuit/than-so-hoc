# Backend API – Kami no Sū (LoopBack 4 + Prisma + PostgreSQL)

Backend quản lý hệ thống thẻ (**Loại thẻ**, **Danh sách thẻ**, **Kết quả luận giải của thẻ**) xây dựng bằng **Node.js**, **LoopBack 4**, **Prisma ORM**, và **PostgreSQL**.

## 1. Cấu trúc thư mục
- `prisma/schema.prisma` – Schema PostgreSQL gồm 3 bảng:
  - `card_types` (`CardType`): Quản lý các loại thẻ (`TAROT_MAJOR`, `OMIKUJI_STICK`, `OMAMORI_CHARM`...)
  - `cards` (`Card`): Quản lý các thẻ chi tiết thuộc từng loại thẻ
  - `card_results` (`CardResult`): Quản lý kết quả / luận giải của từng thẻ theo chiều (`UPRIGHT`, `REVERSED`, `GENERAL`) và gói (`planCode`)
- `prisma/seed.ts` – Dữ liệu mẫu khởi tạo
- `src/services/prisma.service.ts` – Kết nối `PrismaClient` theo vòng đời LoopBack 4 (`LifeCycleObserver`)
- `src/controllers/card-type.controller.ts` – API `/api/card-types`
- `src/controllers/card.controller.ts` – API `/api/cards` & `/api/cards/draw`
- `src/controllers/card-result.controller.ts` – API `/api/card-results` & `/api/card-results/upsert`

## 2. Cài đặt & Khởi chạy

```bash
cd backend
cp .env.example .env
# Cập nhật DATABASE_URL trỏ tới PostgreSQL của bạn trong .env

npm install
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```

Mở Swagger UI Explorer để kiểm tra trực tiếp toàn bộ API tại:
- `http://localhost:3001/explorer`
- Health check: `GET http://localhost:3001/ping`
