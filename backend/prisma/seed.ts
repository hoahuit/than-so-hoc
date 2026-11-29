import fs from 'fs';
import path from 'path';
import {PrismaClient, ResultOrientation} from '@prisma/client';

const prisma = new PrismaClient();

interface SeedTarotCard {
  id: number;
  numeral: string;
  nameEn: string;
  nameVi: string;
  archetype: string;
  element: string;
  accentHex: string;
  keywordsUpright: string[];
  keywordsReversed: string[];
  upright: {mood: string; career: string; love: string; advice: string};
  reversed: {mood: string; career: string; love: string; advice: string};
}

interface SeedOmikujiCard {
  id: number;
  stickNumber: number;
  rank: string;
  kanjiRank: string;
  title: string;
  theme: string;
  summary: string;
  poem: string[];
  meaning: string;
  advice: string;
  mirrorMood?: string;
  careerInsight?: string;
  loveInsight?: string;
  closingAdvice?: string;
  deepUnlock?: {rootCause: string; next30Days: string; actionSteps: string[]};
  aspects: {love: string; career: string; wealth: string; health: string};
  scores: {love: number; career: number; wealth: number; health: number};
  numerology: {
    luckyNumber: number;
    destinyNumber: number;
    color: string;
    direction: string;
    amulet: string;
  };
  suitablePlans: string[];
}

interface SeedLuckyCard {
  num: number;
  colorName: string;
  hex: string;
  element: string;
  direction: string;
  amulet: string;
  advice: string;
}

interface SeedNumerologyCard {
  num: number;
  archetype: string;
  element: string;
  personality: string;
  careerPath: string;
  loveAdvice: string;
}

interface SeedPayload {
  tarot: SeedTarotCard[];
  omikuji: SeedOmikujiCard[];
  luckyNumbers: SeedLuckyCard[];
  numerology: SeedNumerologyCard[];
}

