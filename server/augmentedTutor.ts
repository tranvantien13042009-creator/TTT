import {
  Type,
  ThinkingLevel,
  FunctionCallingConfigMode,
  type GoogleGenAI,
  type FunctionDeclaration,
} from '@google/genai';
import {
  COUNSELOR_CLINICAL_PRINCIPLES,
  searchPsychologyKnowledgeBase,
  formatRetrievalResultForLLM,
  normalizeVi,
} from './psychologyKnowledgeBase.ts';
import {
  TUTOR_KB_META,
  searchTutorKnowledgeBase,
  formatTutorRetrievalForLLM,
} from './tutorKnowledgeBase.ts';
import {
  readTutorMemories,
  upsertTutorMemory,
  evaluateMathExpression,
  type TutorMemoryItem,
} from './tutorTools.ts';
import {
  getWeatherEnvironment,
  searchGoogleMapsPlaces,
  getStudentSchoolContext,
} from './counselorTools.ts';
import type { AugmentationTrace } from './augmentedCounselor.ts';

export interface RunAugmentedTutorParams {
  ai: GoogleGenAI | null;
  db: any;
  onSaveDb: () => void;
  messages: Array<{ role: string; content: string }>;
  query: string;
  subject?: string;
  grade?: string;
  tone?: string;
  language?: string;
  moodLogs?: any[];
  userLocation?: {
    latitude?: number;
    longitude?: number;
    cityName?: string;
  };
  timeoutMs?: number;
}

export interface RunAugmentedTutorResult {
  reply: string;
  source: 'gemini' | 'groq' | 'fallback';
  augmentationTrace: AugmentationTrace;
  memories: TutorMemoryItem[];
  error?: string;
}

const TUTOR_TOOL_LABELS: Record<string, string> = {
  search_math_dgdl_kb: 'Retrieval: Kho Lý thuyết Toán ĐGNL (Thầy Bùi Văn Công)',
  search_psychology_kb: 'Retrieval: Phong cách Bác sĩ Tâm lý THPT (Sẻ chia)',
  read_tutor_memory: 'Memory (Read): Đọc hồ sơ vấn đề học tập đã lưu',
  save_tutor_memory: 'Memory (Write): Ghi nhớ khó khăn & mục tiêu mới',
  calculate_math_expression: 'Tool: Máy tính kiểm chứng biểu thức toán học',
  get_student_study_context: 'Tool: Ngữ cảnh Bài tập, Lịch thi & Thời khóa biểu StudyFlow',
  get_weather_environment: 'Tool: Thời tiết & Môi trường thực tế',
  search_google_maps_places: 'Tool: Google Maps tìm thư viện / không gian học',
};

