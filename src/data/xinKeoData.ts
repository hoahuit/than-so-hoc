export type KeoFace = 'am' | 'duong';
export type KeoOutcomeType = 'thuan' | 'cuoi' | 'am';
export type KeoTopic = 'general' | 'love' | 'career' | 'wealth' | 'peace';

export interface KeoTopicOption {
  id: KeoTopic;
  label: string;
  hanzi: string;
  sampleWish: string;
}

export interface KeoOutcomeMeta {
  type: KeoOutcomeType;
  /** Short traditional name e.g. "Thánh Bôi" */
  shortTitle: string;
  /** Display title with Hanzi e.g. "Thánh Bôi – 圣杯" */
  displayTitle: string;
  /** Hanzi script matching specification */
  kanji: string;
  /** Result tag from specification e.g. "Được chấp thuận." */
  resultLabel: string;
  /** Short description from specification */
  shortDesc: string;
  /** Detailed verdict */
  verdict: string;
  generalMeaning: string;
  advice: string;
  nextStep: string;
  /** Canonical pair of block faces representing this outcome */
  previewFaces: [KeoFace, KeoFace];
}

export interface XinKeoThrowResult {
  id: string;
  leftBlock: KeoFace;
  rightBlock: KeoFace;
  outcome: KeoOutcomeType;
  topic: KeoTopic;
  wish: string;
  attempt: number;
  topicMessage: string;
  timestamp: string;
  dateLabel: string;
  createdAt: number;
  saved?: boolean;
}

export interface SavedPrayer {
  id: string;
  title: string;
  content: string;
  topic: KeoTopic;
  createdAt: number;
  updatedAt: number;
}

export interface SpiritualNote {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
}

export const KEO_TOPICS: KeoTopicOption[] = [
  {
    id: 'general',
    label: 'Hỏi Việc',
    hanzi: '問事',
    sampleWish: 'Con thành tâm xin hỏi dự định sắp tới có thuận duyên để tiến hành không?',
  },
  {
    id: 'wealth',
    label: 'Xin Lộc',
    hanzi: '求財',
    sampleWish: 'Con xin cầu tài lộc hanh thông, công việc kinh doanh thuận buồm xuôi gió.',
  },
  {
    id: 'career',
    label: 'Công Danh',
    hanzi: '功名',
    sampleWish: 'Con xin hỏi con đường sự nghiệp, thi cử sắp tới có gặp quý nhân phù trợ?',
  },
  {
    id: 'love',
    label: 'Nhân Duyên',
    hanzi: '姻緣',
    sampleWish: 'Con xin hỏi mối nhân duyên hiện tại có được hòa hợp, bền lâu hay chăng?',
  },
  {
    id: 'peace',
    label: 'Gia Đạo',
    hanzi: '平安',
    sampleWish: 'Con thành tâm cầu gia đạo bình an, sức khỏe dồi dào, tâm trí sáng suốt.',
  },
];