async function main() {
  const raw = fs.readFileSync(path.join(__dirname, 'seed-data.json'), 'utf8');
  const payload = JSON.parse(raw) as SeedPayload;

  // 1. Upsert Card Types
  const tarotType = await prisma.cardType.upsert({
    where: {code: 'TAROT_MAJOR'},
    update: {
      name: 'Bài Tarot Major Arcana',
      description: '22 lá Ẩn Chính Rider-Waite-Smith hỗ trợ chiều Xuôi và Ngược.',
      sortOrder: 1,
      isActive: true,
    },
    create: {
      code: 'TAROT_MAJOR',
      name: 'Bài Tarot Major Arcana',
      description: '22 lá Ẩn Chính Rider-Waite-Smith hỗ trợ chiều Xuôi và Ngược.',
      sortOrder: 1,
    },
  });

  const omikujiType = await prisma.cardType.upsert({
    where: {code: 'OMIKUJI_STICK'},
    update: {
      name: 'Quẻ Số Omikuji',
      description: 'Thẻ xăm truyền thống Nhật Bản chia theo 4 lớp nội dung & từng gói ý nguyện.',
      sortOrder: 2,
      isActive: true,
    },
    create: {
      code: 'OMIKUJI_STICK',
      name: 'Quẻ Số Omikuji',
      description: 'Thẻ xăm truyền thống Nhật Bản chia theo 4 lớp nội dung & từng gói ý nguyện.',
      sortOrder: 2,
    },
  });

  const luckyType = await prisma.cardType.upsert({
    where: {code: 'LUCKY_NUMBER'},
    update: {
      name: 'Số May Mắn Hôm Nay',
      description: 'Con số may mắn, màu cát tường, phương hướng, vật phẩm và ngũ hành mỗi ngày.',
      sortOrder: 3,
      isActive: true,
    },
    create: {
      code: 'LUCKY_NUMBER',
      name: 'Số May Mắn Hôm Nay',
      description: 'Con số may mắn, màu cát tường, phương hướng, vật phẩm và ngũ hành mỗi ngày.',
      sortOrder: 3,
    },
  });

  const numerologyType = await prisma.cardType.upsert({
    where: {code: 'NUMEROLOGY_NUMBER'},
    update: {
      name: 'Thần Số Học Pythagoras',
      description: 'Luận giải Số Chủ Đạo (1–9, 11, 22, 33) theo hệ thống Pythagoras.',
      sortOrder: 4,
      isActive: true,
    },
    create: {
      code: 'NUMEROLOGY_NUMBER',
      name: 'Thần Số Học Pythagoras',
      description: 'Luận giải Số Chủ Đạo (1–9, 11, 22, 33) theo hệ thống Pythagoras.',
      sortOrder: 4,
    },
  });

  await prisma.cardType.upsert({
    where: {code: 'OMAMORI_CHARM'},
    update: {},
    create: {
      code: 'OMAMORI_CHARM',
      name: 'Bùa May Mắn Omamori',
      description: 'Mẫu bùa bình an và hình nền cá nhân tặng kèm sau khi rút xăm.',
      sortOrder: 5,
    },
  });

  // 2. Seed all 22 Tarot Major Arcana cards + 44 results
  for (const t of payload.tarot) {
    const code = `TAROT-${String(t.id).padStart(2, '0')}`;
    const imageUrl = `/images/tarot/${String(t.id).padStart(2, '0')}.png`;

    const card = await prisma.card.upsert({
      where: {code},
      update: {
        cardTypeId: tarotType.id,
        number: t.id,
        numeral: t.numeral,
        nameEn: t.nameEn,
        nameVi: t.nameVi,
        archetype: t.archetype,
        element: t.element,
        imageUrl,
        accentColor: t.accentHex,
        sortOrder: t.id,
        isActive: true,
      },
      create: {
        cardTypeId: tarotType.id,
        code,
        number: t.id,
        numeral: t.numeral,
        nameEn: t.nameEn,
        nameVi: t.nameVi,
        archetype: t.archetype,
        element: t.element,
        imageUrl,
        accentColor: t.accentHex,
        sortOrder: t.id,
      },
    });

    await prisma.cardResult.upsert({
      where: {
        cardId_orientation_planCode: {
          cardId: card.id,
          orientation: ResultOrientation.UPRIGHT,
          planCode: 'general',
        },
      },
      update: {
        title: `${t.nameEn} (Xuôi)`,
        summary: t.archetype,
        keywords: t.keywordsUpright,
        mirrorMood: t.upright.mood,
        careerInsight: t.upright.career,
        loveInsight: t.upright.love,
        closingAdvice: t.upright.advice,
        isActive: true,
      },
      create: {
        cardId: card.id,
        orientation: ResultOrientation.UPRIGHT,
        planCode: 'general',
        title: `${t.nameEn} (Xuôi)`,
        summary: t.archetype,
        keywords: t.keywordsUpright,
        mirrorMood: t.upright.mood,
        careerInsight: t.upright.career,
        loveInsight: t.upright.love,
        closingAdvice: t.upright.advice,
      },
    });

    await prisma.cardResult.upsert({
      where: {
        cardId_orientation_planCode: {
          cardId: card.id,
          orientation: ResultOrientation.REVERSED,
          planCode: 'general',
        },
      },
      update: {
        title: `${t.nameEn} (Ngược)`,
        summary: t.archetype,
        keywords: t.keywordsReversed,
        mirrorMood: t.reversed.mood,
        careerInsight: t.reversed.career,
        loveInsight: t.reversed.love,
        closingAdvice: t.reversed.advice,
        isActive: true,
      },
      create: {
        cardId: card.id,
        orientation: ResultOrientation.REVERSED,
        planCode: 'general',
        title: `${t.nameEn} (Ngược)`,
        summary: t.archetype,
        keywords: t.keywordsReversed,
        mirrorMood: t.reversed.mood,
        careerInsight: t.reversed.career,
        loveInsight: t.reversed.love,
        closingAdvice: t.reversed.advice,
      },
    });
  }

  // 3. Seed all 8 Omikuji sticks + results for each suitable plan
  for (let idx = 0; idx < payload.omikuji.length; idx++) {
    const o = payload.omikuji[idx];
    const code = `OMIKUJI-${String(o.stickNumber).padStart(2, '0')}`;

    const card = await prisma.card.upsert({
      where: {code},
      update: {
        cardTypeId: omikujiType.id,
        number: o.stickNumber,
        numeral: `Quẻ số ${o.stickNumber}`,
        nameVi: o.title,
        archetype: o.theme,
        rank: o.rank,
        kanjiRank: o.kanjiRank,
        accentColor: '#a33a24',
        sortOrder: idx + 1,
        isActive: true,
      },
      create: {
        cardTypeId: omikujiType.id,
        code,
        number: o.stickNumber,
        numeral: `Quẻ số ${o.stickNumber}`,
        nameVi: o.title,
        archetype: o.theme,
        rank: o.rank,
        kanjiRank: o.kanjiRank,
        accentColor: '#a33a24',
        sortOrder: idx + 1,
      },
    });

    const deepJson = {
      ...(o.deepUnlock ?? {}),
      meta: o.numerology,
    };

    for (const planCode of o.suitablePlans) {
      await prisma.cardResult.upsert({
        where: {
          cardId_orientation_planCode: {
            cardId: card.id,
            orientation: ResultOrientation.GENERAL,
            planCode,
          },
        },
        update: {
          title: o.title,
          summary: o.summary,
          keywords: [o.rank, o.theme],
          mirrorMood: o.mirrorMood ?? o.meaning,
          careerInsight: o.careerInsight ?? o.aspects.career,
          loveInsight: o.loveInsight ?? o.aspects.love,
          wealthInsight: o.aspects.wealth,
          healthInsight: o.aspects.health,
          closingAdvice: o.closingAdvice ?? o.advice,
          poem: o.poem,
          scores: o.scores,
          deepUnlock: deepJson,
          lockedSections: ['career', 'love', 'advice', 'deep'],
          isFreePreview: true,
          isActive: true,
        },
        create: {
          cardId: card.id,
          orientation: ResultOrientation.GENERAL,
          planCode,
          title: o.title,
          summary: o.summary,
          keywords: [o.rank, o.theme],
          mirrorMood: o.mirrorMood ?? o.meaning,
          careerInsight: o.careerInsight ?? o.aspects.career,
          loveInsight: o.loveInsight ?? o.aspects.love,
          wealthInsight: o.aspects.wealth,
          healthInsight: o.aspects.health,
          closingAdvice: o.closingAdvice ?? o.advice,
          poem: o.poem,
          scores: o.scores,
          deepUnlock: deepJson,
          lockedSections: ['career', 'love', 'advice', 'deep'],
          isFreePreview: true,
        },
      });
    }
  }

  // 4. Seed Lucky Numbers (Số May Mắn Hôm Nay)
  for (let idx = 0; idx < payload.luckyNumbers.length; idx++) {
    const lk = payload.luckyNumbers[idx];
    const code = `LUCKY-${String(lk.num).padStart(2, '0')}`;

    const card = await prisma.card.upsert({
      where: {code},
      update: {
        cardTypeId: luckyType.id,
        number: lk.num,
        numeral: `Số ${lk.num}`,
        nameVi: lk.colorName,
        archetype: lk.direction,
        element: lk.element,
        accentColor: lk.hex,
        rank: lk.amulet,
        sortOrder: idx + 1,
        isActive: true,
      },
      create: {
        cardTypeId: luckyType.id,
        code,
        number: lk.num,
        numeral: `Số ${lk.num}`,
        nameVi: lk.colorName,
        archetype: lk.direction,
        element: lk.element,
        accentColor: lk.hex,
        rank: lk.amulet,
        sortOrder: idx + 1,
      },
    });

    await prisma.cardResult.upsert({
      where: {
        cardId_orientation_planCode: {
          cardId: card.id,
          orientation: ResultOrientation.GENERAL,
          planCode: 'general',
        },
      },
      update: {
        title: lk.colorName,
        summary: lk.advice,
        keywords: [lk.element.split('(')[0].trim(), lk.colorName],
        mirrorMood: lk.advice,
        careerInsight: lk.direction,
        loveInsight: lk.amulet,
        closingAdvice: lk.advice,
        isActive: true,
      },
      create: {
        cardId: card.id,
        orientation: ResultOrientation.GENERAL,
        planCode: 'general',
        title: lk.colorName,
        summary: lk.advice,
        keywords: [lk.element.split('(')[0].trim(), lk.colorName],
        mirrorMood: lk.advice,
        careerInsight: lk.direction,
        loveInsight: lk.amulet,
        closingAdvice: lk.advice,
      },
    });
  }

  // 5. Seed Numerology Numbers (Thần Số Học Pythagoras)
  for (let idx = 0; idx < payload.numerology.length; idx++) {
    const nm = payload.numerology[idx];
    const code = `NUM-${String(nm.num).padStart(2, '0')}`;

    const card = await prisma.card.upsert({
      where: {code},
      update: {
        cardTypeId: numerologyType.id,
        number: nm.num,
        numeral: `Số ${nm.num}`,
        nameVi: nm.archetype,
        element: nm.element,
        accentColor: '#d43c50',
        sortOrder: idx + 1,
        isActive: true,
      },
      create: {
        cardTypeId: numerologyType.id,
        code,
        number: nm.num,
        numeral: `Số ${nm.num}`,
        nameVi: nm.archetype,
        element: nm.element,
        accentColor: '#d43c50',
        sortOrder: idx + 1,
      },
    });

    await prisma.cardResult.upsert({
      where: {
        cardId_orientation_planCode: {
          cardId: card.id,
          orientation: ResultOrientation.GENERAL,
          planCode: 'general',
        },
      },
      update: {
        title: nm.archetype,
        summary: nm.personality,
        keywords: ['Đỏ Chu Sa', 'Vàng Hoàng Kim', 'Tím Trăng Máu'],
        mirrorMood: nm.personality,
        careerInsight: nm.careerPath,
        loveInsight: nm.loveAdvice,
        closingAdvice: nm.loveAdvice,
        isActive: true,
      },
      create: {
        cardId: card.id,
        orientation: ResultOrientation.GENERAL,
        planCode: 'general',
        title: nm.archetype,
        summary: nm.personality,
        keywords: ['Đỏ Chu Sa', 'Vàng Hoàng Kim', 'Tím Trăng Máu'],
        mirrorMood: nm.personality,
        careerInsight: nm.careerPath,
        loveInsight: nm.loveAdvice,
        closingAdvice: nm.loveAdvice,
      },
    });
  }

  console.log(
    `Seeded successfully: ${payload.tarot.length} Tarot, ${payload.omikuji.length} Omikuji, ${payload.luckyNumbers.length} Lucky Numbers, ${payload.numerology.length} Numerology.`
  );
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
