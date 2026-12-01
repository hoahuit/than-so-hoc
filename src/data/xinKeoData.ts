export type KeoFace = 'am' | 'duong';
export type KeoOutcomeType = 'thuan' | 'cuoi' | 'am';
export type KeoTopic = 'general' | 'love' | 'career' | 'wealth' | 'peace';

export interface KeoTopicOption {
  id: KeoTopic;
  label: string;
  kanji: string;
  shortDesc: string;
  sampleWish: string;
}

export interface KeoOutcomeMeta {
  type: KeoOutcomeType;
  title: string;
  subtitle: string;
  kanji: string;
  badge: string;
  verdict: string;
  generalMeaning: string;
  advice: string;
  nextStep: string;
  badgeClass: string;
  accentClass: string;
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
}

export const KEO_TOPICS: KeoTopicOption[] = [
  {
    id: 'general',
    label: 'Tổng Quan',
    kanji: '神意',
    shortDesc: 'Hỏi ý trời cho dự định sắp tới',
    sampleWish: 'Xin hỏi việc con đang ấp ủ có thuận duyên để tiến hành lúc này không?',
  },
  {
    id: 'love',
    label: 'Tình Duyên',
    kanji: '縁結',
    shortDesc: 'Hỏi về nhân duyên & kết nối',
    sampleWish: 'Xin hỏi mối duyên hiện tại có nên tiếp tục mở lòng và tiến thêm một bước?',
  },
  {
    id: 'career',
    label: 'Công Việc',
    kanji: '仕事',
    shortDesc: 'Chuyển việc, dự án, thi cử',
    sampleWish: 'Xin hỏi hướng đi sự nghiệp sắp tới có phải lựa chọn đúng đắn cho con không?',
  },
  {
    id: 'wealth',
    label: 'Tài Lộc',
    kanji: '金運',
    shortDesc: 'Kinh doanh, đầu tư, cầu tài',
    sampleWish: 'Xin hỏi kế hoạch tài chính hoặc hợp tác này có mang lại hanh thông không?',
  },
  {
    id: 'peace',
    label: 'Gia Đạo',
    kanji: '家内',
    shortDesc: 'Bình an, sức khỏe, tâm tĩnh',
    sampleWish: 'Xin cầu gia đạo bình an, tâm trí sáng suốt vượt qua giai đoạn trăn trở.',
  },
];

