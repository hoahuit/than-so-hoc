-- CreateEnum
CREATE TYPE "ResultOrientation" AS ENUM ('UPRIGHT', 'REVERSED', 'GENERAL');

-- CreateTable
CREATE TABLE "card_types" (
    "id" SERIAL NOT NULL,
    "code" VARCHAR(64) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "description" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "card_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cards" (
    "id" SERIAL NOT NULL,
    "card_type_id" INTEGER NOT NULL,
    "code" VARCHAR(64) NOT NULL,
    "number" INTEGER,
    "numeral" VARCHAR(24),
    "name_en" VARCHAR(150),
    "name_vi" VARCHAR(180) NOT NULL,
    "archetype" VARCHAR(255),
    "element" VARCHAR(80),
    "image_url" VARCHAR(500),
    "accent_color" VARCHAR(32),
    "rank" VARCHAR(60),
    "kanji_rank" VARCHAR(20),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "card_results" (
    "id" SERIAL NOT NULL,
    "card_id" INTEGER NOT NULL,
    "orientation" "ResultOrientation" NOT NULL DEFAULT 'UPRIGHT',
    "plan_code" VARCHAR(50) NOT NULL DEFAULT 'general',
    "title" VARCHAR(200),
    "summary" TEXT,
    "keywords" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "mirror_mood" TEXT NOT NULL,
    "career_insight" TEXT NOT NULL,
    "love_insight" TEXT NOT NULL,
    "wealth_insight" TEXT,
    "health_insight" TEXT,
    "closing_advice" TEXT NOT NULL,
    "poem" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "scores" JSONB,
    "deep_unlock" JSONB,
    "is_free_preview" BOOLEAN NOT NULL DEFAULT true,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "card_results_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "card_types_code_key" ON "card_types"("code");

-- CreateIndex
CREATE INDEX "card_types_is_active_sort_order_idx" ON "card_types"("is_active", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "cards_code_key" ON "cards"("code");

-- CreateIndex
CREATE INDEX "cards_card_type_id_is_active_sort_order_idx" ON "cards"("card_type_id", "is_active", "sort_order");

-- CreateIndex
CREATE INDEX "card_results_card_id_orientation_plan_code_idx" ON "card_results"("card_id", "orientation", "plan_code");

-- CreateIndex
CREATE UNIQUE INDEX "card_results_card_id_orientation_plan_code_key" ON "card_results"("card_id", "orientation", "plan_code");

-- AddForeignKey
ALTER TABLE "cards" ADD CONSTRAINT "cards_card_type_id_fkey" FOREIGN KEY ("card_type_id") REFERENCES "card_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "card_results" ADD CONSTRAINT "card_results_card_id_fkey" FOREIGN KEY ("card_id") REFERENCES "cards"("id") ON DELETE CASCADE ON UPDATE CASCADE;