export const KEO_OUTCOMES: Record<KeoOutcomeType, KeoOutcomeMeta> = {
  cuoi: {
    type: 'cuoi',
    shortTitle: 'Tiếu Bôi',
    displayTitle: 'Tiếu Bôi – 笑杯',
    kanji: '笑杯',
    resultLabel: 'Chưa linh ứng',
    shortDesc: 'Xin lại, chưa có câu trả lời.',
    verdict: 'Hai mặt phẳng cùng ngửa — Chưa có câu trả lời dứt khoát',
    generalMeaning:
      'Hai miếng đồng keo cùng ngửa mặt phẳng (Song Dương) gọi là Tiếu Bôi. Thần linh mỉm cười trước lời khấn, thường vì câu hỏi còn chung chung hoặc lòng bạn đã có sẵn câu trả lời.',
    advice:
      'Hãy hít thở sâu, giữ tâm tĩnh và thu gọn lời nguyện thật rõ ràng, cụ thể vào một việc duy nhất rồi gieo lại keo.',
    nextStep: 'Thành tâm khấn lại rõ ý hơn và gieo tiếp để xin tín hiệu dứt khoát.',
    previewFaces: ['duong', 'duong'],
  },
  thuan: {
    type: 'thuan',
    shortTitle: 'Thánh Bôi',
    displayTitle: 'Thánh Bôi – 圣杯',
    kanji: '圣杯',
    resultLabel: 'Được chấp thuận',
    shortDesc: 'Điềm lành, có thể tiến hành.',
    verdict: 'Một đồng cong úp, một đồng phẳng ngửa — Âm Dương hòa hợp',
    generalMeaning:
      'Một đồng keo úp mặt cong (Âm) và một đồng keo ngửa mặt phẳng (Dương) tạo thế Âm Dương tương giao. Đây là Thánh Bôi — điềm lành xác nhận lời khấn đã được chứng giám.',
    advice:
      'Bạn có thể an tâm bắt đầu hoặc tiến hành dự định đã khấn. Hãy giữ lòng thiện lương, làm việc chỉn chu để giữ trọn cát khí.',
    nextStep: 'Không cần xin thêm cho cùng một việc; có thể lưu kết quả để ghi nhớ ngày lành.',
    previewFaces: ['am', 'duong'],
  },
  am: {
    type: 'am',
    shortTitle: 'Âm Bôi',
    displayTitle: 'Âm Bôi – 阴杯',
    kanji: '阴杯',
    resultLabel: 'Chưa thuận',
    shortDesc: 'Không nên, hãy cân nhắc lại.',
    verdict: 'Hai mặt cong cùng úp — Thời cơ chưa chín muồi',
    generalMeaning:
      'Cả hai miếng đồng keo cùng úp mặt cong (Song Âm) gọi là Âm Bôi. Đây là lời nhắc nhẹ nhàng nhưng rõ ràng rằng sự việc hiện tại chưa thuận lợi hoặc còn ẩn số chưa tường minh.',
    advice:
      'Không nên nóng vội cưỡng cầu. Hãy tạm hoãn quyết định quan trọng, rà soát kỹ các điều kiện thực tế và chờ thời điểm tĩnh tâm hơn.',
    nextStep: 'Bạn có thể cân nhắc lại phương án hoặc nghỉ ngơi rồi thành tâm xin keo vào dịp khác.',
    previewFaces: ['am', 'am'],
  },
};

/** Ordered list matching the 3 rows required on Home Screen */
export const HOME_OUTCOME_ORDER: KeoOutcomeType[] = ['cuoi', 'thuan', 'am'];