export const KEO_OUTCOMES: Record<KeoOutcomeType, KeoOutcomeMeta> = {
  thuan: {
    type: 'thuan',
    title: 'Nhất Âm Nhất Dương · Keo Thuận',
    subtitle: 'Thánh Bôi (聖筊) — Âm Dương Hòa Hợp',
    kanji: '聖筊',
    badge: 'ĐƯỢC KEO · THUẬN DUYÊN',
    verdict: 'Thần linh chứng giám & gật đầu thuận ý',
    generalMeaning:
      'Một mảnh sấp (Âm) và một mảnh ngửa (Dương) tượng trưng cho sự cân bằng Âm Dương. Điều bạn đang thầm khấn đã chạm đúng nhịp thiên thời — con đường phía trước có ánh sáng dẫn lối.',
    advice:
      'Bạn có thể an tâm bắt tay vào thực hiện từng bước. Hãy giữ tâm thế khiêm nhường, làm việc chỉn chu để giữ trọn phúc khí của quẻ keo thuận.',
    nextStep: 'Không cần xin lại thêm lần nữa; hãy ghi nhớ lời khấn và hành động trong 7 ngày tới.',
    badgeClass: 'border-amber-400 bg-amber-50 text-amber-800',
    accentClass: 'from-temple-800 via-temple-700 to-amber-700',
  },
  cuoi: {
    type: 'cuoi',
    title: 'Song Dương · Keo Cười',
    subtitle: 'Tiếu Bôi (笑筊) — Hai Mặt Ngửa',
    kanji: '笑筊',
    badge: 'KEO CƯỜI · CẦN LÀM RÕ TÂM Ý',
    verdict: 'Thần linh mỉm cười — câu trả lời vốn đã nằm trong lòng bạn',
    generalMeaning:
      'Cả hai đồng keo cùng ngửa (Song Dương) mang ý nghĩa hoan hỷ nhưng chưa chốt quyết định. Thường xuất hiện khi lời khấn còn chung chung, bạn đang hỏi điều mình đã biết rõ, hoặc chưa thực sự tin vào lựa chọn của chính mình.',
    advice:
      'Hãy hít một hơi sâu, thu gọn câu hỏi thành một ý thật cụ thể (nên làm hay chưa nên làm ngay lúc này) rồi thành tâm gieo lại keo.',
    nextStep: 'Bạn có thể làm rõ lại điều khấn và xin lại (tối đa 3 keo trong một lần cầu).',
    badgeClass: 'border-brass-400 bg-brass-50 text-brass-800',
    accentClass: 'from-amber-600 via-brass-600 to-temple-700',
  },
  am: {
    type: 'am',
    title: 'Song Âm · Keo Úp',
    subtitle: 'Âm Bôi (陰筊) — Hai Mặt Sấp',
    kanji: '陰筊',
    badge: 'CHƯA ĐƯỢC KEO · TẠM DỪNG QUAN SÁT',
    verdict: 'Chưa phải thời điểm thuận lợi để cưỡng cầu',
    generalMeaning:
      'Hai mảnh keo cùng úp (Song Âm) là lời nhắc nhẹ nhàng nhưng dứt khoát: việc này còn ẩn số chưa lộ rõ, hoặc tâm thế hiện tại của bạn đang vội vã, dễ gặp trắc trở nếu ép tiến hành ngay.',
    advice:
      'Đừng buồn hay lo lắng — "chưa được keo" chính là một sự bảo vệ giúp bạn tránh bước hụt. Hãy tạm hoãn quyết định lớn, rà soát lại thông tin và chờ thời điểm tĩnh tâm hơn.',
    nextStep: 'Nếu vẫn còn băn khoăn, bạn có thể xin lại tối đa đủ 3 keo hoặc chuyển sang rút quẻ Omikuji để xem chi tiết căn nguyên.',
    badgeClass: 'border-temple-300 bg-temple-50 text-temple-900',
    accentClass: 'from-stone-700 via-temple-900 to-stone-800',
  },
};