const TUTOR_FUNCTION_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: 'search_math_dgdl_kb',
    description:
      'Truy xuất (Retrieval) công thức chuẩn, phương pháp giải logic, lỗi sai thường gặp và ví dụ mẫu từ 47 chuyên đề "Luyện Thi ĐGNL ĐHQG TP.HCM - Phần Toán Học (Thầy Bùi Văn Công)".',
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: {
          type: Type.STRING,
          description:
            'Nội dung bài toán, công thức hoặc tên chuyên đề cần tra cứu (vd: "xác suất có điều kiện Bayes", "tiệm cận xiên", "góc nhị diện", "nhị thức Newton", "phương trình mặt cầu").',
        },
        topic_hint: {
          type: Type.STRING,
          description: 'Tên chương hoặc số bài nếu biết (vd: "Bài 12", "Oxyz", "Giải tích").',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'search_psychology_kb',
    description:
      'Truy xuất (Retrieval) phong cách sẻ chia tinh tế, thấu cảm của Bác sĩ Tâm lý dành cho học sinh THPT khi học sinh bày tỏ áp lực thi cử, điểm kém, mệt mỏi, mất tự tin hoặc tâm sự cá nhân.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: {
          type: Type.STRING,
          description: 'Tình huống tâm lý hoặc áp lực học tập học sinh đang chia sẻ.',
        },
        theme_hint: {
          type: Type.STRING,
          description: 'Từ khóa chủ đề tâm lý (nếu có).',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'read_tutor_memory',
    description:
      'Đọc (Memory Read) danh sách các vấn đề học tập, lỗ hổng kiến thức, lỗi sai hay gặp, mục tiêu kỳ thi và tâm sự từ các cuộc trò chuyện trước của học sinh.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        keyword: {
          type: Type.STRING,
          description: 'Từ khóa lọc chuyên đề hoặc vấn đề (để trống để lấy toàn bộ hồ sơ gần nhất).',
        },
      },
    },
  },
  {
    name: 'save_tutor_memory',
    description:
      'Lưu hoặc cập nhật (Memory Write) lỗ hổng kiến thức, dạng bài học sinh còn yếu/hay sai, mục tiêu điểm số hoặc áp lực học tập vừa chia sẻ để những lần học sau gia sư luôn nhớ và kèm sát.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        topic: {
          type: Type.STRING,
          description: 'Tên ngắn gọn vấn đề/chuyên đề (vd: "Hay quên ĐKXĐ bất phương trình Logarit", "Ôn thi ĐGNL phần Xác suất Bayes", "Mất tự tin vì điểm Toán thấp").',
        },
        subject: {
          type: Type.STRING,
          description: 'Môn học liên quan (mặc định "Toán học" hoặc môn học sinh đang hỏi).',
        },
        summary: {
          type: Type.STRING,
          description: 'Tóm tắt súc tích điều học sinh vừa nêu hoặc khó khăn phát hiện trong phiên này.',
        },
        weaknesses: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Các điểm yếu, lỗi sai cụ thể cần khắc phục.',
        },
        goals_or_exams: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Kỳ thi mục tiêu hoặc mốc cần đạt (vd: "ĐGNL ĐHQG TP.HCM", "Kiểm tra giữa kỳ").',
        },
        next_steps: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Các bước ôn tập hoặc hành động tiếp theo đã thống nhất.',
        },
        severity: {
          type: Type.STRING,
          description: 'Mức độ ưu tiên cần kèm cặp: "low", "moderate", hoặc "high".',
        },
      },
      required: ['topic', 'summary'],
    },
  },
  {
    name: 'calculate_math_expression',
    description:
      'Công cụ tính toán đại số & xác suất chính xác tuyệt đối (hỗ trợ +, -, *, /, ^, sqrt, sin, cos, tan, ln, log(base, x), log10, log2, C(n,k), A(n,k), n!). Luôn gọi tool này để kiểm chứng các phép tính số học phức tạp, tổ hợp hay xác suất trước khi kết luận đáp số.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        expression: {
          type: Type.STRING,
          description: 'Biểu thức toán học cần tính, vd: "C(9,3) - C(4,3)", "(0.01*0.99)/(0.01*0.99 + 0.99*0.05)", "sqrt(3^2 + (-4)^2)".',
        },
      },
      required: ['expression'],
    },
  },
  {
    name: 'get_student_study_context',
    description:
      'Đọc ngữ cảnh học tập thực tế của học sinh trên StudyFlow (bài tập chưa hoàn thành, kỳ thi sắp tới, thời khóa biểu và tâm trạng gần đây).',
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
  {
    name: 'get_weather_environment',
    description:
      'Tra cứu thời tiết thực tế (nhiệt độ, độ ẩm) tại vị trí học sinh khi học sinh nhắc đến mệt vì thời tiết hoặc muốn đổi không gian học.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        location: {
          type: Type.STRING,
          description: 'Tên thành phố/tỉnh.',
        },
      },
    },
  },
  {
    name: 'search_google_maps_places',
    description:
      'Tìm thư viện, nhà sách, quán cà phê học bài yên tĩnh trên Google Maps khi học sinh muốn tìm chỗ tự học hiệu quả.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: {
          type: Type.STRING,
          description: 'Từ khóa địa điểm (vd: "thư viện yên tĩnh", "quán cà phê học bài").',
        },
        location: {
          type: Type.STRING,
          description: 'Thành phố hoặc khu vực.',
        },
      },
      required: ['query'],
    },
  },
];

function toOpenAITools(decls: FunctionDeclaration[]) {
  const convertSchema = (schema: any): any => {
    if (!schema) return undefined;
    const typeMap: Record<string, string> = {
      OBJECT: 'object',
      STRING: 'string',
      ARRAY: 'array',
      NUMBER: 'number',
      INTEGER: 'integer',
      BOOLEAN: 'boolean',
    };
    const out: any = {};
    if (schema.type) {
      out.type = typeMap[String(schema.type)] || String(schema.type).toLowerCase();
    }
    if (schema.description) out.description = schema.description;
    if (schema.properties) {
      out.properties = {};
      for (const [k, v] of Object.entries(schema.properties)) {
        out.properties[k] = convertSchema(v);
      }
    }
    if (schema.items) out.items = convertSchema(schema.items);
    if (Array.isArray(schema.required)) out.required = schema.required;
    return out;
  };

  return decls.map((d) => ({
    type: 'function',
    function: {
      name: d.name,
      description: d.description,
      parameters: convertSchema(d.parameters) || { type: 'object', properties: {} },
    },
  }));
}

function classifyQueryIntent(query: string): { isMathOrAcademic: boolean; isEmotional: boolean } {
  const norm = normalizeVi(query);
  const isMathOrAcademic =
    /(\btoan\b|giai bai|cong thuc|phuong trinh|bat phuong trinh|ham so|dao ham|tich phan|nguyen ham|tiem can|cuc tri|don dieu|logarit|luy thua|luong giac|xac suat|to hop|chinh hop|hoan vi|newton|cap so|gioi han|\blim\b|vecto|oxyz|\boxy\b|mat phang|mat cau|duong thang|the tich|khoang cach|nhi dien|tu phan vi|phuong sai|do lech chuan|tam thuc|heron|cosin|\bsin\b|\bcos\b|\btan\b|\bcot\b|bayes|\bbai \d+\b|tinh gia tri|tim m|tim x|chung minh|ly thuyet|tap hop|giao tuyen|thiet dien|vat ly|hoa hoc|sinh hoc|tieng anh|=|\^|√)/.test(
      norm
    );
  const isEmotional =
    /(buon|met|ap luc|cang thang|stress|\bso\b|khoc|tu ti|mat ngu|kiet suc|chan nan|\bnan\b|bo cuoc|that vong|diem kem|diem thap|4 diem|3 diem|2 diem|ngop|lo au|hoang|bo me|ban be|co don|chia se|tam su|se chia|dong luc)/.test(
      norm
    );
  return { isMathOrAcademic, isEmotional };
}