const TOPIC_INTERPRETATIONS: Record<KeoTopic, Record<KeoOutcomeType, string[]>> = {
  general: {
    thuan: [
      'Thiên thời và nhân tâm đang hòa hợp. Dự định bạn đang ấp ủ có nền tảng vững để khởi sự thuận lợi.',
      'Những băn khoăn trong lòng sắp được tháo gỡ nhờ sự sáng suốt và cơ duyên đúng lúc.',
    ],
    cuoi: [
      'Lời khấn còn hơi rộng nên tín hiệu chưa chốt. Hãy thu gọn vào một lựa chọn cụ thể rồi xin lại.',
      'Trực giác bên trong bạn vốn đã nghiêng về một hướng; hãy tĩnh tâm xác định lại điều mình thật sự mong muốn.',
    ],
    am: [
      'Thời điểm này nên thủ hơn công. Việc bạn định làm có chi tiết chưa chín muồi, chậm lại một nhịp sẽ an toàn hơn.',
      'Khoan vội quyết định hay hứa hẹn ngay lúc này; hãy quan sát thêm tình hình trước khi bước tiếp.',
    ],
  },
  wealth: {
    thuan: [
      'Tài khí lưu thông thuận lợi. Các kế hoạch hợp tác minh bạch hoặc nguồn thu từ nỗ lực chân chính có dấu hiệu khởi sắc.',
      'Cơ hội lộc nhỏ mà chắc đang đến gần; giữ chữ tín sẽ mở ra dòng tài lộc bền vững.',
    ],
    cuoi: [
      'Bạn đang tính toán nhiều phương án cùng lúc nên ý nguyện chưa quy tụ. Hãy hỏi riêng từng khoản việc cụ thể.',
      'Cần tách bạch kỳ vọng nhất thời và giá trị thực tế trước khi xin lại keo cầu tài.',
    ],
    am: [
      'Tránh đầu tư theo cảm tính hoặc mạo hiểm nguồn vốn trong lúc này. Giữ vững nền tảng tài chính là thượng sách.',
      'Chưa phải thời điểm thích hợp để mở rộng chi tiêu lớn; hãy chờ cơ hội rõ ràng hơn.',
    ],
  },
  career: {
    thuan: [
      'Hướng đi công danh bạn chọn đang thuận lý. Hãy tự tin triển khai kế hoạch hoặc mạnh dạn nắm bắt cơ hội mới.',
      'Công sức bền bỉ thời gian qua sắp được ghi nhận xứng đáng.',
    ],
    cuoi: [
      'Bạn còn phân vân giữa hai ngã rẽ tương đương. Hãy đặt mục tiêu dài hạn lên trước rồi thành tâm hỏi lại.',
      'Kế hoạch ổn nhưng cần chốt mốc thời gian rõ ràng hơn.',
    ],
    am: [
      'Khoan vội thay đổi lớn về công việc trong thời gian ngắn trước mắt. Hãy củng cố nội lực và kiểm tra kỹ giấy tờ.',
      'Đừng để áp lực thúc ép đưa ra quyết định vội vàng.',
    ],
  },
  love: {
    thuan: [
      'Duyên lành đang mở lối. Sự chân thành và dịu dàng sẽ giúp hai người thấu hiểu và gắn kết sâu sắc hơn.',
      'Những hiểu lầm cũ có cơ hội được hóa giải bằng một cuộc trò chuyện cởi mở.',
    ],
    cuoi: [
      'Tình cảm còn chút e dè chưa nói hết thành lời. Hãy lắng nghe thật lòng mình trước khi hỏi lại.',
      'Không cần đoán ý quá nhiều; sự chân thật nhẹ nhàng sẽ làm rõ mọi điều.',
    ],
    am: [
      'Chưa nên thúc ép câu trả lời hay tiến quá vội. Cả hai cần thêm khoảng lặng để thấu hiểu nhau hơn.',
      'Hãy ưu tiên giữ tâm bình an cho chính mình trước khi kỳ vọng vào sự thay đổi từ bên ngoài.',
    ],
  },
  peace: {
    thuan: [
      'Gia đạo có phước lành che chở, không khí dần ấm áp và hòa thuận. Tâm an thì vạn sự tự khắc bình yên.',
      'Những trăn trở gần đây đang đi qua giai đoạn căng thẳng nhất để bước vào nhịp hồi phục.',
    ],
    cuoi: [
      'Mọi chuyện thực chất nhẹ nhàng hơn nỗi lo trong tâm trí bạn. Hãy chia sẻ với người thân để lòng thư thái.',
      'Một lời hỏi thăm ân cần sẽ giúp gia đạo thêm ấm áp.',
    ],
    am: [
      'Cần chú ý giữ gìn sức khỏe, nghỉ ngơi điều độ và nhẫn nại giữ hòa khí trong nhà.',
      'Lùi một bước để giữ bình yên chính là phước đức lớn nhất lúc này.',
    ],
  },
};