const TOPIC_INTERPRETATIONS: Record<KeoTopic, Record<KeoOutcomeType, string[]>> = {
  general: {
    thuan: [
      'Thiên thời và nhân tâm đang đồng điệu. Dự định của bạn có nền tảng vững để khởi sự ngay từ bước nhỏ nhất.',
      'Nút thắt khiến bạn băn khoăn suốt mấy ngày qua sắp tự mở nhờ một sự trùng hợp hoặc quý nhân gợi ý.',
    ],
    cuoi: [
      'Bạn đang hỏi điều mà trực giác bên trong đã sớm có đáp án. Đừng quá cầu toàn — hãy chọn phương án khiến lòng nhẹ nhất.',
      'Lời khấn còn hơi rộng; hãy chốt rõ thời điểm (ví dụ: trong tháng này) rồi xin lại keo để thấy tín hiệu dứt khoát.',
    ],
    am: [
      'Thời điểm này nên thủ hơn công. Việc bạn định làm có chi tiết chưa chín muồi, chậm lại vài nhịp sẽ tránh được sai sót.',
      'Hãy lắng nghe lại cảm giác bất an nhỏ trong lòng; đừng vội ký kết hay hứa hẹn khi thông tin chưa đủ sáng.',
    ],
  },
  love: {
    thuan: [
      'Duyên lành đang mở cửa. Sự chân thành và dịu dàng của bạn lúc này sẽ chạm tới trái tim đối phương một cách tự nhiên.',
      'Khoảng cách hoặc hiểu lầm cũ có cơ hội được hóa giải nếu một trong hai chủ động mở lời bằng sự lắng nghe.',
    ],
    cuoi: [
      'Cả hai còn chút e dè hoặc giữ sĩ diện nên tín hiệu chưa rõ ràng. Hãy thành thật với cảm xúc của mình trước khi hỏi ý trời.',
      'Đừng thử lòng hay đoán ý quá nhiều; một cuộc trò chuyện thẳng thắn, nhẹ nhàng sẽ rõ hơn vạn lần suy đoán.',
    ],
    am: [
      'Chưa nên ép câu trả lời hay tiến quá nhanh lúc này. Cả hai cần thêm không gian riêng để nhìn lại nhu cầu thật sự của mình.',
      'Nếu đang phân vân giữa tiếp tục hay buông bớt kỳ vọng, quẻ khuyên bạn hãy ưu tiên giữ bình an cho chính mình trước.',
    ],
  },
  career: {
    thuan: [
      'Hướng đi sự nghiệp bạn đang nhắm tới là đúng đắn. Hãy tự tin đề xuất ý tưởng, nộp hồ sơ hoặc bắt tay triển khai kế hoạch.',
      'Nỗ lực âm thầm thời gian qua sắp được ghi nhận; đừng ngại nhận trách nhiệm mới vừa sức.',
    ],
    cuoi: [
      'Bạn đang phân vân giữa hai lựa chọn gần tương đương nhau. Hãy đặt tiêu chí dài hạn lên trước thay vì chỉ nhìn lợi ích ngắn hạn.',
      'Kế hoạch ổn nhưng cần thu gọn mục tiêu lại cho sắc nét hơn, rồi hãy gieo lại keo nếu còn lấn cấn.',
    ],
    am: [
      'Khoan vội nhảy việc hoặc thay đổi cấu trúc lớn ngay tuần này. Hãy kiểm tra kỹ hợp đồng, con số và phương án dự phòng.',
      'Có dấu hiệu quá tải ngầm; hãy củng cố nội lực và hoàn thành dứt điểm việc cũ trước khi mở mặt trận mới.',
    ],
  },
  wealth: {
    thuan: [
      'Tài khí lưu thông thuận lợi. Các khoản hợp tác minh bạch hoặc nguồn thu từ kỹ năng cá nhân có tín hiệu sinh lời tốt.',
      'Cơ hội nhỏ nhưng chắc chắn đang đến gần; giữ chữ tín sẽ kéo theo dòng tiền bền vững.',
    ],
    cuoi: [
      'Lợi nhuận có thể đến nhưng chưa lớn như kỳ vọng ban đầu, hoặc bạn đang tính toán hơi nhiều phương án cùng lúc.',
      'Hãy tách bạch giữa nhu cầu thực tế và tâm lý FOMO, sau đó hỏi lại một quyết định tài chính cụ thể.',
    ],
    am: [
      'Tuyệt đối tránh đầu tư theo cảm tính, vay mượn mạo hiểm hoặc tin vào lời hứa lợi nhuận cao bất thường trong giai đoạn này.',
      'Giữ chặt dòng tiền mặt và cắt bớt chi tiêu phát sinh sẽ giúp bạn vững vàng hơn nhiều.',
    ],
  },
  peace: {
    thuan: [
      'Gia đạo có quý nhân phù trợ, bầu không khí dần ấm áp và hòa thuận trở lại. Tâm an thì vạn sự tự khắc bình an.',
      'Những lo âu về sức khỏe hay chuyện trong nhà đang đi qua giai đoạn căng thẳng nhất để bước vào nhịp hồi phục.',
    ],
    cuoi: [
      'Mọi việc trong nhà thực chất không đáng ngại như bạn đang tự lo. Hãy bớt ôm đồm và chia sẻ gánh nặng với người thân.',
      'Một buổi sum họp nhẹ nhàng hoặc cuộc gọi hỏi thăm sẽ giải tỏa phần lớn suy nghĩ nặng nề.',
    ],
    am: [
      'Cần chú ý nghỉ ngơi, giữ nhịp sinh hoạt điều độ và tránh tranh cãi chuyện nhỏ trong gia đình khi mọi người đang mệt.',
      'Hãy lùi một bước để giữ hòa khí; sự nhẫn nại lúc này chính là phước lành lớn nhất cho gia đạo.',
    ],
  },
};

export function rollXinKeo(
  topic: KeoTopic,
  attempt: number,
  wish: string
): XinKeoThrowResult {
  // Authentic two-block probability:
  // Each block has 50% Âm, 50% Dương -> 50% Thuận (Âm+Dương), 25% Cười (Dương+Dương), 25% Âm (Âm+Âm)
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

  return {
    id: `keo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    leftBlock,
    rightBlock,
    outcome,
    topic,
    wish: wish.trim() || KEO_TOPICS.find((t) => t.id === topic)?.sampleWish || '',
    attempt,
    topicMessage,
    timestamp: new Date().toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
}