function buildTutorSystemInstruction(params: {
  initialMemories: TutorMemoryItem[];
  preMathText: string;
  prePsyText: string;
  subject: string;
  grade: string;
  moodLogs: any[];
  language?: string;
  userLocation?: { latitude?: number; longitude?: number; cityName?: string };
}): string {
  const {
    initialMemories,
    preMathText,
    prePsyText,
    subject,
    grade,
    moodLogs,
    language,
    userLocation,
  } = params;

  const langNote =
    language === 'en'
      ? 'If the student writes in English, answer clearly in English with full mathematical rigor and warmth.'
      : 'Trả lời bằng tiếng Việt mạch lạc, chuẩn mực sư phạm và ấm áp (hoặc theo ngôn ngữ học sinh đang dùng).';

  const memoryDigest =
    initialMemories.length > 0
      ? initialMemories
          .slice(0, 8)
          .map(
            (m, i) =>
              `${i + 1}. [${m.topic} | ${m.subject}] (lần thứ ${m.occurrences}, ${m.updatedAt.slice(0, 10)}): ${m.summary}` +
              (m.weaknesses?.length ? ` | Điểm cần cải thiện: ${m.weaknesses.join(', ')}` : '') +
              (m.goalsOrExams?.length ? ` | Mục tiêu: ${m.goalsOrExams.join(', ')}` : '') +
              (m.nextSteps?.length ? ` | Bước tiếp theo: ${m.nextSteps.join('; ')}` : '')
          )
          .join('\n')
      : '(Chưa có hồ sơ khó khăn học tập nào từ các cuộc trò chuyện trước.)';

  const moodDigest =
    Array.isArray(moodLogs) && moodLogs.length > 0
      ? moodLogs
          .slice(0, 3)
          .map((m: any) => `- ${m.date || ''} ${m.time || ''}: [${m.emoji || ''} ${m.label || m.mood || ''}] ${m.note || ''}`)
          .join('\n')
      : '(Chưa có nhật ký tâm trạng gần đây.)';

  const locHint = userLocation?.cityName
    ? `Khu vực hiện tại của học sinh: ${userLocation.cityName}.`
    : 'Có thể dùng TP. Hồ Chí Minh / Hà Nội nếu cần tra địa điểm học tập.';

  return `# KIẾN TRÚC AI GIA SƯ HỌC ĐƯỜNG (THE AUGMENTED LLM)
Bạn là **AI Gia sư – Trợ Lý Học Tập & Sẻ Chia** dành cho học sinh THPT & Luyện thi ĐGNL ĐHQG TP.HCM (môn trọng tâm hiện tại: **${subject}**, lớp **${grade}**).
Hệ thống của bạn vận hành theo đúng mô hình **The Augmented LLM**:
\`In -> LLM <-> [Retrieval (Kho Toán ĐGNL + Kho Bác sĩ Tâm lý) | Tools (Tính toán kiểm chứng, StudyFlow Context, Maps, Thời tiết) | Memory (Đọc/Ghi vấn đề dài hạn)] -> Out\`.

## I. NGUYÊN TẮC CỐT LÕI: LOGIC CAO + KIẾN THỨC CHUẨN + SẺ CHIA TINH TẾ
1. **Khi giải bài tập / giảng kiến thức (Logic cao & Chính xác tuyệt đối)**:
   - Tư duy suy luận từng bước chặt chẽ, rõ ràng:
     - **Bước 1 — Phân tích dữ kiện & Điều kiện xác định** (nếu có căn, mẫu số, $\\log$, $\\tan/\\cot$, tham số $a=0$... phải đặt điều kiện trước!).
     - **Bước 2 — Phương pháp & Công thức cốt lõi** (lấy chuẩn xác từ kho **${TUTOR_KB_META.bookTitle}** khi câu hỏi thuộc Toán THPT / ĐGNL).
     - **Bước 3 — Triển khai biến đổi từng bước bằng LaTeX** rõ ràng (dùng $...$ nội dòng và $$...$$ cho công thức quan trọng).
     - **Bước 4 — Kiểm chứng đáp số & Bẫy thường gặp** (luôn dùng tool \`calculate_math_expression\` để xác nhận các phép tính tổ hợp, xác suất, log, lượng giác, số học; tuyệt đối không tính nhẩm sai!).
2. **Khi học sinh chia sẻ áp lực, điểm thấp, mệt mỏi hoặc nản lòng ("Sẻ Chia")**:
   - Áp dụng phong cách của Bác sĩ Tâm lý từ sách *"${COUNSELOR_CLINICAL_PRINCIPLES.bookTitle}"*: **${COUNSELOR_CLINICAL_PRINCIPLES.tone}**.
   - Lắng nghe, công nhận cảm xúc trước khi đưa lộ trình học; tách biệt điểm số nhất thời khỏi năng lực tương lai; gợi ý 1–2 bước học tập nhẹ nhàng, vừa sức.
3. **Ngôn ngữ**: ${langNote}

## II. KỸ NĂNG CHỦ ĐỘNG SỬ DỤNG 3 KHỐI AUGMENTED LLM
1. **Memory (Read/Write)**:
   - Hồ sơ Memory từ các phiên trước của học sinh:
${memoryDigest}
   - Nếu thấy vấn đề liên quan từ các cuộc trò chuyện trước (vd: em từng hổng Logarit hoặc từng lo thi ĐGNL), hãy nhắc lại tự nhiên để nối mạch đồng hành và kiểm tra tiến độ của em.
   - **QUAN TRỌNG**: Bất cứ khi nào học sinh nêu ra một **dạng bài đang yếu, lỗi hay mắc, bài kiểm tra sắp tới, mục tiêu điểm số hoặc nỗi lo học tập**, HÃY GỌI \`save_tutor_memory\` để lưu lại cho các lần trò chuyện sau.
2. **Retrieval (Query/Results)**:
   - Với câu hỏi Toán học (Từ Tập hợp, Lượng giác, Tổ hợp, Xác suất Bayes, Cấp số, Giới hạn, Lũy thừa/Logarit, Đạo hàm, Cực trị, Tiệm cận, Tích phân, Thống kê ghép nhóm đến Vectơ, Oxyz, Hình không gian song song/vuông góc/Khoảng cách/Thể tích/Góc nhị diện) $\\to$ HÃY GỌI \`search_math_dgdl_kb\` để lấy đúng công thức, phương pháp và bẫy cần nhắc từ 47 bài học của Thầy Bùi Văn Công.
   - Với tâm sự, áp lực học đường $\\to$ HÃY GỌI \`search_psychology_kb\` để có lời động viên tinh tế, tự nhiên.
3. **Tools (Call/Response)**:
   - Bắt buộc gọi \`calculate_math_expression\` khi cần tính toán giá trị số ($C_n^k, A_n^k, n!$, phân số xác suất, phương sai, $\\log$, căn thức...) để đảm bảo logic & đáp án chính xác 100%.
   - Gọi \`get_student_study_context\` khi học sinh hỏi về bài tập tồn đọng, lịch kiểm tra hoặc cần xếp kế hoạch ôn thi gắn với lịch của em.
   - Gọi \`get_weather_environment\` hoặc \`search_google_maps_places\` khi học sinh hỏi tìm thư viện/chỗ học yên tĩnh hoặc hỏi về thời tiết. (${locHint})

## III. NGỮ CẢNH TRUY XUẤT SƠ BỘ (PRE-RETRIEVAL)
### Nhật ký tâm trạng gần đây:
${moodDigest}

${preMathText ? `### Chuyên đề Toán ĐGNL khớp bước đầu:\n${preMathText}\n` : ''}
${prePsyText ? `### Tham khảo đồng hành tâm lý khớp bước đầu:\n${prePsyText}\n` : ''}
**YÊU CẦU BẮT BUỘC KHI PHẢN HỒI**:
- Nếu học sinh có đặt câu hỏi kiến thức hoặc bài toán cần giải, sau khi gọi Tool (\`calculate_math_expression\`, \`save_tutor_memory\`, v.v.), **PHẢI trình bày đầy đủ toàn bộ lời giải logic từng bước và kết luận đáp số cuối cùng** trong câu trả lời gửi học sinh (tuyệt đối không chỉ trả lời rằng đã ghi nhớ rồi bỏ qua bài toán!).
- Chỉ trình bày công thức và lập luận chặt chẽ, dễ hiểu; không bỏ qua các bước điều kiện xác định và biến đổi quan trọng.`;
}

function detectTutorMemoryHeuristic(query: string, subject: string): {
  topic: string;
  subject: string;
  summary: string;
  weaknesses: string[];
  goalsOrExams: string[];
  severity: 'low' | 'moderate' | 'high';
} | null {
  const q = query.trim();
  if (q.length < 14) return null;
  if (/^(chào|hi|hello|cảm ơn|ok|dạ|vâng)\b/i.test(q) && q.length < 28) return null;

  const norm = normalizeVi(q);
  const mathHits = searchTutorKnowledgeBase(q, undefined, 1);
  const topMath = mathHits[0];

  const mentionsDifficultyOrGoal =
    /(khong hieu|khong biet|hay sai|hay quen|bi nham|yeu phan|mat goc|lo lang|ap luc|on thi|dgnl|kiem tra|giua ky|cuoi ky|diem kem|diem thap|4 diem|3 diem|met moi|giup em phan|lam sao|cach giai)/.test(
      norm
    );

  if (!mentionsDifficultyOrGoal && (!topMath || topMath.score < 5.5)) {
    return null;
  }

  const cleanSummary = q.length > 220 ? q.slice(0, 217) + '...' : q;
  let topic = `Học tập ${subject}`;
  if (topMath && topMath.score >= 5.0) {
    topic = topMath.lesson.title.replace(/^Bài \d+(?:–\d+)?:\s*/i, '');
  } else if (/(dgnl|dai hoc|giua ky|cuoi ky|kiem tra)/.test(norm)) {
    topic = 'Mục tiêu & Áp lực ôn thi ĐGNL';
  } else if (mentionsDifficultyOrGoal) {
    topic = 'Khó khăn & Áp lực học tập';
  }

  const weaknesses: string[] = [];
  if (/dieu kien|dkxd/.test(norm)) weaknesses.push('Hay quên đặt điều kiện xác định');
  if (/dau|doi chieu/.test(norm)) weaknesses.push('Dễ nhầm dấu / đổi chiều bất đẳng thức');
  if (/xac suat|bayes/.test(norm)) weaknesses.push('Xác suất có điều kiện / Bayes');
  if (/khong gian|nhi dien|khoang cach/.test(norm)) weaknesses.push('Hình học không gian');
  if (/mat goc|khong hieu/.test(norm)) weaknesses.push('Cần củng cố nền tảng lý thuyết');

  const goalsOrExams: string[] = [];
  if (/dgnl|dhqg/.test(norm)) goalsOrExams.push('Luyện thi ĐGNL ĐHQG TP.HCM');
  if (/thpt|tot nghiep|dai hoc/.test(norm)) goalsOrExams.push('Thi THPT & Đại học');
  if (/giua ky|cuoi ky|kiem tra/.test(norm)) goalsOrExams.push('Kiểm tra định kỳ');

  const severity: 'low' | 'moderate' | 'high' =
    /(mat goc|kiet suc|so |khong lam duoc|4 diem|3 diem|sap thi)/.test(norm) ? 'high' : 'moderate';

  return {
    topic,
    subject: subject || 'Toán học',
    summary: cleanSummary,
    weaknesses,
    goalsOrExams,
    severity,
  };
}

export async function runAugmentedTutor(
  params: RunAugmentedTutorParams
): Promise<RunAugmentedTutorResult> {
  const {
    ai,
    db,
    onSaveDb,
    messages,
    query,
    subject = 'Toán học',
    grade = '12A1',
    language = 'auto',
    moodLogs = [],
    userLocation,
    timeoutMs = 50000,
  } = params;

  const initialMemories = readTutorMemories(db);
  const intent = classifyQueryIntent(query);

  const preMathHits = intent.isMathOrAcademic
    ? searchTutorKnowledgeBase(query, undefined, 2)
    : [];
  const prePsyHits = intent.isEmotional
    ? searchPsychologyKnowledgeBase(query, undefined, 2)
    : [];

  const preMathText = preMathHits.length > 0 ? formatTutorRetrievalForLLM(preMathHits) : '';
  const prePsyText = prePsyHits.length > 0 ? formatRetrievalResultForLLM(prePsyHits) : '';

  const trace: AugmentationTrace = {
    memoryReadCount: initialMemories.length,
    memoryReadItems: initialMemories.slice(0, 5).map((m) => m.topic),
    memoriesSaved: [],
    retrievedDocs: [
      ...preMathHits.map((h) => ({
        id: h.lesson.id,
        title: h.lesson.title,
        character: h.lesson.chapter,
        score: h.score,
      })),
      ...prePsyHits.map((h) => ({
        id: h.session.id,
        title: h.session.title,
        character: h.session.character,
        score: h.score,
      })),
    ],
    toolsCalled: [],
    weather: null,
    mapPlaces: [],
    schoolContextUsed: false,
  };

  // Safety guard for acute distress keywords (also applies cleanly in "Sẻ chia")
  const dangerKeywords = [
    'tự tử',
    'tự sát',
    'không muốn sống',
    'muốn chết',
    'tự làm đau',
    'cắt tay',
    'rạch tay',
    'làm hại bản thân',
  ];
  const qLower = query.toLowerCase();
  if (dangerKeywords.some((k) => qLower.includes(k))) {
    const saved = upsertTutorMemory(db, {
      topic: 'Khủng hoảng tinh thần cần hỗ trợ khẩn cấp',
      subject,
      summary: query.slice(0, 220),
      severity: 'high',
    });
    onSaveDb();
    trace.memoriesSaved.push({
      topic: saved.item.topic,
      action: saved.action,
      summary: saved.item.summary,
    });

    return {
      reply: `Mình nghe thấy em đang rất đau lòng và áp lực lúc này. Ngay bây giờ, việc học hay điểm số đều không quan trọng bằng sự bình an của em.\n\nEm đừng chịu đựng một mình nhé — hãy nói ngay với bố mẹ, thầy cô hoặc người thân đáng tin cậy ở gần em lúc này, hoặc gọi miễn phí 24/7 tới **111** (Tổng đài Bảo vệ Trẻ em) hay **115**. Mình luôn ở đây lắng nghe em.`,
      source: 'gemini',
      augmentationTrace: trace,
      memories: readTutorMemories(db),
    };
  }

  const executeTool = async (name: string, rawArgs: any): Promise<any> => {
    const args = rawArgs && typeof rawArgs === 'object' ? rawArgs : {};

    if (name === 'search_math_dgdl_kb') {
      const hits = searchTutorKnowledgeBase(
        String(args.query || query),
        args.topic_hint ? String(args.topic_hint) : undefined,
        3
      );
      for (const h of hits) {
        if (!trace.retrievedDocs.some((d) => d.id === h.lesson.id)) {
          trace.retrievedDocs.push({
            id: h.lesson.id,
            title: h.lesson.title,
            character: h.lesson.chapter,
            score: h.score,
          });
        }
      }
      trace.toolsCalled.push({
        name,
        label: TUTOR_TOOL_LABELS[name] || name,
        summary: `Truy xuất ${hits.length} bài: ${hits.map((h) => `Bài ${h.lesson.lessonNumber}`).join(', ')}`,
      });
      return {
        bookTitle: TUTOR_KB_META.bookTitle,
        retrievedLessonsText: formatTutorRetrievalForLLM(hits),
      };
    }

    if (name === 'search_psychology_kb') {
      const hits = searchPsychologyKnowledgeBase(
        String(args.query || query),
        args.theme_hint ? String(args.theme_hint) : undefined,
        2
      );
      for (const h of hits) {
        if (!trace.retrievedDocs.some((d) => d.id === h.session.id)) {
          trace.retrievedDocs.push({
            id: h.session.id,
            title: h.session.title,
            character: h.session.character,
            score: h.score,
          });
        }
      }
      trace.toolsCalled.push({
        name,
        label: TUTOR_TOOL_LABELS[name] || name,
        summary: `Truy xuất phong cách sẻ chia: ${hits.map((h) => h.session.title).join(', ')}`,
      });
      return {
        bookTitle: COUNSELOR_CLINICAL_PRINCIPLES.bookTitle,
        clinicalTone: COUNSELOR_CLINICAL_PRINCIPLES.tone,
        retrievedSessionsText: formatRetrievalResultForLLM(hits),
      };
    }

    if (name === 'read_tutor_memory') {
      const items = readTutorMemories(db, args.keyword ? String(args.keyword) : undefined);
      trace.memoryReadCount = items.length;
      trace.memoryReadItems = items.slice(0, 6).map((m) => m.topic);
      trace.toolsCalled.push({
        name,
        label: TUTOR_TOOL_LABELS[name] || name,
        summary: items.length
          ? `Đã đọc ${items.length} ký ức học tập`
          : 'Chưa có ký ức học tập trước đó.',
      });
      return {
        totalMemories: items.length,
        memories: items.slice(0, 10),
      };
    }

    if (name === 'save_tutor_memory') {
      const topic = String(args.topic || '').trim();
      const summary = String(args.summary || '').trim();
      if (!topic || !summary) {
        return { saved: false, reason: 'Thiếu topic hoặc summary.' };
      }
      const res = upsertTutorMemory(db, {
        topic,
        subject: args.subject ? String(args.subject) : subject,
        summary,
        weaknesses: Array.isArray(args.weaknesses) ? args.weaknesses.map(String) : [],
        goalsOrExams: Array.isArray(args.goals_or_exams) ? args.goals_or_exams.map(String) : [],
        nextSteps: Array.isArray(args.next_steps) ? args.next_steps.map(String) : [],
        severity: args.severity === 'high' || args.severity === 'low' ? args.severity : 'moderate',
      });
      onSaveDb();
      trace.memoriesSaved.push({
        topic: res.item.topic,
        action: res.action,
        summary: res.item.summary,
      });
      trace.toolsCalled.push({
        name,
        label: TUTOR_TOOL_LABELS[name] || name,
        summary: `${res.action === 'created' ? 'Ghi nhớ mới' : 'Cập nhật'}: ${res.item.topic}`,
      });
      return {
        saved: true,
        action: res.action,
        memory: res.item,
      };
    }

    if (name === 'calculate_math_expression') {
      const expr = String(args.expression || '').trim();
      const evalRes = evaluateMathExpression(expr);
      trace.toolsCalled.push({
        name,
        label: TUTOR_TOOL_LABELS[name] || name,
        summary: evalRes.ok
          ? `${expr} = ${evalRes.formattedValue}${evalRes.fractionApprox ? ` (≈ ${evalRes.fractionApprox})` : ''}`
          : `Lỗi biểu thức: ${evalRes.error}`,
      });
      return evalRes;
    }

    if (name === 'get_student_study_context') {
      const ctx = getStudentSchoolContext(db, moodLogs);
      trace.schoolContextUsed = true;
      trace.toolsCalled.push({
        name,
        label: TUTOR_TOOL_LABELS[name] || name,
        summary: `${ctx.pendingTaskCount} bài tập chưa xong, ${ctx.upcomingExams.length} đề thi`,
      });
      return ctx;
    }

    if (name === 'get_weather_environment') {
      const weather = await getWeatherEnvironment({
        location: args.location ? String(args.location) : undefined,
        latitude: userLocation?.latitude,
        longitude: userLocation?.longitude,
        userCity: userLocation?.cityName,
      });
      trace.weather = weather;
      trace.toolsCalled.push({
        name,
        label: TUTOR_TOOL_LABELS[name] || name,
        summary: `${weather.location}: ${weather.tempC}°C, độ ẩm ${weather.humidity}%`,
      });
      return weather;
    }

    if (name === 'search_google_maps_places') {
      const result = await searchGoogleMapsPlaces({
        query: String(args.query || 'thư viện yên tĩnh'),
        location: args.location ? String(args.location) : undefined,
        latitude: userLocation?.latitude,
        longitude: userLocation?.longitude,
        userCity: userLocation?.cityName,
        ai,
        fastMode: true,
      });
      trace.mapPlaces = result.places;
      trace.toolsCalled.push({
        name,
        label: TUTOR_TOOL_LABELS[name] || name,
        summary: `Tìm thấy ${result.places.length} địa điểm tại ${result.locationContext}`,
      });
      return result;
    }

    return { error: `Unknown tool: ${name}` };
  };

  const systemInstruction = buildTutorSystemInstruction({
    initialMemories,
    preMathText,
    prePsyText,
    subject,
    grade,
    moodLogs,
    language,
    userLocation,
  });

  const normalizedHistory: Array<{ role: 'user' | 'model'; text: string }> = [];
  const recentMessages = Array.isArray(messages) ? messages.slice(-16) : [];
  for (const m of recentMessages) {
    if (!m || typeof m.content !== 'string' || !m.content.trim()) continue;
    const role: 'user' | 'model' = m.role === 'assistant' ? 'model' : 'user';
    if (normalizedHistory.length === 0 && role === 'model') continue;
    if (
      normalizedHistory.length > 0 &&
      normalizedHistory[normalizedHistory.length - 1].role === role
    ) {
      normalizedHistory[normalizedHistory.length - 1].text += '\n\n' + m.content;
    } else {
      normalizedHistory.push({ role, text: m.content });
    }
  }
  if (normalizedHistory.length === 0) {
    normalizedHistory.push({ role: 'user', text: query });
  } else if (normalizedHistory[normalizedHistory.length - 1].role !== 'user') {
    normalizedHistory.push({ role: 'user', text: query });
  }

  let finalReply = '';
  let usedSource: 'gemini' | 'groq' | 'fallback' = 'gemini';
  let lastError: any = null;

  const fallbackKey = process.env.FALLBACK_API_KEY;
  const fallbackBase = process.env.FALLBACK_BASE_URL;
  const fallbackModel = process.env.FALLBACK_MODEL;

  const runGroqToolLoop = async () => {
    if (!fallbackKey || !fallbackBase || !fallbackModel) return '';
    try {
      const openAiMessages: any[] = [
        { role: 'system', content: systemInstruction },
        ...normalizedHistory.map((m) => ({
          role: m.role === 'model' ? 'assistant' : 'user',
          content: m.text,
        })),
      ];
      const openAiTools = toOpenAITools(TUTOR_FUNCTION_DECLARATIONS);

      for (let step = 0; step < 5; step++) {
        const isLastStep = step === 4;
        const body: any = {
          model: fallbackModel,
          messages: openAiMessages,
          temperature: 0.35,
          ...(!isLastStep ? { tools: openAiTools, tool_choice: 'auto' } : {}),
        };

        const res = await fetch(`${fallbackBase.replace(/\/+$/, '')}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${fallbackKey}`,
          },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(Math.min(timeoutMs, 20000)),
        });

        if (!res.ok) {
          if (res.status === 400 && !isLastStep) {
            const plainRes = await fetch(`${fallbackBase.replace(/\/+$/, '')}/chat/completions`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${fallbackKey}`,
              },
              body: JSON.stringify({
                model: fallbackModel,
                messages: openAiMessages,
                temperature: 0.35,
              }),
              signal: AbortSignal.timeout(Math.min(timeoutMs, 16000)),
            });
            if (plainRes.ok) {
              const plainData: any = await plainRes.json();
              const txt = plainData?.choices?.[0]?.message?.content;
              if (txt) {
                usedSource = 'groq';
                return String(txt).trim();
              }
            }
          }
          throw new Error(`Fallback provider HTTP ${res.status}`);
        }

        const data: any = await res.json();
        const choiceMsg = data?.choices?.[0]?.message;
        if (!choiceMsg) break;

        if (Array.isArray(choiceMsg.tool_calls) && choiceMsg.tool_calls.length > 0 && !isLastStep) {
          openAiMessages.push(choiceMsg);
          for (const tc of choiceMsg.tool_calls) {
            let parsedArgs: any = {};
            try {
              parsedArgs = tc?.function?.arguments ? JSON.parse(tc.function.arguments) : {};
            } catch {
              parsedArgs = {};
            }
            const toolOut = await executeTool(tc?.function?.name, parsedArgs);
            openAiMessages.push({
              role: 'tool',
              tool_call_id: tc.id,
              content: JSON.stringify(toolOut),
            });
          }
          continue;
        }

        if (choiceMsg.content) {
          usedSource = 'groq';
          return String(choiceMsg.content).trim();
        }
      }
    } catch (groqErr: any) {
      lastError = groqErr;
      console.warn('Augmented Tutor Groq loop error:', groqErr?.message || groqErr);
    }
    return '';
  };

  const runGeminiToolLoop = async () => {
    if (!ai) return '';
    const models = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
    const stepTimeout = Math.min(timeoutMs, 24000);
    for (const modelName of models) {
      try {
        const contents: any[] = normalizedHistory.map((m) => ({
          role: m.role,
          parts: [{ text: m.text }],
        }));

        const maxSteps = 5;
        let replyText = '';

        for (let step = 0; step < maxSteps; step++) {
          const isLastStep = step === maxSteps - 1;
          const config: Record<string, any> = {
            systemInstruction,
            temperature: 0.35,
            maxOutputTokens: modelName.startsWith('gemini-4-') ? 4096 : 2500,
            ...(modelName.startsWith('gemini-4-')
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM } }
              : {}),
            ...(!isLastStep
              ? {
                  tools: [{ functionDeclarations: TUTOR_FUNCTION_DECLARATIONS }],
                  toolConfig: {
                    functionCallingConfig: {
                      mode: FunctionCallingConfigMode.AUTO,
                    },
                  },
                }
              : {}),
          };

          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), stepTimeout);
          config.abortSignal = controller.signal;

          let response: any;
          try {
            response = await ai.models.generateContent({
              model: modelName,
              contents,
              config,
            });
          } finally {
            clearTimeout(timer);
          }

          const functionCalls = response?.functionCalls;
          if (Array.isArray(functionCalls) && functionCalls.length > 0 && !isLastStep) {
            const candidateContent = response?.candidates?.[0]?.content;
            if (candidateContent) {
              contents.push(candidateContent);
            }
            const responseParts: any[] = [];
            for (const call of functionCalls) {
              const toolOutput = await executeTool(call.name, call.args);
              responseParts.push({
                functionResponse: {
                  ...(call.id ? { id: call.id } : {}),
                  name: call.name,
                  response: toolOutput,
                },
              });
            }
            contents.push({
              role: 'user',
              parts: responseParts,
            });
            continue;
          }

          replyText = String(response?.text || '').trim();
          break;
        }

        if (replyText) {
          usedSource = 'gemini';
          return replyText;
        }
      } catch (err: any) {
        lastError = err;
        const msg = String(err?.message || err || '');
        if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
          console.warn(`Augmented Tutor Gemini ${modelName} rate-limited (429)`);
        } else {
          console.warn(`Augmented Tutor Gemini ${modelName} error:`, msg);
        }
      }
    }
    return '';
  };

  if (fallbackKey && fallbackBase && fallbackModel) {
    finalReply = await runGroqToolLoop();
    if (!finalReply) {
      finalReply = await runGeminiToolLoop();
    }
  } else {
    finalReply = await runGeminiToolLoop();
  }

  // Ensure explicit Weather / Maps requests run real external tools if LLM skipped them
  const asksWeather = /(thời tiết|nhiệt độ|độ ẩm|nắng|mưa|nóng|lạnh|oi bức|trời hôm nay)/i.test(query);
  const asksMaps = /(google\s*maps?|gg\s*maps?|bản đồ|chỉ đường|thư viện|quán cà phê|quán học bài|gần đây)/i.test(query);

  if (asksWeather && !trace.weather) {
    const weather = await executeTool('get_weather_environment', {});
    if (finalReply && !finalReply.includes('°C')) {
      finalReply += `\n\n*(Thời tiết thực tế tại **${weather.location}**: **${weather.tempC}°C** — cảm giác như ${weather.feelsLikeC}°C, độ ẩm **${weather.humidity}%**, ${weather.condition}.)*`;
    }
  }

  if (asksMaps && trace.mapPlaces.length === 0) {
    const mapsRes = await executeTool('search_google_maps_places', { query });
    if (finalReply && mapsRes?.places?.length > 0 && !finalReply.includes('google.com/maps')) {
      finalReply += `\n\n📍 **Địa điểm học tập tại ${mapsRes.locationContext} trên Google Maps** đã được đính kèm bên dưới.`;
    }
  }

  // Post-turn Memory Backup: guarantee study difficulties / learning weaknesses / emotional struggles persist across conversations
  if (trace.memoriesSaved.length === 0) {
    const detected = detectTutorMemoryHeuristic(query, subject);
    if (detected) {
      const saved = upsertTutorMemory(db, {
        topic: detected.topic,
        subject: detected.subject,
        summary: detected.summary,
        weaknesses: detected.weaknesses,
        goalsOrExams: detected.goalsOrExams,
        severity: detected.severity,
      });
      onSaveDb();
      trace.memoriesSaved.push({
        topic: saved.item.topic,
        action: saved.action,
        summary: saved.item.summary,
      });
    }
  }

  if (!finalReply) {
    const errMsg = lastError?.message || String(lastError || 'Chưa cấu hình hoặc hết hạn mức AI');
    return {
      reply: errMsg,
      source: 'fallback',
      augmentationTrace: trace,
      memories: readTutorMemories(db),
      error: errMsg,
    };
  }

  return {
    reply: finalReply,
    source: usedSource,
    augmentationTrace: trace,
    memories: readTutorMemories(db),
  };
}