export function rollXinKeo(
  topic: KeoTopic,
  attempt: number,
  wish: string
): XinKeoThrowResult {
  const leftBlock: KeoFace = Math.random() < 0.5 ? 'am' : 'duong';
  const rightBlock: KeoFace = Math.random() < 0.5 ? 'am' : 'duong';

  let outcome: KeoOutcomeType;
  if (leftBlock !== rightBlock) {
    outcome = 'thuan';
  } else if (leftBlock === 'duong') {
    outcome = 'cuoi';
  } else {
    outcome = 'am';
  }

  const messages = TOPIC_INTERPRETATIONS[topic][outcome];
  const topicMessage = messages[Math.floor(Math.random() * messages.length)];
  const now = new Date();

  return {
    id: `keo-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
    leftBlock,
    rightBlock,
    outcome,
    topic,
    wish: wish.trim() || KEO_TOPICS.find((t) => t.id === topic)?.sampleWish || '',
    attempt,
    topicMessage,
    timestamp: now.toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    dateLabel: now.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }),
    createdAt: now.getTime(),
  };
}

const HISTORY_KEY = 'xin_keo_xin_loc_history_v2';
const PRAYERS_KEY = 'xin_keo_xin_loc_prayers_v2';
const NOTES_KEY = 'xin_keo_xin_loc_notes_v2';

export const DEFAULT_PRAYERS: SavedPrayer[] = [
  {
    id: 'prayer-default-1',
    title: 'Cầu bình an & hanh thông',
    content: 'Con thành tâm kính lạy chư vị tôn thần, xin soi đường chỉ lối cho việc con sắp tiến hành được hanh thông, thuận lợi và bình an.',
    topic: 'general',
    createdAt: 1700000000000,
    updatedAt: 1700000000000,
  },
  {
    id: 'prayer-default-2',
    title: 'Xin lộc buôn bán, tài lộc',
    content: 'Kính xin bề trên gia hộ cho công việc làm ăn, tài lộc trong tháng tới được thuận buồm xuôi gió, gặp nhiều quý nhân.',
    topic: 'wealth',
    createdAt: 1700000001000,
    updatedAt: 1700000001000,
  },
  {
    id: 'prayer-default-3',
    title: 'Cầu gia đạo yên ấm',
    content: 'Con xin cầu cho gia đình trong ấm ngoài êm, cha mẹ và người thân đều mạnh khỏe, tai qua nạn khỏi.',
    topic: 'peace',
    createdAt: 1700000002000,
    updatedAt: 1700000002000,
  },
];

export const DEFAULT_NOTES: SpiritualNote[] = [
  {
    id: 'note-default-1',
    title: 'Nghi thức trước khi xin keo',
    content: 'Rửa tay sạch, giữ tâm tĩnh lặng, khấn rõ họ tên và một điều cầu xin cụ thể trước khi gieo đài keo.',
    createdAt: 1700000000000,
    updatedAt: 1700000000000,
  },
];

export function loadKeoHistory(): XinKeoThrowResult[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as XinKeoThrowResult[]) : [];
  } catch {
    return [];
  }
}

export function saveKeoHistory(items: XinKeoThrowResult[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 50)));
  } catch {
    // ignore storage quota errors
  }
}

export function loadSavedPrayers(): SavedPrayer[] {
  try {
    const raw = localStorage.getItem(PRAYERS_KEY);
    if (!raw) return DEFAULT_PRAYERS;
    const parsed = JSON.parse(raw) as SavedPrayer[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_PRAYERS;
  } catch {
    return DEFAULT_PRAYERS;
  }
}

export function savePrayersList(items: SavedPrayer[]): void {
  try {
    localStorage.setItem(PRAYERS_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export function loadSpiritualNotes(): SpiritualNote[] {
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    if (!raw) return DEFAULT_NOTES;
    const parsed = JSON.parse(raw) as SpiritualNote[];
    return Array.isArray(parsed) ? parsed : DEFAULT_NOTES;
  } catch {
    return DEFAULT_NOTES;
  }
}

export function saveSpiritualNotes(items: SpiritualNote[]): void {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}
